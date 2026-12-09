import masterTPJson from './masterTP.json';
import {
  DimensiMaster,
  EraporData,
  KelasKey,
  KokuPredikatConfig,
  PelengkapBucket,
  PredikatRule,
} from '../types/erapor';

export const KELAS_LIST: { key: KelasKey; label: string; romawi: string; fase: string; nextRomawi: string }[] = [
  { key: 'kelas-1', label: 'Kelas 1', romawi: 'I', fase: 'A', nextRomawi: 'II' },
  { key: 'kelas-2', label: 'Kelas 2', romawi: 'II', fase: 'A', nextRomawi: 'III' },
  { key: 'kelas-3', label: 'Kelas 3', romawi: 'III', fase: 'B', nextRomawi: 'IV' },
  { key: 'kelas-4', label: 'Kelas 4', romawi: 'IV', fase: 'B', nextRomawi: 'V' },
  { key: 'kelas-5', label: 'Kelas 5', romawi: 'V', fase: 'C', nextRomawi: 'VI' },
  { key: 'kelas-6', label: 'Kelas 6', romawi: 'VI', fase: 'C', nextRomawi: 'LULUS' },
];

export const AGAMA_OPTIONS = ['Islam', 'Kristen', 'Katholik', 'Hindu', 'Budha', 'Konghucu'];

export const DEFAULT_PREDIKAT: PredikatRule[] = [
  { huruf: 'A', min: 90, deskripsi: 'Menunjukkan penguasaan sangat baik dalam' },
  { huruf: 'B', min: 80, deskripsi: 'Menunjukkan penguasaan baik dalam' },
  { huruf: 'C', min: 70, deskripsi: 'Menunjukkan penguasaan cukup baik dalam' },
  { huruf: 'D', min: 0, deskripsi: 'Perlu bimbingan dan pendampingan dalam' },
];

export const DEFAULT_KOKU_PREDIKAT: KokuPredikatConfig = {
  SB: 'Sangat Baik',
  B: 'Baik',
  C: 'Cukup',
  K: 'Kurang',
};

export const INSPIRASI_CATATAN = [
  'Ananda menunjukkan perkembangan belajar yang sangat baik dan aktif dalam setiap kegiatan kelas. Pertahankan semangat belajarnya!',
  'Ananda memiliki potensi yang baik untuk berkembang. Diharapkan dapat lebih rajin membaca, meningkatkan fokus saat pembelajaran, dan lebih aktif mengerjakan tugas.',
  'Ananda bersikap sopan, disiplin, dan mudah bekerja sama dengan teman. Tingkatkan terus rasa percaya diri saat menyampaikan pendapat di kelas.',
  'Ananda sangat antusias mengikuti pembelajaran di kelas. Terus asah ketelitian dalam mengerjakan latihan agar hasil belajar semakin optimal.',
  'Ananda menunjukkan sikap jujur dan tanggung jawab yang baik. Dengan latihan rutin di rumah bersama orang tua, prestasi Ananda akan semakin meningkat.',
  'Kehadiran dan kedisiplinan Ananda sudah sangat baik. Terus pertahankan kebiasaan positif ini di semester berikutnya.',
];

const MASTER_MAPEL_LABELS: Record<string, string> = {
  'mapel-1': 'Pendidikan Agama & Budi Pekerti',
  'mapel-2': 'Pendidikan Pancasila',
  'mapel-3': 'Bahasa Indonesia',
  'mapel-4': 'Matematika',
  'mapel-5': 'Ilmu Pengetahuan Alam dan Sosial (IPAS)',
  'mapel-6': 'Seni dan Budaya',
  'mapel-7': 'PJOK',
  'mapel-8': 'Bahasa Inggris',
  'mapel-9': 'Muatan Lokal / Budaya Daerah',
  'mapel-10': 'Koding dan Kecerdasan Artifisial (KKA)',
};

const RAW_MASTER_TP = (masterTPJson as unknown as {
  TP_DEFAULT_MASTER: Record<string, Record<string, (string | { id?: string; deskripsi: string })[]>>;
}).TP_DEFAULT_MASTER;

