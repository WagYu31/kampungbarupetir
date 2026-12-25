export interface OfficialItem {
  id: string;
  role: string;
  name: string;
  phone: string;
  tier: "pimpinan" | "bpd" | "sekretariat" | "kaur" | "kasi" | "kadus";
  photo?: string;
  period?: string;
  nipd?: string;
  education?: string;
  workArea?: string;
  duties?: string;
  status?: "Aktif" | "Plt." | "Cuti" | "Nonaktif";
  showPhonePublic?: boolean;
}

export interface SuratType {
  id: string;
  code: string;
  name: string;
  shortDesc: string;
  category: "Umum" | "Kesejahteraan" | "Kependudukan";
  requirements: string[];
  extraFields: { key: string; label: string; placeholder: string; required?: boolean }[];
}

export interface NewsArticle {
  slug: string;
  title: string;
  category:
    | "Pengumuman"
    | "Pemerintahan"
    | "Pembangunan"
    | "Ekonomi Desa"
    | "Transparansi"
    | "Lingkungan";
  date: string;
  readTime: string;
  author: string;
  image: string;
  excerpt: string;
  content: string[];
  status?: "published" | "draft";
  featured?: boolean;
  youtubeUrl?: string;
}

export interface LeaderHistoryItem {
  order: number;
  name: string;
  tenure: string;
  note: string;
  current?: boolean;
}

