#!/usr/bin/env python3
"""
Membangun data bacaan Nur Planner:
  - src/data/dzikir.ts          (Dzikir Pagi & Petang)
  - src/data/quran/al-waqiah.json (Surat Al-Waqi'ah)
  - src/data/doaSholat.ts       (Doa Sholat Dhuha & Tahajud)

SUMBER
  * Teks Arab dzikir, jumlah bacaan & penanda pagi/petang:
      Seen-Arabic/Morning-And-Evening-Adhkar-DB (ar.json, lisensi MIT)
      https://github.com/Seen-Arabic/Morning-And-Evening-Adhkar-DB
      — disusun dari kitab Hisnul Muslim (Sa'id bin Ali bin Wahf Al-Qahthani).
  * Teks Arab & terjemahan Al-Qur'an (Al-Waqi'ah, Ayat Kursi, Al-Baqarah 285–286,
    Al-Ikhlas, Al-Falaq, An-Nas):
      rioastamal/quran-json (sumber: quran.kemenag.go.id)
      https://github.com/rioastamal/quran-json
  * Doa Tahajud (HR. Bukhari no. 1120) & doa setelah Dhuha (Al-Adab Al-Mufrad
    no. 621 versi Sunnah.com / 619 cetakan lain): teks Arab dari AhmedBaset/hadith-json
    https://github.com/AhmedBaset/hadith-json (bukhari.json, aladab_almufrad.json)
  * Doa Dhuha versi panjang ("Allahumma innadh-dhuha'a dhuha'uka...") bukan hadits;
    masyhur dalam kitab fiqih (mis. I'anatut Thalibin). Teks Arab diambil dari
    fadillaoegi/Dil-alquran (assets/json/doa_umum.json) dan sudah dicocokkan dengan
    beberapa sumber lain (dapoi/Muslim-Q, ilhamhanif536/ppdt, ahlanhabib/Quran-Saku,
    ilmualam/quran) — lafaznya sama.
  * Transliterasi latin & terjemahan Indonesia untuk dzikir non-ayat ditulis
    untuk aplikasi ini (lihat LATIN & TERJEMAH di bawah). Mohon tetap
    dicocokkan dengan buku dzikir yang Anda percaya.

PEMAKAIAN
  python3 scripts/build-bacaan.py <folder-sumber>
  folder-sumber berisi: ar.json (Adhkar-DB), bukhari.json, aladab_almufrad.json,
  doa_umum.json, dan 1.json, 2.json, 56.json, 112.json,
  113.json, 114.json (quran-json/surah).
"""
import json
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1])

# ---------------------------------------------------------------------------
# Perbaikan harakat/salah ketik pada dataset Adhkar-DB.
# Versi petang diturunkan dari versi pagi (lafaz sama; hanya ashbahna→amsaina,
# al-yaum→al-lailah), sehingga harakatnya lengkap & konsisten.
# ---------------------------------------------------------------------------
PATCH = {
    7: [("الْملْكُ لِلَّهِ", "الْمُلْكُ لِلَّهِ"), ("لَهُ الْملْكُ", "لَهُ الْمُلْكُ")],
    8: [
        ("أمسينا وأمسى الملك للَّه", "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ"),
        (
            "رب أسألك خير ما في هذه الليلة، وخير ما بعدها، وأعوذ بك من شر ما في هذه الليلة، وشر ما بعدها",
            "رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا",
        ),
    ],
    10: [
        (
            "اللَّهمَّ بِكَ أمسَينا وبِكَ أصبَحنا وبِكَ نَحيا وبِكَ نموتُ، وإليكَ المصيرُ",
            "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
        )
    ],
    13: [("اللَّهم إني أمسيت", "اللَّهُمَّ إِنِّي أَمْسَيْتُ")],
    15: [("اللَّهم ما أمسى بي", "اللَّهُمَّ مَا أَمْسَى بِي")],
    24: [
        (
            "أَمْسَيْنا وَأَمْسَى الْمُلْكُ للهِ رَبِّ الْعَالَمَيْنِ، اللَّهُمَّ إِنَّي أسْأَلُكَ خَيْرَ هَذَه اللَّيْلَةِ فَتْحَهَا ونَصْرَهَا، ونُوْرَهَا وبَرَكَتهَا، وَهُدَاهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فيهِا وَشَرَّ مَا بَعْدَهَا",
            "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ: فَتْحَهَا، وَنَصْرَهَا، وَنُورَهَا، وَبَرَكَتَهَا، وَهُدَاهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهَا وَشَرِّ مَا بَعْدَهَا",
        )
    ],
    26: [("أمسينا على فطرة الإسلام", "أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلَامِ")],
    29: [("نَبَيِّنَا", "نَبِيِّنَا")],
}

