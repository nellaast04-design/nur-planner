/**
 * Logika akses berbayar Nur Planner (dipakai Cloudflare Pages Functions).
 *
 * Alur:
 *  1. Pembeli membayar produk "License Software" di Mayar → menerima kode lisensi via email.
 *  2. POST /api/aktivasi {kode, deviceId} → kode diperiksa ke API Mayar, perangkat dicatat
 *     di KV (maks. MAX_DEVICES), lalu browser menerima cookie akses bertanda tangan (HMAC).
 *  3. _middleware hanya mengirim file aplikasi bila cookie akses sah.
 */

export interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface Env {
  NUR_KV: KV;
  /** API key Mayar (Dashboard Mayar → Integrasi → API Key). Rahasia. */
  MAYAR_API_KEY?: string;
  /** ID produk License Software di Mayar. */
  MAYAR_PRODUCT_ID?: string;
  /** https://api.mayar.id (produksi) atau https://api.mayar.io (sandbox). */
  MAYAR_API_BASE?: string;
  /** String acak panjang untuk menandatangani cookie. Rahasia. */
  COOKIE_SECRET: string;
  /** Kode khusus tanpa pembelian (pemilik & keluarga), dipisah koma. Rahasia. */
  KODE_KHUSUS?: string;
  /** Jumlah perangkat per kode (default 2). */
  MAX_DEVICES?: string;
}

export interface LicenseRecord {
  code: string;
  email: string;
  name: string;
  special: boolean;
  devices: { id: string; label: string; at: string }[];
  checkedAt: string;
  revoked?: boolean;
  resetAt?: string;
}

export const COOKIE_NAME = 'np_akses';
const COOKIE_MAX_AGE = 400 * 24 * 60 * 60; // batas maksimum browser
const RECHECK_MS = 7 * 24 * 60 * 60 * 1000; // periksa ulang ke Mayar tiap 7 hari
export const RESET_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

const enc = new TextEncoder();

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });

export const normalizeCode = (raw: unknown) =>
  typeof raw === 'string' ? raw.trim().replace(/\s+/g, '').toUpperCase() : '';

export const validDeviceId = (raw: unknown): raw is string =>
  typeof raw === 'string' && /^[A-Za-z0-9-]{16,64}$/.test(raw);

export const maxDevices = (env: Env) => Math.max(1, Number(env.MAX_DEVICES) || 2);

const b64url = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64url = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

export async function sha256(text: string) {
  const h = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const hmacKey = (secret: string) =>
  crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

export const licenseKey = async (code: string) => `lic:${await sha256(code)}`;

interface CookiePayload {
  k: string; // kunci KV lisensi
  d: string; // deviceId
  i: number; // waktu terbit
}

export async function makeCookie(env: Env, payload: CookiePayload) {
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env.COOKIE_SECRET), enc.encode(body));
  const value = `${body}.${b64url(sig)}`;
  return `${COOKIE_NAME}=${value}; Path=/; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`;
}

export const clearCookie = () => `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

export async function readCookie(env: Env, request: Request): Promise<CookiePayload | null> {
  const header = request.headers.get('cookie') ?? '';
  const raw = header
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_NAME}=`))
    ?.slice(COOKIE_NAME.length + 1);
  if (!raw || !env.COOKIE_SECRET) return null;
  const [body, sig] = raw.split('.');
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(env.COOKIE_SECRET), fromB64url(sig), enc.encode(body));
    if (!ok) return null;
    const p = JSON.parse(new TextDecoder().decode(fromB64url(body))) as CookiePayload;
    return typeof p.k === 'string' && typeof p.d === 'string' ? p : null;
  } catch {
    return null;
  }
}

export async function getRecord(env: Env, key: string): Promise<LicenseRecord | null> {
  const raw = await env.NUR_KV.get(key);
  return raw ? (JSON.parse(raw) as LicenseRecord) : null;
}

export const putRecord = (env: Env, key: string, rec: LicenseRecord) => env.NUR_KV.put(key, JSON.stringify(rec));

