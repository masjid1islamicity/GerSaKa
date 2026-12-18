export interface ThobibModule {
  id: string;
  orderLabel: string;
  title: string;
  durationMinutes: number;
  level: "Dasar" | "Menengah" | "Praktik Aman";
  summary: string;
  hadithOrAdab: string;
  keyLessons: string[];
  practicalTask: string;
}

export interface ThobibAnatomyPoint {
  id: string;
  code: string;
  nameLatin: string;
  nameArabic: string;
  zoneLabel: string;
  svgX: number;
  svgY: number;
  kidSafeMethod: "Bekam Kering Ringan" | "Kop Luncur Minyak Zaitun" | "Edukasi Anatomi Saja";
  recommendedDurationMin: string;
  maxSafePressureKpa: number;
  indicationsForYouth: string[];
  safetyRule: string;
}

export interface ThobibQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ThobibClassSession {
  id: string;
  title: string;
  mentor: string;
  scheduleLabel: string;
  ageGroup: string;
  focus: string;
  remainingQuota: number;
}

export interface ThobibEnrollmentRecord {
  id: string;
  childName: string;
  childAge: number;
  guardianName: string;
  sessionTitle: string;
  scheduleDate: string;
  createdAt: string;
}

export interface ThobibMilestoneDefinition {
  id: string;
  stage: 1 | 2 | 3;
  stageTitle: string;
  category: "Kebugaran Fisik" | "Adab & Kurikulum" | "Keselamatan & Praktik";
  title: string;
  description: string;
  targetMetricLabel: string;
  autoCheckKey?: "modules_4" | "safety_5" | "simulator_tested" | "quiz_80" | "enrolled_1" | "wearable_exercise" | "wearable_sleep";
}

export const THOBIB_CILIK_MILESTONES: ThobibMilestoneDefinition[] = [
  {
    id: "ms-adab-modul",
    stage: 1,
    stageTitle: "Tahap 1 · Fondasi Adab & Kebiasaan Sehat",
    category: "Adab & Kurikulum",
    title: "Tuntas 4 Modul Adab & Thibbun Nabawi",
    description: "Memahami niat tabib muda, thaharah, doa kesembuhan, dan prinsip dasar bekam kering ramah anak.",
    targetMetricLabel: "4 / 4 modul",
    autoCheckKey: "modules_4"
  },
  {
    id: "ms-kebugaran-olahraga",
    stage: 1,
    stageTitle: "Tahap 1 · Fondasi Adab & Kebiasaan Sehat",
    category: "Kebugaran Fisik",
    title: "Aktif Bergerak & Olahraga Harian Pelajar",
    description: "Mencapai minimal 45 menit aktivitas olahraga atau permainan aktif harian yang tercatat wearable/keluarga.",
    targetMetricLabel: "≥ 45 menit/hari",
    autoCheckKey: "wearable_exercise"
  },
  {
    id: "ms-hidrasi-madu",
    stage: 1,
    stageTitle: "Tahap 1 · Fondasi Adab & Kebiasaan Sehat",
    category: "Kebugaran Fisik",
    title: "Rutin Hidrasi Thayyib & Air Madu Pagi",
    description: "Membiasakan minum air putih cukup dan 1 sendok madu hangat sebelum beraktivitas sekolah.",
    targetMetricLabel: "Kebiasaan Harian"
  },
  {
    id: "ms-skrining-aman",
    stage: 2,
    stageTitle: "Tahap 2 · Kesiapan Keselamatan & Kebugaran",
    category: "Keselamatan & Praktik",
    title: "Lulus 5/5 Skrining Keselamatan Pra-Sesi",
    description: "Memenuhi seluruh syarat usia, kecukupan makan, kondisi bebas demam/anemia, izin wali, dan alat steril.",
    targetMetricLabel: "5 / 5 kriteria",
    autoCheckKey: "safety_5"
  },
  {
    id: "ms-simulator-kop",
    stage: 2,
    stageTitle: "Tahap 2 · Kesiapan Keselamatan & Kebugaran",
    category: "Keselamatan & Praktik",
    title: "Kuasai Simulator Titik & Tekanan Kop Aman",
    description: "Mempraktikkan eksplorasi titik punggung aman dan menjaga tekanan simulasi di bawah batas maksimal anak (≤ 20 kPa).",
    targetMetricLabel: "≤ 20 kPa & ≤ 6 mnt",
    autoCheckKey: "simulator_tested"
  },
  {
    id: "ms-kebugaran-tidur",
    stage: 2,
    stageTitle: "Tahap 2 · Kesiapan Keselamatan & Kebugaran",
    category: "Kebugaran Fisik",
    title: "Disiplin Tidur Sirkadian & Ergonomi Belajar",
    description: "Menjaga durasi tidur berkualitas minimal 7,5 jam per malam serta istirahat mata 20-20-20 saat belajar.",
    targetMetricLabel: "≥ 7,5 jam tidur",
    autoCheckKey: "wearable_sleep"
  },
  {
    id: "ms-kuis-80",
    stage: 3,
    stageTitle: "Tahap 3 · Kader Teladan & Sertifikasi",
    category: "Adab & Kurikulum",
    title: "Lulus Kuis Kompetensi Thobib Cilik",
    description: "Memperoleh skor evaluasi minimal 80% pada uji pemahaman anatomi, tanggal sunnah, dan sterilisasi.",
    targetMetricLabel: "Skor ≥ 80%",
    autoCheckKey: "quiz_80"
  },
  {
    id: "ms-kelas-pendampingan",
    stage: 3,
    stageTitle: "Tahap 3 · Kader Teladan & Sertifikasi",
    category: "Keselamatan & Praktik",
    title: "Terdaftar / Hadir Sesi Pembinaan PBI & Wali",
    description: "Mengikuti minimal 1 sesi pembinaan atau praktik bekam kering terbimbing bersama terapis PBI dan orang tua.",
    targetMetricLabel: "≥ 1 sesi terbimbing",
    autoCheckKey: "enrolled_1"
  }
];

