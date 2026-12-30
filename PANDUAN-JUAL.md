# Panduan Menjual Nur Planner (Rp49.000, 2 perangkat)

## Cara kerjanya

1. Pembeli membuka halaman jual (`/promo/`) lalu menekan **Ambil Nur Planner**. Tombol ini membuka halaman bayar Mayar.
2. Setelah membayar, Mayar mengirim **kode lisensi** ke email pembeli.
3. Pembeli membuka `/aktivasi/` dan memasukkan kodenya. Server memeriksa kode itu ke Mayar dan mencatat perangkatnya (maksimal 2).
4. Aplikasi terbuka, tetap bisa dipakai offline, dan catatan tersimpan di HP pembeli.
5. Kalau ganti HP, pembeli memakai **Reset perangkat** (kode + email pembelian), sekali per 7 hari.
6. Kalau kode dinonaktifkan di Mayar (mis. refund), akses perangkat itu ikut tertutup paling lambat 7 hari kemudian. Catatan pembeli tidak dihapus.

Server kecilnya memakai **Cloudflare Pages + Functions** (paket gratis):
- `functions/_middleware.ts` hanya mengirim file aplikasi ke perangkat yang sudah aktif. Pengunjung lain diarahkan ke halaman jual.
- `functions/api/aktivasi.ts`, `status.ts` dan `reset-perangkat.ts` berisi logika aktivasi.
- Data perangkat disimpan di Cloudflare KV.
- API key Mayar hanya tersimpan di server Cloudflare, tidak pernah dikirim ke browser.

## Yang perlu Anda siapkan

### 1. Mayar
1. Daftar di https://mayar.id dan selesaikan verifikasi (KYC) agar bisa menerima uang.
2. **Produk → Software License → Create**:
   - Nama: `Nur Planner – Islamic Life Planner`
   - Harga: `49000`
   - Activation Code Limit: **Tidak terbatas** (batas 2 perangkat diatur oleh server Nur Planner; tiap pemeriksaan kode dihitung Mayar sebagai pemakaian)
   - Notes (tampil setelah bayar): `Terima kasih! Kode lisensi Anda ada di email ini. Aktifkan di: <ALAMAT-BARU>/aktivasi/`
3. Catat **ID produk** (dari halaman detail produk atau URL-nya) dan **tautan halaman bayar** produk.
4. **Integrasi → API Key**: buat API key. Jangan tempel API key di chat; Claude akan memintanya lewat formulir aman.

### 2. Cloudflare
1. Daftar gratis di https://dash.cloudflare.com.
2. Buat API token: **My Profile → API Tokens → Create Token → Edit Cloudflare Workers** (template). Token ini juga diminta lewat formulir aman.

### 3. GitHub (supaya kode tidak bisa diambil gratis)
1. Repo `nur-planner` di-rename menjadi `nur-planner-app` lalu dijadikan **Private**.
2. Buat repo publik baru bernama `nur-planner` yang hanya berisi folder `legacy/`. Itu halaman "Nur Planner sudah pindah" untuk alamat lama, lengkap dengan tombol **Simpan backup data**.

## Pengaturan server (dikerjakan Claude)

| Nama | Isi | Rahasia? |
|---|---|---|
| `MAYAR_API_KEY` | API key Mayar | Ya |
| `MAYAR_PRODUCT_ID` | ID produk License Software | Tidak |
| `MAYAR_API_BASE` | `https://api.mayar.id` (uji coba: `https://api.mayar.io`) | Tidak |
| `COOKIE_SECRET` | string acak panjang | Ya |
| `KODE_KHUSUS` | kode gratis untuk Anda & keluarga, dipisah koma | Ya |
| `MAX_DEVICES` | `2` | Tidak |
| KV binding `NUR_KV` | namespace KV | – |

Juga perlu diisi: `buyUrl` di `public/shared/config.js` (tautan bayar Mayar), dan `NEW_URL` di `legacy/index.html` (alamat baru).

## Uji lokal
```
npm run build
npx wrangler pages dev dist --kv NUR_KV --binding MAYAR_API_KEY=... --binding MAYAR_PRODUCT_ID=... \
  --binding MAYAR_API_BASE=https://api.mayar.io --binding COOKIE_SECRET=... --binding KODE_KHUSUS=...
```
