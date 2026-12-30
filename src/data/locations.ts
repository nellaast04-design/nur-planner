import type { PrayerLocation } from '../types';

const WIB = 'Asia/Jakarta';
const WITA = 'Asia/Makassar';
const WIT = 'Asia/Jayapura';

const loc = (id: string, name: string, region: string, lat: number, lng: number, tz = WIB): PrayerLocation => ({
  id, name, region, lat, lng, tz,
});

/**
 * Daftar kota untuk perhitungan jadwal sholat (koordinat perkiraan pusat kota).
 * Selisih beberapa kilometer hanya berpengaruh < 1 menit.
 */
export const LOCATIONS: PrayerLocation[] = [
  loc('jakarta-pusat', 'Jakarta Pusat', 'DKI Jakarta', -6.1805, 106.8284),
  loc('babakan-tangerang', 'Babakan, Tangerang', 'Banten', -6.1848, 106.6292),
  loc('jakarta-selatan', 'Jakarta Selatan', 'DKI Jakarta', -6.2615, 106.8106),
  loc('jakarta-barat', 'Jakarta Barat', 'DKI Jakarta', -6.1674, 106.7637),
  loc('jakarta-timur', 'Jakarta Timur', 'DKI Jakarta', -6.225, 106.9004),
  loc('jakarta-utara', 'Jakarta Utara', 'DKI Jakarta', -6.1214, 106.7741),
  loc('kota-tangerang', 'Kota Tangerang', 'Banten', -6.1783, 106.6319),
  loc('tangerang-selatan', 'Tangerang Selatan', 'Banten', -6.2886, 106.7179),
  loc('serang', 'Serang', 'Banten', -6.12, 106.1503),
  loc('bekasi', 'Bekasi', 'Jawa Barat', -6.2383, 106.9756),
  loc('depok', 'Depok', 'Jawa Barat', -6.4025, 106.7942),
  loc('bogor', 'Bogor', 'Jawa Barat', -6.5971, 106.806),
  loc('bandung', 'Bandung', 'Jawa Barat', -6.9175, 107.6191),
  loc('cirebon', 'Cirebon', 'Jawa Barat', -6.732, 108.5523),
  loc('semarang', 'Semarang', 'Jawa Tengah', -6.9667, 110.4167),
  loc('yogyakarta', 'Yogyakarta', 'DI Yogyakarta', -7.7956, 110.3695),
  loc('surabaya', 'Surabaya', 'Jawa Timur', -7.2575, 112.7521),
  loc('malang', 'Malang', 'Jawa Timur', -7.9666, 112.6326),
  loc('banda-aceh', 'Banda Aceh', 'Aceh', 5.5483, 95.3238),
  loc('medan', 'Medan', 'Sumatera Utara', 3.5952, 98.6722),
  loc('padang', 'Padang', 'Sumatera Barat', -0.9471, 100.4172),
  loc('pekanbaru', 'Pekanbaru', 'Riau', 0.5071, 101.4478),
  loc('palembang', 'Palembang', 'Sumatera Selatan', -2.9761, 104.7754),
  loc('bandar-lampung', 'Bandar Lampung', 'Lampung', -5.3971, 105.2668),
  loc('pontianak', 'Pontianak', 'Kalimantan Barat', -0.0263, 109.3425),
  loc('banjarmasin', 'Banjarmasin', 'Kalimantan Selatan', -3.3186, 114.5944, WITA),
  loc('balikpapan', 'Balikpapan', 'Kalimantan Timur', -1.2379, 116.8529, WITA),
  loc('makassar', 'Makassar', 'Sulawesi Selatan', -5.1477, 119.4327, WITA),
  loc('manado', 'Manado', 'Sulawesi Utara', 1.4748, 124.8421, WITA),
  loc('denpasar', 'Denpasar', 'Bali', -8.6705, 115.2126, WITA),
  loc('mataram', 'Mataram', 'NTB', -8.5833, 116.1167, WITA),
  loc('kupang', 'Kupang', 'NTT', -10.1772, 123.607, WITA),
  loc('ambon', 'Ambon', 'Maluku', -3.6954, 128.1814, WIT),
  loc('jayapura', 'Jayapura', 'Papua', -2.5337, 140.7181, WIT),
];

export const DEFAULT_SAVED_LOCATIONS = ['jakarta-pusat', 'babakan-tangerang'];

export const TZ_LABEL: Record<string, string> = { [WIB]: 'WIB', [WITA]: 'WITA', [WIT]: 'WIT' };

/** Zona waktu Indonesia terdekat dari bujur (untuk lokasi GPS). */
export function tzFromLongitude(lng: number): string {
  if (lng >= 127.5) return WIT;
  if (lng >= 113.5) return WITA;
  return WIB;
}
