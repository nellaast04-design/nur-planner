import { KeyRound } from 'lucide-react';
import { useAccess } from '../hooks/useAccess';

/** Menutup aplikasi bila server menyatakan perangkat ini tidak punya akses. */
export function AccessGate() {
  const access = useAccess(true);
  if (access.state !== 'locked') return null;
  const msg =
    access.alasan === 'device-removed'
      ? 'Perangkat ini sudah dilepas dari kode aktivasi Anda.'
      : access.alasan === 'revoked'
        ? 'Kode aktivasi untuk perangkat ini sudah tidak aktif.'
        : 'Perangkat ini belum diaktifkan.';
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/95 p-6 backdrop-blur" role="alertdialog" aria-modal="true" aria-labelledby="gate-title">
      <div className="card w-full max-w-sm p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-primary-ink">
          <KeyRound size={26} />
        </span>
        <h2 id="gate-title" className="mt-4 text-[20px] font-extrabold text-ink">Aktivasi diperlukan</h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
          {msg} Catatan Anda tetap tersimpan di perangkat ini dan akan muncul lagi setelah aktivasi.
        </p>
        <a href="./aktivasi/" className="mt-5 flex h-12 items-center justify-center rounded-2xl bg-primary text-[15px] font-bold text-white">
          Aktifkan dengan kode
        </a>
      </div>
    </div>
  );
}