export const VILLAGE_PROFILE = {
  name: "Desa Kampung Baru",
  fullName: "Pemerintah Desa Kampung Baru",
  subdistrict: "Kecamatan Petir",
  regency: "Kabupaten Serang",
  province: "Provinsi Banten",
  postalCode: "42172",
  motto: "Mandiri dan Sejahtera",
  tagline: "Desa Kreatif",
  domain: "desakampungbarupetir.my.id",
  siteUrl: "https://www.desakampungbarupetir.my.id",
  address: "Jl. Cibeo - Seuat KM. 2, Desa Kampung Baru, Kec. Petir, Kab. Serang, Banten 42172",
  coordinates: {
    lat: -6.2217444,
    lng: 106.1582508,
    plusCode: "Q5H5+88R",
    label: "-6.221744, 106.158251",
  },
  contact: {
    whatsapp: "083812595909",
    whatsappDisplay: "0838-1259-5909",
    whatsappSecondary: "085939951024",
    whatsappSecondaryDisplay: "0859-3995-1024",
    picName: "Rahmatullah (Sekretaris Desa)",
    picPhone: "083812595909",
    picPhoneDisplay: "0838-1259-5909",
  },
  hours: [
    { day: "Senin - Kamis", time: "08:00 - 16:00 WIB" },
    { day: "Jumat", time: "08:00 - 11:30 & 13:30 - 16:00 WIB" },
    { day: "Sabtu - Minggu", time: "Layanan online 24 jam", highlight: true },
  ],
  stats: {
    population: 3112,
    households: 935,
    male: 1462,
    female: 1650,
    areaHa: 200.27,
    rt: 13,
    rw: 4,
  },
  leader: {
    name: "Roji",
    title: "Kepala Desa Kampung Baru",
    period: "2021 - 2029",
    totalYears: "17 Tahun Mengabdi",
    quote:
      "Selamat datang warga Desa Kampung Baru. Terima kasih telah menggunakan Aplikasi Digitalisasi Desa untuk mempermudah layanan dan memajukan desa kita bersama.",
    greeting: [
      "Assalamualaikum warahmatullahi wabarakatuh. Selamat datang di portal resmi Pemerintah Desa Kampung Baru, Kecamatan Petir, Kabupaten Serang. Terima kasih kepada seluruh masyarakat yang telah menggunakan layanan digitalisasi desa sebagai wujud kemajuan bersama.",
      "Melalui keterbukaan informasi, penguatan potensi lokal BUMDes Abhipraya Sakti, serta semangat gotong royong di 13 RT dan 4 RW, kami berkomitmen menghadirkan pelayanan publik yang profesional, transparan, dan mudah diakses oleh setiap warga kapan saja.",
    ],
  },
  vision:
    "Terwujudnya Desa yang Maju, Mandiri, Transparan dan Sejahtera Berbasis Potensi Lokal Serta Gotong Royong.",
  missions: [
    {
      id: "digital",
      title: "Profesionalisme & Layanan Digital",
      summary:
        "Meningkatkan profesionalisme aparatur desa, transparansi anggaran, dan layanan digital yang cepat serta akuntabel bagi seluruh warga.",
    },
    {
      id: "ekonomi",
      title: "BUMDes, UMKM & Pertanian Lokal",
      summary:
        "Membangun potensi lokal melalui BUMDes Abhipraya Sakti, penguatan UMKM warga, peternakan bebek/itik, serta ketahanan pertanian desa.",
    },
    {
      id: "infrastruktur",
      title: "Infrastruktur & Pengelolaan Sampah",
      summary:
        "Membangun jalan desa, saluran irigasi, ruang publik yang nyaman, serta sistem pengelolaan sampah lingkungan yang bersih dan berkelanjutan.",
    },
  ],
  history: {
    splitYear: 1980,
    originVillage: "Desa Nagara Padang",
    summary:
      "Awal mula terbentuknya Desa Kampung Baru adalah pemekaran dari Desa Nagara Padang pada tahun 1980 di Kecamatan Petir, Kabupaten Serang. Sejak berdiri hingga kini, estafet kepemimpinan desa terus menjaga semangat gotong royong dan kemandirian masyarakat.",
    leadersTimeline: [
      {
        order: 1,
        name: "Jamudin",
        tenure: "8 Tahun",
        note: "Kepala Desa pertama pasca pemekaran dari Desa Nagara Padang tahun 1980.",
      },
      {
        order: 2,
        name: "Ahyani",
        tenure: "8 Tahun",
        note: "Melanjutkan penataan wilayah administratif dan kelembagaan masyarakat.",
      },
      {
        order: 3,
        name: "Duloh",
        tenure: "8 Tahun",
        note: "Memperkuat pembangunan prasarana lingkungan serta kebersamaan warga.",
      },
      {
        order: 4,
        name: "Hahri",
        tenure: "4 Tahun",
        note: "Mengawal kesinambungan pemerintahan desa dan pelayanan kemasyarakatan.",
      },
      {
        order: 5,
        name: "Roji",
        tenure: "17 Tahun s/d Sekarang",
        note: "Periode berjalan 2021 - 2029, mendorong digitalisasi layanan dan Desa Kreatif.",
        current: true,
      },
    ] as LeaderHistoryItem[],
  },
} as const;

