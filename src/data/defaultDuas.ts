import type { Dua } from '../types';
import { DOA_SHOLAT } from './doaSholat';

type DuaSeed = Omit<Dua, 'favorite' | 'readCount' | 'createdAt'> & {
  favorite?: boolean;
};

/**
 * Kumpulan doa default.
 * Teks diambil dari ayat Al-Qur'an & hadits yang masyhur; sumber dicantumkan
 * di field `source` agar mudah diverifikasi ulang.
 * Untuk menambah doa, cukup tambahkan objek baru ke array ini.
 */
const seeds: DuaSeed[] = [
  {
    id: 'dua-seribu-dinar',
    title: 'Ayat Seribu Dinar',
    category: 'rezeki',
    arabic:
      'وَمَنْ يَتَّقِ اللّٰهَ يَجْعَلْ لَّهٗ مَخْرَجًا ۙ وَّيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ ۗ وَمَنْ يَّتَوَكَّلْ عَلَى اللّٰهِ فَهُوَ حَسْبُهٗ ۗ اِنَّ اللّٰهَ بَالِغُ اَمْرِهٖ ۗ قَدْ جَعَلَ اللّٰهُ لِكُلِّ شَيْءٍ قَدْرًا',
    transliteration:
      "Wa may yattaqillaaha yaj'al lahuu makhrajaa. Wa yarzuqhu min haitsu laa yahtasib, wa may yatawakkal 'alallaahi fahuwa hasbuh, innallaaha baalighu amrih, qad ja'alallaahu likulli syai-in qadraa.",
    translation:
      'Barangsiapa bertakwa kepada Allah niscaya Dia akan membukakan jalan keluar baginya, dan memberinya rezeki dari arah yang tidak disangka-sangka. Barangsiapa bertawakal kepada Allah, niscaya Allah mencukupkan (keperluan)nya. Sesungguhnya Allah melaksanakan urusan-Nya. Sungguh, Allah telah mengadakan ketentuan bagi setiap sesuatu.',
    source: 'QS. At-Talaq: 2–3',
    target: 7,
    favorite: true,
  },
  {
    id: 'dua-rezeki-halal-amalan',
    title: 'Doa Rezeki Halal & Amalan Diterima',
    category: 'rezeki',
    arabic: 'اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    transliteration:
      "Allaahumma innii as-aluka 'ilman naafi'an, wa rizqan thayyiban, wa 'amalan mutaqabbalan.",
    translation:
      'Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amalan yang diterima.',
    source: 'HR. Ibnu Majah no. 925 (dibaca setelah shalat Subuh)',
    target: 1,
    favorite: true,
  },
  {
    id: 'dua-cukup-halal',
    title: 'Doa Dicukupkan dengan yang Halal',
    category: 'rezeki',
    arabic: 'اَللّٰهُمَّ اكْفِنِيْ بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِيْ بِفَضْلِكَ عَمَّنْ سِوَاكَ',
    transliteration:
      "Allaahummakfinii bihalaalika 'an haraamika, wa aghninii bifadhlika 'amman siwaak.",
    translation:
      'Ya Allah, cukupkanlah aku dengan yang halal dari-Mu sehingga terhindar dari yang haram, dan kayakanlah aku dengan karunia-Mu sehingga tidak bergantung kepada selain-Mu.',
    source: 'HR. At-Tirmidzi no. 3563',
  },
  {
    id: 'dua-nabi-yunus',
    title: 'Doa Nabi Yunus',
    category: 'hajat',
    arabic: 'لَا إِلٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّيْ كُنْتُ مِنَ الظّٰلِمِيْنَ',
    transliteration: 'Laa ilaaha illaa anta subhaanaka innii kuntu minazh-zhaalimiin.',
    translation:
      'Tidak ada tuhan selain Engkau, Mahasuci Engkau. Sungguh, aku termasuk orang-orang yang zalim.',
    source: "QS. Al-Anbiya': 87",
    target: 100,
    favorite: true,
  },
  {
    id: 'dua-hasbunallah',
    title: 'Hasbunallah wa Ni’mal Wakil',
    category: 'hajat',
    arabic: 'حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَكِيْلُ',
    transliteration: "Hasbunallaahu wa ni'mal wakiil.",
    translation: 'Cukuplah Allah (menjadi penolong) bagi kami, dan Dia sebaik-baik pelindung.',
    source: 'QS. Ali Imran: 173',
    target: 33,
  },
  {
    id: 'dua-ketenangan-hati',
    title: 'Doa Ketenangan & Keteguhan Hati',
    category: 'ketenangan',
    arabic: 'يَا مُقَلِّبَ الْقُلُوْبِ ثَبِّتْ قَلْبِيْ عَلٰى دِيْنِكَ',
    transliteration: "Yaa muqallibal quluub, tsabbit qalbii 'alaa diinik.",
    translation: 'Wahai Dzat yang membolak-balikkan hati, teguhkanlah hatiku di atas agama-Mu.',
    source: 'HR. At-Tirmidzi no. 2140',
    favorite: true,
  },
  {
    id: 'dua-dzikir-tenang',
    title: 'Hati Tenang dengan Mengingat Allah',
    category: 'ketenangan',
    arabic: 'أَلَا بِذِكْرِ اللّٰهِ تَطْمَئِنُّ الْقُلُوْبُ',
    transliteration: "Alaa bidzikrillaahi tathma-innul quluub.",
    translation: 'Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.',
    source: "QS. Ar-Ra'd: 28",
  },
  {
    id: 'dua-kemudahan',
    title: 'Doa Memohon Kemudahan Urusan',
    category: 'hajat',
    arabic: 'رَبِّ اشْرَحْ لِيْ صَدْرِيْ ۙ وَيَسِّرْ لِيْ أَمْرِيْ ۙ وَاحْلُلْ عُقْدَةً مِّنْ لِّسَانِيْ ۙ يَفْقَهُوْا قَوْلِيْ',
    transliteration:
      "Rabbisy-rah lii shadrii, wa yassir lii amrii, wahlul 'uqdatam mil lisaanii, yafqahuu qaulii.",
    translation:
      'Ya Tuhanku, lapangkanlah dadaku, mudahkanlah untukku urusanku, dan lepaskanlah kekakuan dari lidahku, agar mereka mengerti perkataanku.',
    source: 'QS. Taha: 25–28',
  },
  {
    id: 'dua-orang-tua',
    title: 'Doa untuk Kedua Orang Tua',
    category: 'keluarga',
    arabic: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيٰنِيْ صَغِيْرًا',
    transliteration: 'Rabbirhamhumaa kamaa rabbayaanii shaghiiraa.',
    translation:
      'Wahai Tuhanku, sayangilah keduanya sebagaimana mereka berdua telah mendidik aku pada waktu kecil.',
    source: "QS. Al-Isra': 24",
    favorite: true,
  },
  {
    id: 'dua-keluarga',
    title: 'Doa Keluarga Penyejuk Hati',
    category: 'keluarga',
    arabic:
      'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيّٰتِنَا قُرَّةَ أَعْيُنٍ وَّاجْعَلْنَا لِلْمُتَّقِيْنَ إِمَامًا',
    transliteration:
      "Rabbanaa hab lanaa min azwaajinaa wa dzurriyyaatinaa qurrata a'yun, waj'alnaa lil muttaqiina imaamaa.",
    translation:
      'Ya Tuhan kami, anugerahkanlah kepada kami pasangan dan keturunan kami sebagai penyejuk hati, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.',
    source: 'QS. Al-Furqan: 74',
  },
  {
    id: 'dua-perlindungan',
    title: 'Doa Perlindungan Pagi & Petang',
    category: 'ketenangan',
    arabic:
      'بِسْمِ اللّٰهِ الَّذِيْ لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيْعُ الْعَلِيْمُ',
    transliteration:
      "Bismillaahil-ladzii laa yadhurru ma'asmihii syai-un fil ardhi wa laa fis-samaa-i, wa huwas-samii'ul 'aliim.",
    translation:
      'Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan, dan Dia Maha Mendengar lagi Maha Mengetahui.',
    source: 'HR. Abu Dawud no. 5088 & At-Tirmidzi no. 3388 (dibaca 3x pagi & petang)',
    target: 3,
  },
  {
    id: 'dua-sapu-jagat',
    title: 'Doa Kebaikan Dunia & Akhirat',
    category: 'ibadah',
    arabic: 'رَبَّنَا اٰتِنَا فِي الدُّنْيَا حَسَنَةً وَّفِي الْاٰخِرَةِ حَسَنَةً وَّقِنَا عَذَابَ النَّارِ',
    transliteration:
      "Rabbanaa aatinaa fid-dunyaa hasanah, wa fil-aakhirati hasanah, wa qinaa 'adzaaban-naar.",
    translation:
      'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka.',
    source: 'QS. Al-Baqarah: 201',
    favorite: true,
  },
  {
    id: 'dua-istiqamah-ibadah',
    title: 'Doa Agar Istiqamah Beribadah',
    category: 'ibadah',
    arabic: 'اَللّٰهُمَّ أَعِنِّيْ عَلٰى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    transliteration: "Allaahumma a'innii 'alaa dzikrika wa syukrika wa husni 'ibaadatik.",
    translation:
      'Ya Allah, tolonglah aku untuk berzikir kepada-Mu, bersyukur kepada-Mu, dan beribadah dengan baik kepada-Mu.',
    source: 'HR. Abu Dawud no. 1522',
  },
  {
    id: 'dua-tambah-ilmu',
    title: 'Doa Memohon Tambahan Ilmu',
    category: 'quran',
    arabic: 'رَبِّ زِدْنِيْ عِلْمًا',
    transliteration: "Rabbi zidnii 'ilmaa.",
    translation: 'Ya Tuhanku, tambahkanlah ilmu kepadaku.',
    source: 'QS. Taha: 114',
    target: 33,
  },
];

/** Doa yang ditambahkan di versi data 2 (untuk melengkapi data pengguna lama). */
export const DUAS_V2: DuaSeed[] = DOA_SHOLAT;

const toDua = (s: DuaSeed, now: string): Dua => ({ ...s, favorite: s.favorite ?? false, readCount: 0, createdAt: now });

/**
 * Tambahkan doa bawaan yang baru ke data lama (sekali saja, berdasarkan versi data),
 * tanpa menduplikasi bila id sudah ada.
 */
export function migrateDuas(duas: Dua[], fromVersion: number, now = new Date().toISOString()): Dua[] {
  if (fromVersion >= 2) return duas;
  const ids = new Set(duas.map((d) => d.id));
  return [...duas, ...DUAS_V2.filter((s) => !ids.has(s.id)).map((s) => toDua(s, now))];
}

export function createDefaultDuas(now = new Date().toISOString()): Dua[] {
  return [...seeds, ...DUAS_V2].map((s) => ({
    ...s,
    favorite: s.favorite ?? false,
    readCount: 0,
    createdAt: now,
  }));
}