# order → (judul, latin, terjemah, sumber). Terjemah None = ambil terjemahan Kemenag.
TEXTS = {
    2: ("Ayat Kursi",
        "A'uudzu billaahi minasy-syaithaanir-rajiim. Allaahu laa ilaaha illaa huwal-hayyul-qayyuum, laa ta'khudzuhuu sinatuw wa laa naum, lahuu maa fis-samaawaati wa maa fil-ardh, man dzal-ladzii yasyfa'u 'indahuu illaa bi-idznih, ya'lamu maa baina aidiihim wa maa khalfahum, wa laa yuhiithuuna bisyai-im min 'ilmihii illaa bimaa syaa', wasi'a kursiyyuhus-samaawaati wal-ardh, wa laa ya-uuduhuu hifzhuhumaa, wa huwal-'aliyyul-'azhiim.",
        None, "QS. Al-Baqarah: 255 · HR. Al-Hakim, dishahihkan Al-Albani"),
    3: ("Akhir Surat Al-Baqarah",
        "Aamanar-rasuulu bimaa unzila ilaihi mir rabbihii wal-mu'minuun, kullun aamana billaahi wa malaa-ikatihii wa kutubihii wa rusulih, laa nufarriqu baina ahadim mir rusulih, wa qaaluu sami'naa wa atha'naa ghufraanaka rabbanaa wa ilaikal-mashiir. Laa yukallifullaahu nafsan illaa wus'ahaa, lahaa maa kasabat wa 'alaihaa maktasabat, rabbanaa laa tu-aakhidznaa in nasiinaa au akhtha'naa, rabbanaa wa laa tahmil 'alainaa ishran kamaa hamaltahuu 'alal-ladziina min qablinaa, rabbanaa wa laa tuhammilnaa maa laa thaaqata lanaa bih, wa'fu 'annaa, waghfir lanaa, warhamnaa, anta maulaanaa fanshurnaa 'alal-qaumil-kaafiriin.",
        None, "QS. Al-Baqarah: 285–286 · HR. Bukhari & Muslim (dibaca malam hari)"),
    4: ("Surat Al-Ikhlas",
        "Qul huwallaahu ahad. Allaahush-shamad. Lam yalid wa lam yuulad. Wa lam yakul lahuu kufuwan ahad.",
        None, "QS. Al-Ikhlas · HR. Abu Dawud no. 5082, At-Tirmidzi no. 3575"),
    5: ("Surat Al-Falaq",
        "Qul a'uudzu birabbil-falaq. Min syarri maa khalaq. Wa min syarri ghaasiqin idzaa waqab. Wa min syarrin-naffaatsaati fil-'uqad. Wa min syarri haasidin idzaa hasad.",
        None, "QS. Al-Falaq · HR. Abu Dawud no. 5082, At-Tirmidzi no. 3575"),
    6: ("Surat An-Nas",
        "Qul a'uudzu birabbin-naas. Malikin-naas. Ilaahin-naas. Min syarril-waswaasil-khannaas. Alladzii yuwaswisu fii shuduurin-naas. Minal-jinnati wan-naas.",
        None, "QS. An-Nas · HR. Abu Dawud no. 5082, At-Tirmidzi no. 3575"),
    7: ("Ashbahnaa wa ashbahal-mulku lillaah",
        "Ashbahnaa wa ashbahal-mulku lillaah, wal-hamdu lillaah, laa ilaaha illallaahu wahdahuu laa syariika lah, lahul-mulku wa lahul-hamdu wa huwa 'alaa kulli syai-in qadiir. Rabbi as-aluka khaira maa fii haadzal-yaumi wa khaira maa ba'dah, wa a'uudzu bika min syarri maa fii haadzal-yaumi wa syarri maa ba'dah. Rabbi a'uudzu bika minal-kasali wa suu-il-kibar. Rabbi a'uudzu bika min 'adzaabin fin-naari wa 'adzaabin fil-qabr.",
        "Kami telah memasuki waktu pagi dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan milik-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu. Wahai Tuhanku, aku memohon kepada-Mu kebaikan pada hari ini dan kebaikan sesudahnya, dan aku berlindung kepada-Mu dari keburukan pada hari ini dan keburukan sesudahnya. Wahai Tuhanku, aku berlindung kepada-Mu dari kemalasan dan keburukan di masa tua. Wahai Tuhanku, aku berlindung kepada-Mu dari azab di neraka dan azab di kubur.",
        "HR. Muslim no. 2723"),
    8: ("Amsainaa wa amsal-mulku lillaah",
        "Amsainaa wa amsal-mulku lillaah, wal-hamdu lillaah, laa ilaaha illallaahu wahdahuu laa syariika lah, lahul-mulku wa lahul-hamdu wa huwa 'alaa kulli syai-in qadiir. Rabbi as-aluka khaira maa fii haadzihil-lailati wa khaira maa ba'dahaa, wa a'uudzu bika min syarri maa fii haadzihil-lailati wa syarri maa ba'dahaa. Rabbi a'uudzu bika minal-kasali wa suu-il-kibar. Rabbi a'uudzu bika min 'adzaabin fin-naari wa 'adzaabin fil-qabr.",
        "Kami telah memasuki waktu petang dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan milik-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu. Wahai Tuhanku, aku memohon kepada-Mu kebaikan pada malam ini dan kebaikan sesudahnya, dan aku berlindung kepada-Mu dari keburukan pada malam ini dan keburukan sesudahnya. Wahai Tuhanku, aku berlindung kepada-Mu dari kemalasan dan keburukan di masa tua. Wahai Tuhanku, aku berlindung kepada-Mu dari azab di neraka dan azab di kubur.",
        "HR. Muslim no. 2723"),
    9: ("Allaahumma bika ashbahnaa",
        "Allaahumma bika ashbahnaa, wa bika amsainaa, wa bika nahyaa, wa bika namuutu, wa ilaikan-nusyuur.",
        "Ya Allah, dengan-Mu kami memasuki waktu pagi, dengan-Mu kami memasuki waktu petang, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu kami dibangkitkan.",
        "HR. At-Tirmidzi no. 3391"),
    10: ("Allaahumma bika amsainaa",
        "Allaahumma bika amsainaa, wa bika ashbahnaa, wa bika nahyaa, wa bika namuutu, wa ilaikal-mashiir.",
        "Ya Allah, dengan-Mu kami memasuki waktu petang, dengan-Mu kami memasuki waktu pagi, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu tempat kembali.",
        "HR. At-Tirmidzi no. 3391"),
    11: ("Sayyidul Istighfar",
        "Allaahumma anta rabbii laa ilaaha illaa anta, khalaqtanii wa ana 'abduka, wa ana 'alaa 'ahdika wa wa'dika mastatha'tu, a'uudzu bika min syarri maa shana'tu, abuu-u laka bini'matika 'alayya, wa abuu-u bidzanbii, faghfir lii, fa innahuu laa yaghfirudz-dzunuuba illaa anta.",
        "Ya Allah, Engkau Tuhanku, tidak ada tuhan yang berhak disembah selain Engkau. Engkau telah menciptakanku dan aku adalah hamba-Mu. Aku berada di atas perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan apa yang aku perbuat. Aku mengakui nikmat-Mu kepadaku dan aku mengakui dosaku, maka ampunilah aku. Sesungguhnya tidak ada yang mengampuni dosa selain Engkau.",
        "HR. Bukhari no. 6306"),
    12: ("Allaahumma innii ashbahtu usyhiduka",
        "Allaahumma innii ashbahtu usyhiduka, wa usyhidu hamalata 'arsyika, wa malaa-ikataka, wa jamii'a khalqika, annaka antallaahu laa ilaaha illaa anta wahdaka laa syariika laka, wa anna muhammadan 'abduka wa rasuuluk.",
        "Ya Allah, sesungguhnya aku memasuki waktu pagi; aku mempersaksikan Engkau, para malaikat pemikul 'Arsy-Mu, malaikat-malaikat-Mu, dan seluruh makhluk-Mu, bahwa Engkau adalah Allah, tidak ada tuhan yang berhak disembah selain Engkau semata, tiada sekutu bagi-Mu, dan bahwa Muhammad adalah hamba dan utusan-Mu.",
        "HR. Abu Dawud no. 5069"),
    13: ("Allaahumma innii amsaitu usyhiduka",
        "Allaahumma innii amsaitu usyhiduka, wa usyhidu hamalata 'arsyika, wa malaa-ikataka, wa jamii'a khalqika, annaka antallaahu laa ilaaha illaa anta wahdaka laa syariika laka, wa anna muhammadan 'abduka wa rasuuluk.",
        "Ya Allah, sesungguhnya aku memasuki waktu petang; aku mempersaksikan Engkau, para malaikat pemikul 'Arsy-Mu, malaikat-malaikat-Mu, dan seluruh makhluk-Mu, bahwa Engkau adalah Allah, tidak ada tuhan yang berhak disembah selain Engkau semata, tiada sekutu bagi-Mu, dan bahwa Muhammad adalah hamba dan utusan-Mu.",
        "HR. Abu Dawud no. 5069"),
    14: ("Allaahumma maa ashbaha bii min ni'mah",
        "Allaahumma maa ashbaha bii min ni'matin au bi-ahadim min khalqika faminka wahdaka laa syariika laka, falakal-hamdu wa lakasy-syukr.",
        "Ya Allah, nikmat apa pun yang ada padaku atau pada salah seorang makhluk-Mu di waktu pagi ini, semuanya dari-Mu semata, tiada sekutu bagi-Mu. Maka bagi-Mu segala puji dan bagi-Mu segala syukur.",
        "HR. Abu Dawud no. 5073"),
    15: ("Allaahumma maa amsaa bii min ni'mah",
        "Allaahumma maa amsaa bii min ni'matin au bi-ahadim min khalqika faminka wahdaka laa syariika laka, falakal-hamdu wa lakasy-syukr.",
        "Ya Allah, nikmat apa pun yang ada padaku atau pada salah seorang makhluk-Mu di waktu petang ini, semuanya dari-Mu semata, tiada sekutu bagi-Mu. Maka bagi-Mu segala puji dan bagi-Mu segala syukur.",
        "HR. Abu Dawud no. 5073"),
    16: ("Allaahumma 'aafinii fii badanii",
        "Allaahumma 'aafinii fii badanii, allaahumma 'aafinii fii sam'ii, allaahumma 'aafinii fii basharii, laa ilaaha illaa anta. Allaahumma innii a'uudzu bika minal-kufri wal-faqr, wa a'uudzu bika min 'adzaabil-qabr, laa ilaaha illaa anta.",
        "Ya Allah, berilah kesehatan pada badanku. Ya Allah, berilah kesehatan pada pendengaranku. Ya Allah, berilah kesehatan pada penglihatanku. Tidak ada tuhan yang berhak disembah selain Engkau. Ya Allah, sesungguhnya aku berlindung kepada-Mu dari kekafiran dan kefakiran, dan aku berlindung kepada-Mu dari azab kubur. Tidak ada tuhan yang berhak disembah selain Engkau.",
        "HR. Abu Dawud no. 5090, Ahmad"),
    17: ("Hasbiyallaahu laa ilaaha illaa huwa",
        "Hasbiyallaahu laa ilaaha illaa huwa, 'alaihi tawakkaltu, wa huwa rabbul-'arsyil-'azhiim.",
        "Cukuplah Allah bagiku, tidak ada tuhan yang berhak disembah selain Dia. Hanya kepada-Nya aku bertawakal, dan Dia adalah Tuhan pemilik 'Arsy yang agung.",
        "HR. Ibnu As-Sunni no. 71, Abu Dawud no. 5081"),
    18: ("Memohon ampunan & keselamatan",
        "Allaahumma innii as-alukal-'afwa wal-'aafiyata fid-dunyaa wal-aakhirah. Allaahumma innii as-alukal-'afwa wal-'aafiyata fii diinii wa dunyaaya wa ahlii wa maalii. Allaahummastur 'auraatii, wa aamin rau'aatii. Allaahummahfazhnii min baini yadayya, wa min khalfii, wa 'an yamiinii, wa 'an syimaalii, wa min fauqii, wa a'uudzu bi'azhamatika an ughtaala min tahtii.",
        "Ya Allah, sesungguhnya aku memohon kepada-Mu ampunan dan keselamatan di dunia dan akhirat. Ya Allah, sesungguhnya aku memohon kepada-Mu ampunan dan keselamatan dalam agamaku, duniaku, keluargaku, dan hartaku. Ya Allah, tutupilah aib-aibku dan tenteramkanlah aku dari rasa takut. Ya Allah, jagalah aku dari depan, dari belakang, dari kanan, dari kiri, dan dari atasku. Aku berlindung dengan keagungan-Mu agar tidak dicelakakan dari arah bawahku.",
        "HR. Abu Dawud no. 5074, Ibnu Majah no. 3871"),
    19: ("Allaahumma 'aalimal-ghaibi wasy-syahaadah",
        "Allaahumma 'aalimal-ghaibi wasy-syahaadah, faathiras-samaawaati wal-ardh, rabba kulli syai-in wa maliikah, asyhadu al laa ilaaha illaa anta, a'uudzu bika min syarri nafsii, wa min syarrisy-syaithaani wa syarakih, wa an aqtarifa 'alaa nafsii suu-an au ajurrahuu ilaa muslim.",
        "Ya Allah, Yang Maha Mengetahui yang gaib dan yang nyata, Pencipta langit dan bumi, Tuhan dan Penguasa segala sesuatu. Aku bersaksi bahwa tidak ada tuhan yang berhak disembah selain Engkau. Aku berlindung kepada-Mu dari keburukan diriku, dari keburukan setan dan jeratnya, dan dari berbuat keburukan terhadap diriku atau menimpakannya kepada seorang muslim.",
        "HR. At-Tirmidzi no. 3392, Abu Dawud no. 5067"),
    20: ("Bismillaahil-ladzii laa yadhurru",
        "Bismillaahil-ladzii laa yadhurru ma'asmihii syai-un fil ardhi wa laa fis-samaa-i, wa huwas-samii'ul 'aliim.",
        "Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan, dan Dia Maha Mendengar lagi Maha Mengetahui.",
        "HR. Abu Dawud no. 5088, At-Tirmidzi no. 3388"),
    21: ("Radhiitu billaahi rabbaa",
        "Radhiitu billaahi rabbaa, wa bil-islaami diinaa, wa bi muhammadin shallallaahu 'alaihi wa sallama nabiyyaa.",
        "Aku rida Allah sebagai Tuhan, Islam sebagai agama, dan Muhammad ﷺ sebagai nabi.",
        "HR. Ahmad, Abu Dawud, At-Tirmidzi no. 3389"),
    22: ("Yaa hayyu yaa qayyuum",
        "Yaa hayyu yaa qayyuum, birahmatika astaghiits, ashlih lii sya'nii kullahu, wa laa takilnii ilaa nafsii tharfata 'ain.",
        "Wahai Yang Mahahidup, wahai Yang terus-menerus mengurus makhluk-Nya, dengan rahmat-Mu aku memohon pertolongan. Perbaikilah seluruh urusanku dan jangan Engkau serahkan aku kepada diriku sendiri walau sekejap mata.",
        "HR. Al-Hakim, dishahihkan Adz-Dzahabi"),
    23: ("Ashbahnaa ... rabbil-'aalamiin",
        "Ashbahnaa wa ashbahal-mulku lillaahi rabbil-'aalamiin. Allaahumma innii as-aluka khaira haadzal-yaum: fathahuu, wa nashrahuu, wa nuurahuu, wa barakatahuu, wa hudaahu, wa a'uudzu bika min syarri maa fiihi wa syarri maa ba'dah.",
        "Kami telah memasuki waktu pagi dan kerajaan milik Allah, Tuhan semesta alam. Ya Allah, aku memohon kepada-Mu kebaikan hari ini: pembukaannya, pertolongannya, cahayanya, keberkahannya, dan petunjuknya. Aku berlindung kepada-Mu dari keburukan yang ada padanya dan keburukan sesudahnya.",
        "HR. Abu Dawud no. 5084"),
    24: ("Amsainaa ... rabbil-'aalamiin",
        "Amsainaa wa amsal-mulku lillaahi rabbil-'aalamiin. Allaahumma innii as-aluka khaira haadzihil-lailah: fathahaa, wa nashrahaa, wa nuurahaa, wa barakatahaa, wa hudaahaa, wa a'uudzu bika min syarri maa fiihaa wa syarri maa ba'dahaa.",
        "Kami telah memasuki waktu petang dan kerajaan milik Allah, Tuhan semesta alam. Ya Allah, aku memohon kepada-Mu kebaikan malam ini: pembukaannya, pertolongannya, cahayanya, keberkahannya, dan petunjuknya. Aku berlindung kepada-Mu dari keburukan yang ada padanya dan keburukan sesudahnya.",
        "HR. Abu Dawud no. 5084"),
    25: ("Ashbahnaa 'alaa fithratil-islaam",
        "Ashbahnaa 'alaa fithratil-islaam, wa 'alaa kalimatil-ikhlaash, wa 'alaa diini nabiyyinaa muhammadin shallallaahu 'alaihi wa sallam, wa 'alaa millati abiinaa ibraahiim, haniifam muslimaa, wa maa kaana minal-musyrikiin.",
        "Kami memasuki waktu pagi di atas fitrah Islam, di atas kalimat ikhlas (tauhid), di atas agama Nabi kami Muhammad ﷺ, dan di atas millah bapak kami Ibrahim yang lurus lagi berserah diri, dan dia bukan termasuk orang-orang musyrik.",
        "HR. Ahmad no. 15360"),
    26: ("Amsainaa 'alaa fithratil-islaam",
        "Amsainaa 'alaa fithratil-islaam, wa 'alaa kalimatil-ikhlaash, wa 'alaa diini nabiyyinaa muhammadin shallallaahu 'alaihi wa sallam, wa 'alaa millati abiinaa ibraahiim, haniifam muslimaa, wa maa kaana minal-musyrikiin.",
        "Kami memasuki waktu petang di atas fitrah Islam, di atas kalimat ikhlas (tauhid), di atas agama Nabi kami Muhammad ﷺ, dan di atas millah bapak kami Ibrahim yang lurus lagi berserah diri, dan dia bukan termasuk orang-orang musyrik.",
        "HR. Ahmad no. 15360"),
    27: ("Ilmu bermanfaat, rezeki baik, amal diterima",
        "Allaahumma innii as-aluka 'ilman naafi'an, wa rizqan thayyiban, wa 'amalan mutaqabbalan.",
        "Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amalan yang diterima.",
        "HR. Ibnu Majah no. 925"),
    28: ("Tahlil 10x",
        "Laa ilaaha illallaahu wahdahuu laa syariika lah, lahul-mulku wa lahul-hamdu, wa huwa 'alaa kulli syai-in qadiir.",
        "Tidak ada tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan milik-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu.",
        "HR. An-Nasa'i dalam 'Amal al-Yaum wal-Lailah no. 24"),
    29: ("Shalawat Nabi",
        "Allaahumma shalli wa sallim 'alaa nabiyyinaa muhammad.",
        "Ya Allah, limpahkanlah shalawat dan salam kepada Nabi kami Muhammad.",
        "HR. Ath-Thabrani (sebagian ulama melemahkan sanadnya)"),
    30: ("A'uudzu bikalimaatillaahit-taammaat",
        "A'uudzu bikalimaatillaahit-taammaati min syarri maa khalaq.",
        "Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari keburukan makhluk yang Dia ciptakan.",
        "HR. Ahmad no. 7898, An-Nasa'i"),
    31: ("Subhaanallaahi wa bihamdih 'adada khalqih",
        "Subhaanallaahi wa bihamdih, 'adada khalqih, wa ridhaa nafsih, wa zinata 'arsyih, wa midaada kalimaatih.",
        "Mahasuci Allah dan dengan memuji-Nya, sebanyak jumlah makhluk-Nya, seridha diri-Nya, seberat 'Arsy-Nya, dan sebanyak tinta kalimat-kalimat-Nya.",
        "HR. Muslim no. 2726"),
    32: ("Tahlil 100x",
        "Laa ilaaha illallaahu wahdahuu laa syariika lah, lahul-mulku wa lahul-hamdu, wa huwa 'alaa kulli syai-in qadiir.",
        "Tidak ada tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan milik-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu.",
        "HR. Bukhari no. 3293, Muslim no. 2691"),
    33: ("Istighfar 100x",
        "Astaghfirullaaha wa atuubu ilaih.",
        "Aku memohon ampun kepada Allah dan bertobat kepada-Nya.",
        "HR. Bukhari no. 6307, Muslim no. 2702"),
    34: ("Tasbih 100x",
        "Subhaanallaahi wa bihamdih.",
        "Mahasuci Allah dan dengan memuji-Nya.",
        "HR. Muslim no. 2692"),
}