export const OFFICIALS_SOTK: OfficialItem[] = [
  {
    id: "kades",
    role: "Kepala Desa",
    name: "Roji",
    phone: "",
    tier: "pimpinan",
    period: "2021 - 2029",
    workArea: "Pemerintah Desa Kampung Baru",
    duties:
      "Memimpin penyelenggaraan pemerintahan desa, pembangunan infrastruktur, pembinaan kemasyarakatan, serta pemberdayaan potensi lokal Desa Kampung Baru.",
    status: "Aktif",
    showPhonePublic: false,
  },
  {
    id: "bpd",
    role: "Ketua BPD",
    name: "Suherman",
    phone: "",
    tier: "bpd",
    workArea: "Badan Permusyawaratan Desa",
    duties:
      "Membahas dan menyepakati rancangan peraturan desa, menyalurkan aspirasi warga dari 13 RT / 4 RW, serta mengawasi kinerja pemerintahan desa.",
    status: "Aktif",
    showPhonePublic: false,
  },
  {
    id: "sekdes",
    role: "Sekretaris Desa",
    name: "Rahmatullah",
    phone: "083812595909",
    tier: "sekretariat",
    nipd: "19111992010101",
    workArea: "Sekretariat & Digitalisasi Desa",
    duties:
      "Mengkoordinasikan perangkat desa, tata kelola administrasi pemerintahan, pengelolaan sistem digitalisasi desa, serta arsip resmi Balai Desa.",
    status: "Aktif",
    showPhonePublic: true,
  },
  {
    id: "kaur-keuangan",
    role: "Kaur Keuangan",
    name: "Muhamad Apriansyah",
    phone: "083117699470",
    tier: "kaur",
    nipd: "19111999040201",
    workArea: "Urusan Keuangan & APBDes",
    duties:
      "Melaksanakan fungsi kebendaharaan desa, penatausahaan penerimaan dan belanja APBDes, serta pelaporan realisasi anggaran secara transparan.",
    status: "Aktif",
    showPhonePublic: true,
  },
  {
    id: "kaur-perencanaan",
    role: "Kaur Perencanaan",
    name: "Nurhalimah",
    phone: "",
    tier: "kaur",
    workArea: "Urusan Perencanaan Pembangunan",
    duties:
      "Menyusun rencana kerja pembangunan desa (RKPDes & RPJMDes), inventarisasi data pembangunan, serta evaluasi kegiatan fisik jalan dan irigasi.",
    status: "Aktif",
    showPhonePublic: false,
  },
  {
    id: "kaur-tu",
    role: "Kaur TU & Umum",
    name: "Rahmatullah",
    phone: "083812595909",
    tier: "kaur",
    nipd: "19111992010101",
    workArea: "Tata Usaha, Aset & Umum",
    duties:
      "Menangani ketatausahaan surat-menyurat, inventarisasi aset desa, agenda pelayanan kantor, serta dukungan administrasi umum desa.",
    status: "Aktif",
    showPhonePublic: true,
  },
  {
    id: "kasi-pemerintahan",
    role: "Kasi Pemerintahan",
    name: "Syahril",
    phone: "",
    tier: "kasi",
    workArea: "Seksi Pemerintahan & 13 RT / 4 RW",
    duties:
      "Mengelola administrasi kependudukan, tata praja pemerintahan, koordinasi RT/RW, serta menjaga ketertiban dan batas wilayah desa.",
    status: "Aktif",
    showPhonePublic: false,
  },
  {
    id: "kasi-kesra",
    role: "Kasi Kesejahteraan",
    name: "Madropi",
    phone: "",
    tier: "kasi",
    workArea: "Seksi Kesejahteraan, Infrastruktur & Lingkungan",
    duties:
      "Melaksanakan pembangunan sarana prasarana desa, pemberdayaan ekonomi kreatif, kesehatan masyarakat, serta program pengelolaan sampah.",
    status: "Aktif",
    showPhonePublic: false,
  },
  {
    id: "kasi-pelayanan",
    role: "Kasi Pelayanan",
    name: "Saepudin",
    phone: "",
    tier: "kasi",
    workArea: "Seksi Pelayanan 11 Surat Warga",
    duties:
      "Melayani penerbitan 11 jenis surat keterangan resmi warga, fasilitasi layanan sosial, serta pendampingan administrasi kependudukan.",
    status: "Aktif",
    showPhonePublic: false,
  },
];

