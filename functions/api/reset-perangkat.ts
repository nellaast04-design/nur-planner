import {
  RESET_COOLDOWN_MS,
  getRecord,
  isSpecialCode,
  json,
  licenseKey,
  normalizeCode,
  putRecord,
  verifyWithMayar,
} from '../../server/access';
import type { Handler } from '../../server/pages';

/**
 * POST {kode, email} → hapus semua perangkat terdaftar untuk kode ini (mis. HP lama hilang/ganti).
 * Email harus sama dengan email pembelian di Mayar. Maksimal sekali per 7 hari.
 */
export const onRequestPost: Handler = async ({ request, env }) => {
  const body = (await request.json().catch(() => ({}))) as { kode?: unknown; email?: unknown };
  const code = normalizeCode(body.kode);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (code.length < 6 || !email.includes('@')) return json({ ok: false, pesan: 'Isi kode aktivasi dan email pembelian.' }, 400);

  const key = await licenseKey(code);
  const rec = await getRecord(env, key);
  if (!rec) return json({ ok: false, pesan: 'Kode ini belum pernah diaktifkan, jadi tidak perlu di-reset.' }, 404);

  if (!isSpecialCode(env, code)) {
    const check = await verifyWithMayar(env, code);
    if (!check.ok) {
      if (check.reason === 'error') return json({ ok: false, pesan: 'Server pembayaran sedang tidak bisa dihubungi. Coba lagi nanti.' }, 503);
      return json({ ok: false, pesan: 'Kode tidak aktif atau tidak ditemukan.' }, 403);
    }
    if (check.email.trim().toLowerCase() !== email) return json({ ok: false, pesan: 'Email tidak sama dengan email pembelian kode ini.' }, 403);
  }
  if (rec.resetAt && Date.now() - Date.parse(rec.resetAt) < RESET_COOLDOWN_MS) {
    const next = new Date(Date.parse(rec.resetAt) + RESET_COOLDOWN_MS).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    return json({ ok: false, pesan: `Reset perangkat hanya bisa sekali dalam 7 hari. Coba lagi mulai ${next}.` }, 429);
  }
  await putRecord(env, key, { ...rec, devices: [], resetAt: new Date().toISOString() });
  return json({ ok: true, pesan: 'Semua perangkat sudah dilepas. Silakan aktifkan perangkat ini.' });
};