def kemenag(surah: int, ayat: list[int]) -> str:
    d = json.loads((SRC / f"{surah}.json").read_text(encoding="utf-8"))[str(surah)]
    t = d["translations"]["id"]["text"]
    return " ".join(t[str(a)].strip() for a in ayat)


QURAN_TR = {
    2: lambda: kemenag(2, [255]),
    3: lambda: kemenag(2, [285, 286]),
    4: lambda: kemenag(112, [1, 2, 3, 4]),
    5: lambda: kemenag(113, [1, 2, 3, 4, 5]),
    6: lambda: kemenag(114, [1, 2, 3, 4, 5, 6]),
}

TIME = {0: "both", 1: "pagi", 2: "petang"}


def build_dzikir():
    data = json.loads((SRC / "ar.json").read_text(encoding="utf-8"))
    out = []
    for item in data:
        order = item["order"]
        if order not in TEXTS:  # no. 1 = mukadimah, bukan bacaan
            continue
        # NFC menyeragamkan urutan harakat (mis. syaddah+kasrah) agar patch cocok.
        arabic = unicodedata.normalize("NFC", item["content"].strip())
        for old, new in PATCH.get(order, []):
            old, new = unicodedata.normalize("NFC", old), unicodedata.normalize("NFC", new)
            assert old in arabic, f"patch {order} tidak cocok: {old[:30]}"
            arabic = arabic.replace(old, new)
        title, latin, tr, source = TEXTS[order]
        if tr is None:
            tr = QURAN_TR[order]()
        out.append(
            {
                "id": f"dz-{order}",
                "title": title,
                "time": TIME[item["type"]],
                "count": int(item["count"]),
                "arabic": arabic,
                "latin": latin,
                "translation": tr,
                "source": source,
            }
        )
    body = json.dumps(out, ensure_ascii=False, indent=2)
    ts = (
        "// Dihasilkan oleh scripts/build-bacaan.py — jangan diedit manual.\n"
        "// Teks Arab: Seen-Arabic/Morning-And-Evening-Adhkar-DB (MIT), dari Hisnul Muslim.\n"
        "// Terjemahan ayat Al-Qur'an: Kemenag RI (via rioastamal/quran-json).\n"
        "import type { Dzikir } from '../types';\n\n"
        f"export const DZIKIR: Dzikir[] = {body};\n"
    )
    (ROOT / "src/data/dzikir.ts").write_text(ts, encoding="utf-8")
    print(f"dzikir: {len(out)} bacaan")