export const POTENSI_DATA = {
  mainTitle: "Peternakan Bebek & Itik (Meri)",
  manager: "BUMDes Abhipraya Sakti",
  whatsapp: "081906887649",
  whatsappDisplay: "0819-0688-7649",
  description:
    "BUMDes Abhipraya Sakti mengelola peternakan bebek produktif untuk ditelurkan dan ditetaskan agar menghasilkan anakan bebek (meri) berkualitas, sekaligus melayani kebutuhan beras lokal dan minyak goreng bagi masyarakat.",
  products: [
    {
      id: "anak-bebek-meri",
      name: "Anak Bebek / Meri (DOD)",
      subtitle: "Hasil penetasan langsung BUMDes Abhipraya Sakti",
      description:
        "Bibit anakan bebek (meri) sehat hasil penetasan dari indukan peternakan bebek produktif Desa Kampung Baru, siap untuk pembesaran peternak lokal maupun luar desa.",
      highlights: ["Indukan terawat", "Tetas rutin & lincah", "Siap pesan eceran & partai"],
      image: "/images/bumdes-bebek.jpg",
    },
    {
      id: "beras-lokal",
      name: "Beras Lokal Berkualitas",
      subtitle: "Unit perdagangan pangan desa",
      description:
        "Penyediaan beras lokal pulen dan bersih yang dikelola unit usaha BUMDes Abhipraya Sakti untuk memenuhi kebutuhan harian rumah tangga, warung, dan kegiatan warga.",
      highlights: ["Stok segar terjaga", "Harga terjangkau warga", "Mendukung petani sekitar"],
      image: "/images/bumdes-beras.jpg",
    },
    {
      id: "minyak-goreng",
      name: "Minyak Goreng & Sembako",
      subtitle: "Layanan kebutuhan pokok warga",
      description:
        "Penjualan minyak goreng dan bahan pokok penting melalui unit niaga BUMDes Abhipraya Sakti untuk membantu stabilitas pasokan dan kemudahan belanja warga Desa Kampung Baru.",
      highlights: ["Kemasan rapi & higienis", "Pasokan stabil harian", "Pemesanan mudah via WA"],
      image: "/images/bumdes-beras.jpg",
    },
  ],
} as const;

export const APBDES_2026 = {
  year: 2026,
  pendapatan: 0,
  belanja: 0,
  penerimaanPembiayaan: 0,
  pengeluaranPembiayaan: 0,
  balihoStatus:
    "Angka rinci dan file Baliho APBDes 2026 resolusi HD dapat langsung diinput dan ditayangkan oleh operator melalui Portal Administrator (/admin).",
  pillars: [
    {
      label: "Total Pendapatan Desa",
      note: "Dana Desa (DD), Alokasi Dana Desa (ADD), Bagi Hasil Pajak, dan Pendapatan Asli Desa.",
    },
    {
      label: "Total Belanja Desa",
      note: "Penyelenggaraan pemerintahan, pembangunan jalan & irigasi, pembinaan warga, dan pemberdayaan.",
    },
    {
      label: "Penerimaan Pembiayaan",
      note: "SiLPA tahun sebelumnya dan sumber pembiayaan sah lainnya.",
    },
    {
      label: "Pengeluaran Pembiayaan",
      note: "Penyertaan modal BUMDes Abhipraya Sakti dan pembentukan dana cadangan.",
    },
  ],
} as const;