export const THOBIB_CILIK_MODULES: ThobibModule[] = [
  {
    id: "tc-mod-1",
    orderLabel: "01",
    title: "Adab Tabib Muda & Pengantar Thibbun Nabawi",
    durationMinutes: 15,
    level: "Dasar",
    summary:
      "Mengenalkan anak pada niat menolong keluarga dengan ilmu kesehatan Islami, menjaga kebersihan diri (thaharah), serta mengenal tiga jalan kesembuhan dalam hadits shahih.",
    hadithOrAdab:
      "\"Kesembuhan itu ada pada tiga perkara: tegukan madu, alat bekam, dan sundutan api — namun aku melarang umatku dari sundutan api.\" (HR. Al-Bukhari)",
    keyLessons: [
      "Membaca Basmalah dan doa kesembuhan sebelum merawat anggota keluarga.",
      "Memahami peran Thobib Cilik sebagai edukator hidup sehat dan pendamping pertama di rumah.",
      "Mengenal perbedaan bekam kering relaksasi untuk anak/keluarga dan bekam basah oleh terapis dewasa berlisensi."
    ],
    practicalTask:
      "Hafalkan doa kesembuhan singkat dan praktikkan cara menyiapkan segelas air madu hangat untuk orang tua."
  },
  {
    id: "tc-mod-2",
    orderLabel: "02",
    title: "Bekam Kering & Kop Luncur Ramah Anak",
    durationMinutes: 20,
    level: "Praktik Aman",
    summary:
      "Pelatihan khusus teknik tanpa sayatan (non-invasif) menggunakan kop vakum bertekanan lembut dan minyak zaitun hangat untuk meredakan pegal bahu serta masuk angin.",
    hadithOrAdab:
      "Prinsip utama Hifzh An-Nafs (menjaga jiwa): anak usia sekolah hanya berlatih bekam kering tekanan ringan dengan pengawasan orang tua atau pembina PBI.",
    keyLessons: [
      "Mengatur tekanan pompa vakum lembut (maksimal 15–20 kPa untuk anak, durasi 3–5 menit).",
      "Teknik kop luncur dengan minyak zaitun extra virgin di area punggung atas untuk melancarkan sirkulasi.",
      "Mengenali batas aman: hentikan segera jika anak merasa tidak nyaman, pusing, atau kulit terlalu sensitif."
    ],
    practicalTask:
      "Uji simulasi pompa kop kering pada lengan sendiri untuk merasakan batas tarikan lembut yang nyaman."
  },
  {
    id: "tc-mod-3",
    orderLabel: "03",
    title: "Peta Titik Aman & Skrining Keselamatan",
    durationMinutes: 20,
    level: "Menengah",
    summary:
      "Mempelajari titik anatomi punggung atas yang aman (Al-Kahil, Al-Katifain, Al-Warik) beserta syarat skrining kesehatan sebelum sesi dimulai.",
    hadithOrAdab:
      "Rasulullah ﷺ berbekam di titik Al-Kahil (tengkuk bawah) dan dua urat leher atas, serta menganjurkan tanggal 17, 19, dan 21 bulan Qamariyah.",
    keyLessons: [
      "Syarat wajib sebelum bekam: tidak dalam kondisi lapar berat, demam tinggi, atau anemia (pucat/lemas).",
      "Anak usia di bawah 12 tahun dilarang melakukan bekam basah/sayatan tanpa rekomendasi dokter spesialis.",
      "Mengidentifikasi titik larangan seperti tulang belakang langsung, area luka, dan pembuluh nadi besar di leher depan."
    ],
    practicalTask:
      "Lengkapi simulasi peta titik punggung dan tentukan tekanan aman untuk masing-masing titik."
  },
  {
    id: "tc-mod-4",
    orderLabel: "04",
    title: "Sterilisasi Alat & Pemulihan Pasca Sesi",
    durationMinutes: 15,
    level: "Praktik Aman",
    summary:
      "Standar higienitas ala klinik GerSaKa LimoCity: cuci tangan 6 langkah, pembersihan kop dengan alkohol medis, serta nutrisi pemulihan alami.",
    hadithOrAdab:
      "\"Kebersihan adalah sebagian dari iman\" (HR. Muslim) — setiap alat terapi harus bersih, kering, dan tersimpan tertutup rapat.",
    keyLessons: [
      "Mencuci tangan dengan sabun selama 20 detik sebelum menyentuh alat kop atau kulit pasien.",
      "Membersihkan kop vakum dengan tisu antiseptik sebelum dan sesudah latihan.",
      "Memberikan air mineral hangat atau madu encer serta menganjurkan istirahat 15 menit setelah terapi."
    ],
    practicalTask:
      "Susun kotak perlengkapan Thobib Cilik di rumah berisi kop kering bersih, minyak zaitun, kapas steril, dan madu murni."
  }
];