def build_waqiah():
    d = json.loads((SRC / "56.json").read_text(encoding="utf-8"))["56"]
    n = int(d["number_of_ayah"])
    ayat = [
        {"n": i, "ar": d["text"][str(i)].strip(), "id": d["translations"]["id"]["text"][str(i)].strip()}
        for i in range(1, n + 1)
    ]
    assert len(ayat) == 96
    out = {
        "number": 56,
        "name": d["name"],
        "latin": d["name_latin"],
        "meaning": d["translations"]["id"]["name"],
        "bismillah": json.loads((SRC / "1.json").read_text(encoding="utf-8"))["1"]["text"]["1"].strip(),
        "ayat": ayat,
        "source": "Teks & terjemahan: Kementerian Agama RI (quran.kemenag.go.id) via rioastamal/quran-json",
    }
    path = ROOT / "src/data/quran/al-waqiah.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"al-waqiah: {len(ayat)} ayat")


def hadith(book: str, needle: str, hid: int) -> str:
    d = json.loads((SRC / f"{book}.json").read_text(encoding="utf-8"))
    h = next(h for h in d["hadiths"] if h["id"] == hid)
    text = unicodedata.normalize("NFC", h["arabic"])
    assert needle in text, f"{book} {hid} tidak berisi teks yang dicari"
    return text


