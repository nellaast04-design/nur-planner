import {
  deviceLabel,
  getRecord,
  isSpecialCode,
  json,
  licenseKey,
  makeCookie,
  maskEmail,
  maxDevices,
  normalizeCode,
  putRecord,
  validDeviceId,
  verifyWithMayar,
  type LicenseRecord,
} from '../../server/access';
import type { Handler } from '../../server/pages';

/** POST {kode, deviceId} → aktifkan perangkat ini. */
export const onRequestPost: Handler = async ({ request, env }) => {
  const body = (await request.json().catch(() => ({}))) as { kode?: unknown; deviceId?: unknown };
  const code = normalizeCode(body.kode);
  if (code.length < 6) return json({ ok: false, pesan: 'Masukkan kode aktivasi dari email Mayar.' }, 400);
  if (!validDeviceId(body.deviceId)) return json({ ok: false, pesan: 'Perangkat tidak dikenali. Muat ulang halaman.' }, 400);
  const deviceId = body.deviceId;

  const key = await licenseKey(code);
  let rec = await getRecord(env, key);
  const special = isSpecialCode(env, code);

  if (!special) {
    const check = await verifyWithMayar(env, code);
    if (!check.ok) {
      if (check.reason === 'error')
        return json({ ok: false, pesan: 'Server pembayaran sedang tidak bisa dihubungi. Coba lagi beberapa menit lagi.' }, 503);
      if (check.reason === 'inactive') {
        if (rec) await putRecord(env, key, { ...rec, revoked: true });
        return json({ ok: false, pesan: 'Kode ini sudah tidak aktif. Hubungi penjual bila ini keliru.' }, 403);
      }
      return json({ ok: false, pesan: 'Kode tidak ditemukan. Periksa lagi kode di email pembelian Anda.' }, 404);
    }
    rec = rec
      ? { ...rec, email: check.email || rec.email, name: check.name || rec.name, revoked: false, checkedAt: new Date().toISOString() }
      : { code, email: check.email, name: check.name, special: false, devices: [], checkedAt: new Date().toISOString() };
  } else {
    rec = rec ?? { code, email: '', name: 'Pemilik', special: true, devices: [], checkedAt: new Date().toISOString() };
  }

  const limit = maxDevices(env);
  const known = rec.devices.some((d) => d.id === deviceId);
  if (!known) {
    if (rec.devices.length >= limit) {
      await putRecord(env, key, rec);
      return json(
        {
          ok: false,
          penuh: true,
          pesan: `Kode ini sudah dipakai di ${limit} perangkat. Untuk pindah perangkat, gunakan "Reset perangkat" di bawah.`,
          perangkat: rec.devices.map((d) => ({ label: d.label, at: d.at })),
        },
        409,
      );
    }
    rec.devices.push({ id: deviceId, label: deviceLabel(request.headers.get('user-agent') ?? ''), at: new Date().toISOString() });
  }
  await putRecord(env, key, rec as LicenseRecord);

  return json(
    { ok: true, nama: rec.name, email: maskEmail(rec.email), terpakai: rec.devices.length, batas: limit },
    200,
    { 'set-cookie': await makeCookie(env, { k: key, d: deviceId, i: Date.now() }) },
  );
};