export const SURAT_TYPES: SuratType[] = [
  {
    id: "sku",
    code: "SKU",
    name: "Surat Keterangan Usaha",
    shortDesc: "Pengantar resmi legalitas usaha mikro, peternakan, pertanian, atau pengajuan KUR bank.",
    category: "Umum",
    requirements: ["Fotokopi KTP Elektronik", "Fotokopi Kartu Keluarga (KK)", "Pengantar RT / RW setempat"],
    extraFields: [
      { key: "namaUsaha", label: "Nama / Jenis Usaha", placeholder: "Contoh: Peternakan Itik / Warung Sembako", required: true },
      { key: "lokasiUsaha", label: "Lokasi Usaha", placeholder: "RT / RW dan nama kampung", required: true },
    ],
  },
  {
    id: "skck",
    code: "SKCK",
    name: "Surat Pengantar SKCK",
    shortDesc: "Rekomendasi resmi desa untuk pembuatan SKCK di Polsek Petir / Polres Serang.",
    category: "Umum",
    requirements: ["Fotokopi KTP Elektronik", "Fotokopi Kartu Keluarga (KK)", "Pas foto 4x6 latar merah (untuk Polsek)"],
    extraFields: [
      { key: "keperluan", label: "Keperluan SKCK", placeholder: "Contoh: Melamar pekerjaan / pendaftaran", required: true },
    ],
  },
  {
    id: "domisili",
    code: "SKD",
    name: "Surat Keterangan Domisili",
    shortDesc: "Keterangan tempat tinggal resmi bagi warga tetap maupun pendatang di Desa Kampung Baru.",
    category: "Kependudukan",
    requirements: ["Fotokopi KTP Elektronik", "Fotokopi Kartu Keluarga (KK)", "Pengantar RT / RW"],
    extraFields: [
      { key: "lamaTinggal", label: "Lama Menetap", placeholder: "Contoh: Sejak 2019 / Warga tetap", required: true },
    ],
  },
  {
    id: "sktm-pendidikan",
    code: "SKTM-P",
    name: "SKTM Pendidikan",
    shortDesc: "Surat keterangan tidak mampu untuk keperluan sekolah, KIP Kuliah, atau pengajuan beasiswa.",
    category: "Kesejahteraan",
    requirements: ["Fotokopi KTP Orang Tua / Pemohon", "Fotokopi Kartu Keluarga (KK)", "Pengantar RT / RW"],
    extraFields: [
      { key: "namaSiswa", label: "Nama Siswa / Mahasiswa", placeholder: "Nama lengkap penerima", required: true },
      { key: "instansi", label: "Nama Sekolah / Kampus", placeholder: "Contoh: SMPN 2 Petir / Universitas", required: true },
    ],
  },
  {
    id: "sktm-bpjs",
    code: "SKTM-K",
    name: "SKTM PBI / BPJS Kesehatan",
    shortDesc: "Pengantar pengajuan bantuan iuran kesehatan PBI-JK atau BPJS Kesehatan warga.",
    category: "Kesejahteraan",
    requirements: ["Fotokopi KTP & KK", "Pengantar RT / RW", "Kartu KIS / BPJS lama (jika ada)"],
    extraFields: [
      { key: "fasilitas", label: "Tujuan Pengajuan", placeholder: "Contoh: Aktivasi PBI / Dinas Sosial Serang", required: true },
    ],
  },
  {
    id: "sktm-rsud",
    code: "SKTM-R",
    name: "SKTM Pengobatan RSUD",
    shortDesc: "Surat pengantar keringanan biaya perawatan di RSUD atau fasilitas kesehatan rujukan.",
    category: "Kesejahteraan",
    requirements: ["Fotokopi KTP Pasien & Penanggung Jawab", "Fotokopi Kartu Keluarga (KK)", "Surat rujukan / rawat inap"],
    extraFields: [
      { key: "namaPasien", label: "Nama Pasien", placeholder: "Nama lengkap pasien", required: true },
      { key: "rumahSakit", label: "Rumah Sakit Tujuan", placeholder: "Contoh: RSUD dr. Dradjat Prawiranegara Serang", required: true },
    ],
  },
  {
    id: "surat-kematian",
    code: "SKM",
    name: "Surat Keterangan Kematian",
    shortDesc: "Keterangan resmi kematian warga untuk pencatatan Disdukcapil, ahli waris, atau santunan.",
    category: "Kependudukan",
    requirements: ["KTP & KK Almarhum/Almarhumah", "KTP Pelapor / Keluarga", "Surat keterangan RS / RT setempat"],
    extraFields: [
      { key: "namaAlmarhum", label: "Nama Almarhum / Almarhumah", placeholder: "Nama lengkap sesuai KTP", required: true },
      { key: "tanggalWafat", label: "Hari & Tanggal Wafat", placeholder: "Contoh: Senin, 14 Desember 2026", required: true },
    ],
  },
  {
    id: "sktm-pengadilan",
    code: "SKTM-PN",
    name: "SKTM Pengadilan",
    shortDesc: "Surat keterangan tidak mampu untuk keperluan layanan hukum prodeo di Pengadilan Negeri / Agama.",
    category: "Kesejahteraan",
    requirements: ["Fotokopi KTP Pemohon", "Fotokopi Kartu Keluarga (KK)", "Pengantar RT / RW"],
    extraFields: [
      { key: "tujuanPengadilan", label: "Pengadilan Tujuan", placeholder: "Contoh: Pengadilan Agama Serang / PN Serang", required: true },
      { key: "keperluanHukum", label: "Keperluan Singkat", placeholder: "Contoh: Permohonan pembebasan biaya perkara", required: true },
    ],
  },
  {
    id: "surat-pemakaman",
    code: "SKP",
    name: "Surat Pemakaman / Penguburan",
    shortDesc: "Surat keterangan penguburan/pemakaman warga di TPU wilayah Desa Kampung Baru.",
    category: "Kependudukan",
    requirements: ["KTP / KK Almarhum", "KTP Pelapor / Keluarga", "Pengantar RT / RW"],
    extraFields: [
      { key: "namaAlmarhum", label: "Nama Almarhum / Almarhumah", placeholder: "Nama lengkap almarhum", required: true },
      { key: "lokasiMakam", label: "Lokasi TPU / Pemakaman", placeholder: "Nama TPU / kampung lokasi pemakaman", required: true },
    ],
  },
  {
    id: "penghasilan-ortu",
    code: "SKPO",
    name: "Surat Penghasilan Orang Tua",
    shortDesc: "Keterangan besaran penghasilan orang tua / wali untuk syarat pendidikan, KIP, atau beasiswa.",
    category: "Kesejahteraan",
    requirements: ["Fotokopi KTP Orang Tua", "Fotokopi Kartu Keluarga (KK)", "Pengantar RT / RW"],
    extraFields: [
      { key: "pekerjaanOrtu", label: "Pekerjaan Orang Tua", placeholder: "Contoh: Petani / Buruh Harian / Pedagang", required: true },
      { key: "perkiraanPenghasilan", label: "Perkiraan Penghasilan / Bulan", placeholder: "Contoh: Rp 1.500.000", required: true },
    ],
  },
  {
    id: "beda-nama-nik",
    code: "SKBN",
    name: "Surat Beda Nama dan NIK",
    shortDesc: "Pernyataan resmi perbedaan penulisan nama, tanggal lahir, atau NIK antar dokumen kependudukan.",
    category: "Kependudukan",
    requirements: ["KTP & KK Asli", "Dua dokumen yang berbeda (Ijazah / Akta / Buku Nikah / Bank)"],
    extraFields: [
      { key: "dataDokumen1", label: "Tertulis di Dokumen 1 (KTP/KK)", placeholder: "Nama / NIK pada KTP", required: true },
      { key: "dataDokumen2", label: "Tertulis di Dokumen 2", placeholder: "Nama / NIK pada ijazah atau dokumen lain", required: true },
    ],
  },
];