export const THOBIB_ANATOMY_POINTS: ThobibAnatomyPoint[] = [
  {
    id: "tc-kahil",
    code: "C7-T1",
    nameLatin: "Al-Kahil (Punuk Atas)",
    nameArabic: "الكاهل",
    zoneLabel: "Punggung atas bagian tengah (perbatasan leher & bahu)",
    svgX: 140,
    svgY: 74,
    kidSafeMethod: "Bekam Kering Ringan",
    recommendedDurationMin: "4 – 5 menit",
    maxSafePressureKpa: 18,
    indicationsForYouth: [
      "Pegal leher akibat belajar atau menatap layar terlalu lama",
      "Meningkatkan rasa rileks dan kualitas tidur malam pelajar",
      "Titik pengenalan utama sunnah Hijamah"
    ],
    safetyRule:
      "Gunakan kop ukuran kecil/sedang (3–4 cm) dengan 1–2 tarikan pompa lembut saja; tanpa sayatan."
  },
  {
    id: "tc-katifain-l",
    code: "Trap-Kiri & Kanan",
    nameLatin: "Al-Katifain (Puncak Bahu)",
    nameArabic: "الكتفين",
    zoneLabel: "Otot bahu kanan dan kiri yang menopang ransel sekolah",
    svgX: 96,
    svgY: 96,
    kidSafeMethod: "Kop Luncur Minyak Zaitun",
    recommendedDurationMin: "5 – 6 menit",
    maxSafePressureKpa: 20,
    indicationsForYouth: [
      "Ketegangan otot bahu akibat membawa tas sekolah berat",
      "Pemulihan kelelahan otot setelah olahraga atau pramuka",
      "Melancarkan aliran darah lokal di area bahu dan lengan atas"
    ],
    safetyRule:
      "Oleskan minyak zaitun terlebih dahulu agar kop meluncur mulus tanpa meninggalkan memar gelap."
  },
  {
    id: "tc-mankib",
    code: "T4-T6 Bilateral",
    nameLatin: "Zharul Qalb (Punggung Tengah)",
    nameArabic: "ظهر القلب",
    zoneLabel: "Punggung tengah di kanan-kiri tulang belikat",
    svgX: 178,
    svgY: 132,
    kidSafeMethod: "Bekam Kering Ringan",
    recommendedDurationMin: "4 – 5 menit",
    maxSafePressureKpa: 16,
    indicationsForYouth: [
      "Membantu melegakan rasa sesak ringan akibat masuk angin",
      "Menenangkan sistem saraf otonom anak saat stres menjelang ujian",
      "Alternatif relaksasi punggung yang sangat nyaman"
    ],
    safetyRule:
      "Posisikan kop di samping tulang belakang (otot paravertebral), jangan tepat di atas tonjolan tulang."
  },
  {
    id: "tc-warik",
    code: "L4-S1 Lumbar",
    nameLatin: "Al-Warik (Pinggang Bawah)",
    nameArabic: "الورك",
    zoneLabel: "Pinggang bawah kanan dan kiri di atas panggul",
    svgX: 112,
    svgY: 196,
    kidSafeMethod: "Kop Luncur Minyak Zaitun",
    recommendedDurationMin: "5 – 7 menit",
    maxSafePressureKpa: 22,
    indicationsForYouth: [
      "Pegal pinggang akibat duduk belajar berjam-jam",
      "Relaksasi otot punggung bawah pasca latihan atletik remaja",
      "Mendukung kelenturan gerak tubuh harian"
    ],
    safetyRule:
      "Pastikan pasien berada dalam posisi tengkurap atau duduk bersandar nyaman dan sudah makan 1–2 jam sebelumnya."
  },
  {
    id: "tc-akhdain",
    code: "Cervical Lateral",
    nameLatin: "Al-Akhda'ain (Leher Samping)",
    nameArabic: "الأخدعان",
    zoneLabel: "Area leher samping bagian belakang otot sternokleidomastoid",
    svgX: 158,
    svgY: 50,
    kidSafeMethod: "Edukasi Anatomi Saja",
    recommendedDurationMin: "Hanya observasi edukasi",
    maxSafePressureKpa: 10,
    indicationsForYouth: [
      "Materi pengenalan anatomi pembuluh darah leher agar berhati-hati",
      "Pemahaman alasan mengapa area leher hanya ditangani terapis PBI/dokter"
    ],
    safetyRule:
      "Khusus edukasi anatomi: anak dilarang memasang kop vakum di area leher depan maupun samping."
  }
];

