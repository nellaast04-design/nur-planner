import { accessState, clearCookie, json, maskEmail, maxDevices } from '../../server/access';
import type { Handler } from '../../server/pages';

/** GET → apakah perangkat ini masih punya akses. Dipanggil aplikasi saat online. */
export const onRequestGet: Handler = async ({ request, env, waitUntil }) => {
  const s = await accessState(env, request, waitUntil);
  if (!s.ok || !s.rec) return json({ akses: false, alasan: s.reason }, 401, s.reason === 'no-cookie' ? {} : { 'set-cookie': clearCookie() });
  return json({ akses: true, nama: s.rec.name, email: maskEmail(s.rec.email), terpakai: s.rec.devices.length, batas: maxDevices(env) });
};