export const INITIAL_NEWS: NewsArticle[] = [
  {
    slug: "peluncuran-portal-digitalisasi-desa-kampung-baru-11-layanan-surat",
    title: "Desa Kampung Baru Hadirkan Portal Digitalisasi Desa dengan 11 Layanan Surat Online",
    category: "Pengumuman",
    date: "23 Desember 2026",
    readTime: "3 menit baca",
    author: "Sekretariat Desa Kampung Baru",
    image: "/images/balai-kpbaru.jpg",
    featured: true,
    status: "published",
    excerpt:
      "Warga di 13 RT dan 4 RW kini dapat mengajukan 11 jenis surat resmi dari ponsel serta memantau informasi desa secara terbuka.",
    content: [
      "Pemerintah Desa Kampung Baru, Kecamatan Petir, Kabupaten Serang resmi meluncurkan portal digitalisasi desa sebagai langkah nyata menuju tata kelola pemerintahan yang modern, transparan, dan mudah diakses oleh seluruh masyarakat.",
      "Melalui menu Layanan Surat Mandiri, masyarakat dapat mengajukan 11 jenis surat resmi secara online termasuk SKU, Pengantar SKCK, Domisili, SKTM Pendidikan, SKTM BPJS, SKTM RSUD, SKTM Pengadilan, Surat Kematian, Surat Pemakaman, Keterangan Penghasilan Orang Tua, serta Beda Nama dan NIK.",
      "Kepala Desa Kampung Baru, Roji, menyampaikan terima kasih kepada seluruh warga yang memanfaatkan layanan digitalisasi ini. Petugas di Kantor Balai Desa Jl. Cibeo - Seuat KM. 2 siap memproses permohonan pada hari kerja Senin hingga Jumat.",
    ],
  },
  {
    slug: "bumdes-abhipraya-sakti-kembangkan-peternakan-bebek-meri-dan-pangan-warga",
    title: "BUMDes Abhipraya Sakti Kembangkan Peternakan Bebek Penetasan Meri serta Unit Beras & Sembako",
    category: "Ekonomi Desa",
    date: "19 Desember 2026",
    readTime: "3 menit baca",
    author: "Pengurus BUMDes Abhipraya Sakti",
    image: "/images/bumdes-bebek.jpg",
    status: "published",
    excerpt:
      "Unit usaha desa fokus pada penetasan anak bebek (meri) berkualitas sekaligus menyediakan beras lokal dan minyak goreng bagi warga.",
    content: [
      "Sebagai motor ekonomi Desa Kreatif yang mandiri dan sejahtera, BUMDes Abhipraya Sakti Desa Kampung Baru terus menggerakkan potensi lokal melalui sektor peternakan bebek/itik dan perdagangan pangan.",
      "Pada unit peternakan, bebek indukan dikelola untuk menghasilkan telur tetas sehingga melahirkan anakan bebek (meri) berkualitas yang siap dipasarkan kepada peternak lokal maupun pembeli dari sekitar Kecamatan Petir.",
      "Selain unit peternakan, BUMDes Abhipraya Sakti juga melayani penjualan beras lokal dan minyak goreng dengan pemesanan langsung melalui WhatsApp resmi 0819-0688-7649.",
    ],
  },
  {
    slug: "musrenbangdes-desa-kampung-baru-susun-prioritas-pembangunan-partisipatif",
    title: "Musrenbangdes Desa Kampung Baru Rumuskan Prioritas Jalan, Irigasi, dan Pemberdayaan",
    category: "Pemerintahan",
    date: "14 Desember 2026",
    readTime: "3 menit baca",
    author: "Kaur Perencanaan Desa Kampung Baru",
    image: "/images/musyawarah-kpbaru.jpg",
    status: "published",
    excerpt:
      "Pemerintah desa bersama BPD, tokoh masyarakat, dan perwakilan 13 RT / 4 RW menyepakati arah pembangunan tahunan yang transparan.",
    content: [
      "Pemerintah Desa Kampung Baru bersama Badan Permusyawaratan Desa (BPD) yang dipimpin Ketua BPD Suherman, pendamping desa, dan unsur tokoh masyarakat menyelenggarakan Musyawarah Perencanaan Pembangunan Desa (Musrenbangdes).",
      "Forum musyawarah terbuka tersebut menyerap usulan prioritas dari seluruh wilayah RT dan RW, meliputi peningkatan jalan lingkungan, perbaikan saluran irigasi pertanian, ruang publik warga, serta penguatan unit usaha lokal.",
      "Hasil kesepakatan Musrenbangdes menjadi pijakan resmi penyusunan RKPDes dan APBDes agar setiap rupiah anggaran desa memberi manfaat langsung bagi 3.112 jiwa penduduk Desa Kampung Baru.",
    ],
  },
  {
    slug: "pembangunan-jalan-irigasi-ruang-publik-dan-pengelolaan-sampah-desa-kampung-baru",
    title: "Wujudkan Lingkungan Bersih, Desa Kampung Baru Dorong Penataan Jalan, Irigasi & Kelola Sampah",
    category: "Pembangunan",
    date: "08 Desember 2026",
    readTime: "2 menit baca",
    author: "Kasi Kesejahteraan Desa Kampung Baru",
    image: "/images/infrastruktur-kpbaru.jpg",
    status: "published",
    excerpt:
      "Sejalan dengan misi ketiga desa, perbaikan prasarana jalan dan irigasi dibarengi gerakan pengelolaan sampah lingkungan berbasis gotong royong.",
    content: [
      "Pembangunan fisik di Desa Kampung Baru diarahkan tidak hanya pada kelancaran akses transportasi warga di sepanjang koridor Cibeo hingga Seuat, tetapi juga pada keberlanjutan saluran irigasi dan kebersihan lingkungan.",
      "Pemerintah desa mengajak seluruh ketua RT, ketua RW, pemuda, dan ibu-ibu di 13 RT dan 4 RW untuk bersama-sama menjaga kebersihan saluran air, ruang publik, serta memilah sampah rumah tangga secara teratur.",
      "Sinergi infrastruktur yang rapi dan lingkungan yang bersih diharapkan menciptakan suasana Desa Kampung Baru yang semakin nyaman, sehat, dan produktif.",
    ],
  },
  {
    slug: "layanan-pangan-beras-lokal-dan-minyak-goreng-bumdes-abhipraya-sakti",
    title: "Kemudahan Belanja Beras Lokal & Minyak Goreng Warga Melalui Unit Niaga BUMDes",
    category: "Ekonomi Desa",
    date: "02 Desember 2026",
    readTime: "2 menit baca",
    author: "BUMDes Abhipraya Sakti",
    image: "/images/bumdes-beras.jpg",
    status: "published",
    excerpt:
      "Warga Desa Kampung Baru kini dapat memesan beras lokal dan minyak goreng langsung melalui layanan WhatsApp BUMDes Abhipraya Sakti.",
    content: [
      "Guna membantu kelancaran pemenuhan kebutuhan pokok rumah tangga, unit perdagangan BUMDes Abhipraya Sakti menyediakan beras lokal dan minyak goreng dengan kualitas terjaga dan harga bersahabat.",
      "Kehadiran unit niaga pangan ini sekaligus memperkuat perputaran ekonomi di dalam desa sehingga hasil usaha kembali mendukung program kemandirian Desa Kampung Baru.",
      "Untuk informasi ketersediaan stok harian maupun pemesanan jumlah besar, warga dapat menghubungi kontak resmi BUMDes Abhipraya Sakti di 0819-0688-7649.",
    ],
  },
  {
    slug: "jejak-sejarah-desa-kampung-baru-pemekaran-1980-hingga-era-desa-kreatif",
    title: "Jejak Sejarah Desa Kampung Baru: Pemekaran 1980 dari Nagara Padang Menuju Desa Kreatif",
    category: "Pemerintahan",
    date: "25 November 2026",
    readTime: "3 menit baca",
    author: "Sekretariat Desa Kampung Baru",
    image: "/images/hero-kpbaru.jpg",
    status: "published",
    excerpt:
      "Mengenang perjalanan 46 tahun Desa Kampung Baru sejak pemekaran tahun 1980 melintasi lima periode estafet kepemimpinan desa.",
    content: [
      "Desa Kampung Baru terbentuk pada tahun 1980 sebagai hasil pemekaran wilayah dari Desa Nagara Padang di Kecamatan Petir, Kabupaten Serang, Provinsi Banten.",
      "Sejak awal berdirinya, desa ini dipimpin secara berkesinambungan oleh Kepala Desa pertama Bapak Jamudin (8 tahun), dilanjutkan Bapak Ahyani (8 tahun), Bapak Duloh (8 tahun), Bapak Hahri (4 tahun), hingga kepemimpinan Bapak Roji yang telah mengabdi selama 17 tahun sampai periode berjalan 2021 - 2029.",
      "Dengan luas wilayah 200,27 Ha dan jumlah penduduk 3.112 jiwa dalam 935 Kepala Keluarga, Desa Kampung Baru terus melangkah maju membawa semangat Mandiri dan Sejahtera sebagai Desa Kreatif.",
    ],
  },
];