export const THOBIB_CILIK_QUIZ: ThobibQuizQuestion[] = [
  {
    id: "q1",
    question:
      "Teknik bekam apa yang paling aman dipelajari dan dipraktikkan oleh peserta Thobib Cilik bersama pendampingan orang tua?",
    options: [
      "Bekam basah dengan jarum di leher",
      "Bekam kering ringan atau kop luncur minyak zaitun tanpa sayatan",
      "Bekam api tradisional tanpa pengawasan",
      "Bekam bertekanan maksimal hingga 60 kPa"
    ],
    correctIndex: 1,
    explanation:
      "Thobib Cilik berfokus pada edukasi anatomi dan praktik non-invasif (bekam kering ringan / kop luncur minyak zaitun) agar aman bagi kulit dan sirkulasi anak."
  },
  {
    id: "q2",
    question:
      "Tanggal berapa dalam kalender Hijriah yang merupakan jadwal sunnah utama pelaksanaan Al-Hijamah?",
    options: [
      "Tanggal 1, 2, dan 3 Hijriah",
      "Tanggal 10, 12, dan 14 Hijriah",
      "Tanggal 17, 19, dan 21 Hijriah",
      "Tanggal 28, 29, dan 30 Hijriah"
    ],
    correctIndex: 2,
    explanation:
      "Sesuai hadits riwayat Abu Dawud dan At-Tirmidzi, tanggal sunnah utama untuk berbekam adalah tanggal 17, 19, dan 21 Hijriah."
  },
  {
    id: "q3",
    question:
      "Sebelum memulai latihan kop kering pada anggota keluarga, langkah skrining dan adab pertama yang wajib dilakukan adalah...",
    options: [
      "Langsung menempelkan kop sekuat mungkin",
      "Mencuci tangan, memastikan alat steril, cek kondisi tubuh tidak lemas/lapar berat, serta berdoa",
      "Meminta pasien berlari kencang terlebih dahulu",
      "Menyimpan kop tanpa dibersihkan setelah selesai"
    ],
    correctIndex: 1,
    explanation:
      "Kebersihan tangan & alat (thaharah medis), doa, serta memastikan pasien cukup makan dan tidak lemas/demam adalah protokol keselamatan wajib."
  },
  {
    id: "q4",
    question:
      "Titik Al-Kahil berada di area tubuh bagian mana?",
    options: [
      "Tengah punggung atas setinggi ruas tulang leher ke-7 (punuk atas)",
      "Telapak kaki bagian tengah",
      "Tepat di atas tulang tempurung lutut",
      "Pergelangan tangan bagian dalam"
    ],
    correctIndex: 0,
    explanation:
      "Al-Kahil terletak di punggung atas (area C7-T1), menjadi titik utama bekam sunnah yang paling sering dikenalkan."
  },
  {
    id: "q5",
    question:
      "Asupan alami apa yang sangat dianjurkan diberikan setelah sesi relaksasi bekam kering untuk menjaga hidrasi?",
    options: [
      "Minuman bersoda dingin berkafein tinggi",
      "Air putih hangat atau air madu murni",
      "Makanan cepat saji berlemak tinggi",
      "Tidak boleh minum selama 6 jam"
    ],
    correctIndex: 1,
    explanation:
      "Air putih hangat atau seduhan madu murni membantu rehidrasi seluler dan mengembalikan energi tubuh pasca terapi."
  }
];