export const MASTER_TP_BY_KELAS: Record<string, Record<string, string[]>> = Object.fromEntries(
  Object.entries(RAW_MASTER_TP || {}).map(([kelas, subjects]) => [
    kelas,
    Object.fromEntries(
      Object.entries(subjects || {}).map(([mapelKey, items]) => [
        MASTER_MAPEL_LABELS[mapelKey] || mapelKey,
        (items || [])
          .map((item) => (typeof item === 'string' ? item : item?.deskripsi || ''))
          .filter(Boolean),
      ])
    ),
  ])
);

const RAW_DIMENSI = (masterTPJson as unknown as {
  dimensiKokurikuler: Record<string, string | { nama?: string; tujuan?: string[] }>;
}).dimensiKokurikuler;

function extractDimensiDesc(key: string, fallback: string): string {
  const entry = RAW_DIMENSI?.[key];
  if (!entry) return fallback;
  if (typeof entry === 'string') return entry;
  if (Array.isArray(entry.tujuan) && entry.tujuan.length > 0) {
    return entry.tujuan.slice(0, 3).join('; ');
  }
  return entry.nama || fallback;
}

export const DEFAULT_DIMENSI_MASTER: DimensiMaster[] = [
  { id: 'dim-iman', key: 'iman', nama: 'Keimanan dan Ketakwaan', deskripsi: extractDimensiDesc('iman', 'Beriman, bertakwa kepada Tuhan YME, dan berakhlak mulia') },
  { id: 'dim-warga', key: 'warga', nama: 'Kewargaan', deskripsi: extractDimensiDesc('warga', 'Berkebinekaan global dan cinta tanah air') },
  { id: 'dim-kritis', key: 'kritis', nama: 'Penalaran Kritis', deskripsi: extractDimensiDesc('kritis', 'Mampu bernalar kritis dalam menyelesaikan masalah') },
  { id: 'dim-kreatif', key: 'kreatif', nama: 'Kreativitas', deskripsi: extractDimensiDesc('kreatif', 'Mampu menghasilkan gagasan dan karya orisinal') },
  { id: 'dim-kolaborasi', key: 'kolaborasi', nama: 'Kolaborasi', deskripsi: extractDimensiDesc('kolaborasi', 'Mampu bergotong royong dan bekerja sama dengan baik') },
  { id: 'dim-mandiri', key: 'mandiri', nama: 'Kemandirian', deskripsi: extractDimensiDesc('mandiri', 'Bertanggung jawab atas proses dan hasil belajarnya') },
  { id: 'dim-sehat', key: 'sehat', nama: 'Kesehatan', deskripsi: extractDimensiDesc('sehat', 'Menjaga kesehatan jasmani, rohani, dan lingkungan') },
  { id: 'dim-komunikasi', key: 'komunikasi', nama: 'Komunikasi', deskripsi: extractDimensiDesc('komunikasi', 'Mampu berkomunikasi secara efektif dan santun') },
];

export function createEmptyPelengkap(): PelengkapBucket {
  return {
    absensi: {},
    catatan: {},
    prestasi: [],
    statusAkhir: {},
    leggerCatatan: {},
    mutasi: {},
  };
}