export const isSpecialCode = (env: Env, code: string) =>
  (env.KODE_KHUSUS ?? '')
    .split(',')
    .map(normalizeCode)
    .filter((c) => c.length >= 8)
    .includes(code);

export type MayarCheck =
  | { ok: true; email: string; name: string }
  | { ok: false; reason: 'invalid' | 'inactive' | 'error'; detail?: string };

/** Periksa kode lisensi ke API Mayar (License Software → Verify License). */
export async function verifyWithMayar(env: Env, code: string): Promise<MayarCheck> {
  if (!env.MAYAR_API_KEY || !env.MAYAR_PRODUCT_ID) return { ok: false, reason: 'error', detail: 'Mayar belum dikonfigurasi' };
  const base = (env.MAYAR_API_BASE || 'https://api.mayar.id').replace(/\/+$/, '');
  let res: Response;
  try {
    res = await fetch(`${base}/software/v2/license/verify`, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.MAYAR_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ licenseCode: code, productId: env.MAYAR_PRODUCT_ID }),
    });
  } catch (e) {
    return { ok: false, reason: 'error', detail: String(e) };
  }
  // 400 juga dipakai Mayar untuk "Activation limit reached"; batas perangkat diatur oleh server ini sendiri,
  // jadi di Mayar batas aktivasinya harus "Tidak terbatas".
  if (res.status === 404 || res.status === 400 || res.status === 422) return { ok: false, reason: 'invalid' };
  if (!res.ok) return { ok: false, reason: 'error', detail: `HTTP ${res.status}` };
  const data = (await res.json().catch(() => null)) as {
    isLicenseActive?: boolean;
    licenseCode?: LicenseInfo | LicenseInfo[];
  } | null;
  const info = Array.isArray(data?.licenseCode) ? data?.licenseCode[0] : data?.licenseCode;
  if (!info || normalizeCode(info.licenseCode) !== code) return { ok: false, reason: 'invalid' };
  if (info.productId && info.productId !== env.MAYAR_PRODUCT_ID) return { ok: false, reason: 'invalid' };
  if (data?.isLicenseActive !== true) return { ok: false, reason: 'inactive' };
  return { ok: true, email: info.customerEmail ?? '', name: info.customerName ?? '' };
}

interface LicenseInfo {
  licenseCode?: string;
  productId?: string;
  customerEmail?: string;
  customerName?: string;
  status?: string;
}

/** Status akses untuk cookie ini. Memeriksa ulang ke Mayar secara berkala (tanpa memblokir bila Mayar error). */
export async function accessState(
  env: Env,
  request: Request,
  waitUntil?: (p: Promise<unknown>) => void,
): Promise<{ ok: boolean; rec?: LicenseRecord; reason?: string }> {
  const c = await readCookie(env, request);
  if (!c) return { ok: false, reason: 'no-cookie' };
  const rec = await getRecord(env, c.k);
  if (!rec) return { ok: false, reason: 'unknown-license' };
  if (rec.revoked) return { ok: false, reason: 'revoked' };
  if (!rec.devices.some((d) => d.id === c.d)) return { ok: false, reason: 'device-removed' };

  if (!rec.special && Date.now() - Date.parse(rec.checkedAt) > RECHECK_MS) {
    const recheck = (async () => {
      const r = await verifyWithMayar(env, rec.code);
      if (r.ok) await putRecord(env, c.k, { ...rec, checkedAt: new Date().toISOString() });
      else if (r.reason !== 'error') await putRecord(env, c.k, { ...rec, revoked: true });
    })();
    if (waitUntil) waitUntil(recheck);
    else await recheck;
  }
  return { ok: true, rec };
}

export const maskEmail = (email: string) => {
  const [user, domain] = email.split('@');
  if (!user || !domain) return '';
  return `${user.slice(0, 2)}${'•'.repeat(Math.max(1, user.length - 2))}@${domain}`;
};

export const deviceLabel = (ua: string) => {
  const os = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Perangkat';
  const br = /CriOS|Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : /Firefox/.test(ua) ? 'Firefox' : 'Browser';
  return `${os} · ${br}`;
};