export const THOBIB_CLASS_SESSIONS: ThobibClassSession[] = [
  {
    id: "cls-01",
    title: "Kelas Kader Thobib Cilik — Angkatan Muda LimoCity",
    mentor: "Ust. Ahmad Subhan, PBI & dr. Muhammad Razi, Sp.Ak",
    scheduleLabel: "Sabtu Pagi · 08:30 – 10:30 WIB",
    ageGroup: "Usia 8 – 13 Tahun (Didampingi Orang Tua)",
    focus: "Pengenalan adab Thibbun Nabawi, simulasi kop kering, & P3K madu",
    remainingQuota: 6
  },
  {
    id: "cls-02",
    title: "Lokakarya Remaja Thobib & Anatomi Hijamah Medis",
    mentor: "Tim Fisioterapi & PBI Rumah Sehat GerSaKa",
    scheduleLabel: "Ahad Sore · 15:30 – 17:15 WIB",
    ageGroup: "Usia 14 – 17 Tahun",
    focus: "Pemetaan titik Al-Kahil & Al-Katifain, kop luncur olahraga, sterilisasi klinis",
    remainingQuota: 4
  },
  {
    id: "cls-03",
    title: "Klinik Edukasi Bekam Kering Keluarga (Tanggal Sunnah 17/19/21 H)",
    mentor: "Ustadzah Nurul Hidayah (Terapis PBI Wanita & Anak)",
    scheduleLabel: "Sesuai Kalender Hijriah 17, 19, 21 · 09:00 – 11:30 WIB",
    ageGroup: "Keluarga & Anak (Usia 7+ Tahun)",
    focus: "Sesi praktik aman keluarga & konsultasi imunitas anak berbasis Thibbun Nabawi",
    remainingQuota: 5
  }
];