def build_doa_sholat():
    # --- Tahajud: matan doa di antara tanda kutip pertama.
    # Dataset memakai penomoran sendiri: id 1088 = Bukhari no. 1120 (selisih tetap 32).
    raw = hadith("bukhari", "يَتَهَجَّدُ", 1088)
    q = '\u200f"\u200f'
    matan = raw.split(q)[1].strip()
    # Buang keraguan perawi "ـ أَوْ لاَ إِلَهَ غَيْرُكَ ـ" & ganti sisipan perawi dengan ﷺ.
    matan = matan.replace(" ـ أَوْ لاَ إِلَهَ غَيْرُكَ ـ", "")
    matan = matan.replace("وَمُحَمَّدٌ صلى الله عليه وسلم حَقٌّ", "وَمُحَمَّدٌ ﷺ حَقٌّ")
    assert matan.startswith("اللَّهُمَّ لَكَ الْحَمْدُ") and matan.endswith("لاَ إِلَهَ إِلاَّ أَنْتَ"), matan[-40:]
    # Tambahan riwayat Sufyan dari Abdul Karim Abu Umayyah dalam hadits yang sama.
    tambahan = raw.split(q)[3].strip()
    assert tambahan == "وَلاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ", tambahan
    tahajud = f"{matan}، {tambahan}"

    # --- Dhuha (hadits Aisyah): matan setelah "ثُمَّ قَالَ‏:‏"
    raw = hadith("aladab_almufrad", "الضُّحَى", 48010)
    dhuha_pendek = raw.split("ثُمَّ قَالَ\u200f:\u200f ")[1].split("، حَتَّى")[0].strip()
    assert dhuha_pendek == "اللَّهُمَّ اغْفِرْ لِي، وَتُبْ عَلَيَّ، إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ", dhuha_pendek

    # --- Dhuha versi panjang
    umum = json.loads((SRC / "doa_umum.json").read_text(encoding="utf-8"))["data"]
    item = next(x for x in umum if x["nama"] == "Doa Setelah Shalat Dhuha")
    dhuha_panjang = unicodedata.normalize("NFC", item["ar"].strip())
    assert dhuha_panjang.startswith("اللَّهُمَّ إِنَّ الضُّحَاءَ ضُحَاؤُكَ")

    out = [
        {
            "id": "dua-sholat-dhuha",
            "title": "Doa Setelah Sholat Dhuha",
            "category": "ibadah",
            "arabic": dhuha_panjang,
            "transliteration": "Allaahumma innadh-dhuhaa-a dhuhaa-uka, wal-bahaa-a bahaa-uka, wal-jamaala jamaaluka, wal-quwwata quwwatuka, wal-qudrata qudratuka, wal-'ishmata 'ishmatuka. Allaahumma in kaana rizqii fis-samaa-i fa anzilhu, wa in kaana fil-ardhi fa akhrijhu, wa in kaana mu'assaran fa yassirhu, wa in kaana haraaman fa thahhirhu, wa in kaana ba'iidan fa qarribhu, bihaqqi dhuhaa-ika wa bahaa-ika wa jamaalika wa quwwatika wa qudratika, aatinii maa aataita 'ibaadakash-shaalihiin.",
            "translation": "Ya Allah, sesungguhnya waktu dhuha adalah waktu dhuha-Mu, keagungan adalah keagungan-Mu, keindahan adalah keindahan-Mu, kekuatan adalah kekuatan-Mu, kekuasaan adalah kekuasaan-Mu, dan penjagaan adalah penjagaan-Mu. Ya Allah, jika rezekiku berada di langit maka turunkanlah, jika berada di bumi maka keluarkanlah, jika sulit maka mudahkanlah, jika haram maka sucikanlah, jika jauh maka dekatkanlah. Dengan hak waktu dhuha-Mu, keagungan-Mu, keindahan-Mu, kekuatan-Mu, dan kekuasaan-Mu, berikanlah kepadaku apa yang telah Engkau berikan kepada hamba-hamba-Mu yang saleh.",
            "source": "Doa masyhur dalam kitab fiqih (mis. I'anatut Thalibin), bukan lafaz hadits",
            "notes": "Dibaca setelah salam sholat Dhuha. Doa ini diamalkan banyak ulama, namun lafaznya tidak berasal dari hadits Nabi ﷺ.",
            "target": 1,
        },
        {
            "id": "dua-sholat-dhuha-hadits",
            "title": "Doa Setelah Dhuha (Riwayat Aisyah)",
            "category": "ibadah",
            "arabic": dhuha_pendek,
            "transliteration": "Allaahummaghfir lii, wa tub 'alayya, innaka antat-tawwaabur-rahiim.",
            "translation": "Ya Allah, ampunilah aku dan terimalah tobatku. Sesungguhnya Engkau Maha Penerima tobat lagi Maha Penyayang.",
            "source": "HR. Bukhari dalam Al-Adab Al-Mufrad no. 621 (penomoran Sunnah.com; cetakan lain no. 619), dishahihkan Al-Albani",
            "notes": "Aisyah meriwayatkan: Rasulullah ﷺ sholat Dhuha lalu membaca doa ini hingga 100 kali.",
            "target": 100,
        },
        {
            "id": "dua-sholat-tahajud",
            "title": "Doa Sholat Tahajud",
            "category": "ibadah",
            "arabic": tahajud,
            "transliteration": "Allaahumma lakal-hamdu anta qayyimus-samaawaati wal-ardhi wa man fiihinn, wa lakal-hamdu laka mulkus-samaawaati wal-ardhi wa man fiihinn, wa lakal-hamdu anta nuurus-samaawaati wal-ardh, wa lakal-hamdu antal-haqq, wa wa'dukal-haqq, wa liqaa-uka haqq, wa qauluka haqq, wal-jannatu haqq, wan-naaru haqq, wan-nabiyyuuna haqq, wa muhammadun shallallaahu 'alaihi wa sallama haqq, was-saa'atu haqq. Allaahumma laka aslamtu, wa bika aamantu, wa 'alaika tawakkaltu, wa ilaika anabtu, wa bika khaashamtu, wa ilaika haakamtu, faghfir lii maa qaddamtu wa maa akhkhartu, wa maa asrartu wa maa a'lantu, antal-muqaddimu wa antal-mu-akhkhiru, laa ilaaha illaa anta, wa laa haula wa laa quwwata illaa billaah.",
            "translation": "Ya Allah, bagi-Mu segala puji, Engkaulah penegak langit dan bumi serta siapa saja yang ada di dalamnya. Bagi-Mu segala puji, milik-Mu kerajaan langit dan bumi serta siapa saja yang ada di dalamnya. Bagi-Mu segala puji, Engkaulah cahaya langit dan bumi. Bagi-Mu segala puji, Engkaulah Yang Mahabenar, janji-Mu benar, pertemuan dengan-Mu benar, firman-Mu benar, surga itu benar, neraka itu benar, para nabi itu benar, Muhammad ﷺ itu benar, dan hari Kiamat itu benar. Ya Allah, kepada-Mu aku berserah diri, kepada-Mu aku beriman, kepada-Mu aku bertawakal, kepada-Mu aku kembali, dengan (pertolongan)-Mu aku berdebat, dan kepada-Mu aku berhukum. Maka ampunilah dosaku yang telah lalu dan yang akan datang, yang aku sembunyikan dan yang aku tampakkan. Engkaulah Yang Mendahulukan dan Engkaulah Yang Mengakhirkan, tidak ada tuhan yang berhak disembah selain Engkau. Tidak ada daya dan kekuatan kecuali dengan pertolongan Allah.",
            "source": "HR. Bukhari no. 1120 (juga Muslim no. 769)",
            "notes": "Dibaca Rasulullah ﷺ ketika bangun malam untuk sholat Tahajud. Kalimat penutup \"wa laa haula wa laa quwwata illaa billaah\" adalah tambahan riwayat Sufyan dalam hadits yang sama.",
            "target": 1,
        },
    ]
    body = json.dumps(out, ensure_ascii=False, indent=2)
    ts = (
        "// Dihasilkan oleh scripts/build-bacaan.py — jangan diedit manual.\n"
        "// Arab Tahajud & Dhuha (hadits): AhmedBaset/hadith-json. Dhuha versi panjang: lihat skrip.\n"
        "import type { Dua } from '../types';\n\n"
        "export const DOA_SHOLAT: Omit<Dua, 'favorite' | 'readCount' | 'createdAt'>[] = "
        f"{body};\n"
    )
    (ROOT / "src/data/doaSholat.ts").write_text(ts, encoding="utf-8")
    print(f"doa sholat: {len(out)} doa")


if __name__ == "__main__":
    build_dzikir()
    build_waqiah()
    build_doa_sholat()