export function createDefaultEraporData(): EraporData {
  return {
    version: 1,
    kelasAktif: 'kelas-1',
    sekolah: {
      namaSekolah: 'SD NEGERI CIMUNING III',
      npsn: '20254028',
      jenjang: 'SD',
      status: 'Negeri',
      akreditasi: 'A',
      alamat: 'Jl. Bawang RT.01/RW.08 Cibitung-Sebrang',
      kelurahan: 'Cimuning',
      kecamatan: 'Mustika Jaya',
      kabupatenKota: 'Kota Bekasi',
      provinsi: 'Jawa Barat',
      kodePos: '17155',
      telepon: '02182623152',
      email: 'sdncimuning3bekasi@yahoo.co.id',
      website: '',
      kepalaSekolah: 'HENDRA RIDWAN, S.Pd. M.M',
      nipKepalaSekolah: '197409272008011004',
      namaWaliKelas: {
        'kelas-1': '',
        'kelas-2': '',
        'kelas-3': '',
        'kelas-4': '',
        'kelas-5': '',
        'kelas-6': '',
      },
      nipWaliKelas: {
        'kelas-1': '',
        'kelas-2': '',
        'kelas-3': '',
        'kelas-4': '',
        'kelas-5': '',
        'kelas-6': '',
      },
      namaRombel: {
        'kelas-1': 'I A',
        'kelas-2': 'II A',
        'kelas-3': 'III A',
        'kelas-4': 'IV A',
        'kelas-5': 'V A',
        'kelas-6': 'VI A',
      },
      tempatRapor: 'Bekasi',
      tanggalRapor: '20 Juni 2027',
      tahunAjaran: '2026/2027',
      kurikulum: 'Kurikulum Merdeka',
      kurikulumList: [
        'Kurikulum Merdeka',
        'Kurikulum SD Merdeka',
        'Kurikulum Nasional',
        'Kurikulum 2013',
      ],
      semester: '1',
      logoBase64: '',
    },
    // Bersih — siap diisi atau diimpor Excel oleh masing-masing wali kelas (Kelas 1–6)
    siswa: [],
    mapel: [
      { id: 'mapel-pai', nama: 'Pendidikan Agama Islam dan Budi Pekerti', singkatan: 'PAI', agama: 'Islam' },
      { id: 'mapel-pk', nama: 'Pendidikan Agama Kristen dan Budi Pekerti', singkatan: 'PK', agama: 'Kristen' },
      { id: 'mapel-pak', nama: 'Pendidikan Agama Katholik dan Budi Pekerti', singkatan: 'PAK', agama: 'Katholik' },
      { id: 'mapel-pah', nama: 'Pendidikan Agama Hindu dan Budi Pekerti', singkatan: 'PAH', agama: 'Hindu' },
      { id: 'mapel-pab', nama: 'Pendidikan Agama Budha dan Budi Pekerti', singkatan: 'PAB', agama: 'Budha' },
      { id: 'mapel-pkong', nama: 'Pendidikan Agama Konghucu dan Budi Pekerti', singkatan: 'PKong', agama: 'Konghucu' },
      { id: 'mapel-pancasila', nama: 'Pendidikan Pancasila', singkatan: 'PP', agama: '' },
      { id: 'mapel-bindo', nama: 'Bahasa Indonesia', singkatan: 'BI', agama: '' },
      { id: 'mapel-mtk', nama: 'Matematika', singkatan: 'MTK', agama: '' },
      { id: 'mapel-ipas', nama: 'Ilmu Pengetahuan Alam dan Sosial', singkatan: 'IPAS', agama: '' },
      { id: 'mapel-seni', nama: 'Seni dan Budaya', singkatan: 'SB', agama: '' },
      { id: 'mapel-pjok', nama: 'Pendidikan Jasmani Olahraga dan Kesehatan', singkatan: 'PJOK', agama: '' },
      { id: 'mapel-bing', nama: 'Bahasa Inggris', singkatan: 'BIng', agama: '' },
      { id: 'mapel-sunda', nama: 'Bahasa Sunda', singkatan: 'B.Sunda', agama: '' },
      { id: 'mapel-kka', nama: 'Koding dan Kecerdasan Artifisial', singkatan: 'KKA', agama: '' },
    ],
    ekstrakurikuler: [
      { id: 'ekstra-pramuka', nama: 'Pramuka' },
      { id: 'ekstra-futsal', nama: 'Futsal' },
      { id: 'ekstra-tari', nama: 'Seni Tari' },
      { id: 'ekstra-marawis', nama: 'Marawis / Hadroh' },
      { id: 'ekstra-drumband', nama: 'Drumband' },
    ],
    kokurikuler: [
      { id: 'koku-1', nama: 'Kreasi Benda Alam di Sekitar', dimensiIds: ['dim-kreatif', 'dim-kolaborasi'] },
      { id: 'koku-2', nama: 'Sampah Yang Bermanfaat', dimensiIds: ['dim-mandiri', 'dim-sehat'] },
    ],
    dimensiMaster: DEFAULT_DIMENSI_MASTER,
    tpMapel: {},
    nilaiMapel: {},
    nilaiEkstra: {},
    nilaiKoku: {},
    pelengkap: {},
  };
}
