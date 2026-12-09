export type KelasKey = 'kelas-1' | 'kelas-2' | 'kelas-3' | 'kelas-4' | 'kelas-5' | 'kelas-6';
export type SemesterKey = '1' | '2';

export interface AuthAccount {
  username: string;
  passwordHash: string;
  salt: string;
  recoveryQuestion: string;
  recoveryAnswerHash: string;
  recoverySalt: string;
  updatedAt: string;
}

export interface DataSekolah {
  namaSekolah: string;
  npsn: string;
  jenjang: string;
  status: string;
  akreditasi: string;
  alamat: string;
  kelurahan: string;
  kecamatan: string;
  kabupatenKota: string;
  provinsi: string;
  kodePos: string;
  telepon: string;
  email: string;
  website: string;
  kepalaSekolah: string;
  nipKepalaSekolah: string;
  namaWaliKelas: Record<KelasKey, string>;
  nipWaliKelas: Record<KelasKey, string>;
  namaRombel: Record<KelasKey, string>;
  tempatRapor: string;
  tanggalRapor: string;
  tahunAjaran: string;
  kurikulum: string;
  kurikulumList?: string[];
  semester: SemesterKey;
  logoBase64: string;
}

export interface Siswa {
  id: string;
  kelasKey: KelasKey;
  nama: string;
  nis: string;
  nisn: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: 'L' | 'P' | '';
  agama: string;
  pendidikanSebelumnya: string;
  alamatSiswa: string;
  namaAyah: string;
  namaIbu: string;
  pekerjaanAyah: string;
  pekerjaanIbu: string;
  alamatOrtuJalan: string;
  alamatOrtuKelurahan: string;
  alamatOrtuKecamatan: string;
  alamatOrtuKabKota: string;
  alamatOrtuProvinsi: string;
  teleponOrtu: string;
  namaWali: string;
  pekerjaanWali: string;
  alamatWali: string;
  teleponWali: string;
  tanggalDiterima: string;
  kelasDiterima: string;
}

export interface Mapel {
  id: string;
  nama: string;
  singkatan: string;
  agama?: string; // '' | 'Islam' | 'Kristen' | 'Katholik' | 'Hindu' | 'Budha' | 'Konghucu'
  kelasList?: KelasKey[]; // optional filter, empty = all classes
}

export interface Ekstrakurikuler {
  id: string;
  nama: string;
}

export interface Kokurikuler {
  id: string;
  nama: string;
  dimensiIds: string[];
}

export interface TujuanPembelajaran {
  id: string;
  deskripsi: string;
}

export interface DimensiMaster {
  id: string;
  key: string;
  nama: string;
  deskripsi: string;
}

export interface PredikatRule {
  huruf: string;
  min: number;
  deskripsi: string;
}

export interface NilaiSiswaMapel {
  tp: Record<string, number | null>;
  pas: number | null;
}

export interface NilaiMapelBucket {
  bobot: { rr: number; pas: number };
  predikat: PredikatRule[];
  scores: Record<string, NilaiSiswaMapel>;
}

export interface NilaiEkstraEntry {
  predikat: string; // '' | 'SB' | 'B' | 'C' | 'K'
  keterangan: string;
}

export interface KokuPredikatConfig {
  SB: string;
  B: string;
  C: string;
  K: string;
}

export interface NilaiKokuBucket {
  predikatLabel: KokuPredikatConfig;
  scores: Record<string, Record<string, string>>; // [siswaId][dimensiId] = 'SB'|'B'|'C'|'K'|''
}

export interface AbsensiEntry {
  sakit: number;
  izin: number;
  alpha: number;
}

export interface PrestasiEntry {
  id: string;
  siswaId: string;
  jenis: string;
  keterangan: string;
}

export interface MutasiEntry {
  keluarTanggal: string;
  keluarKelas: string;
  keluarAlasan: string;
  keluarTujuan: string;
  masukTanggal: string;
  masukKelas: string;
  masukAsalSekolah: string;
  masukTahunAjaran: string;
}

export interface PelengkapBucket {
  absensi: Record<string, AbsensiEntry>;
  catatan: Record<string, string>;
  prestasi: PrestasiEntry[];
  statusAkhir: Record<string, 'naik' | 'tidak_naik'>;
  leggerCatatan: Record<string, string>;
  mutasi: Record<string, MutasiEntry>;
}

export interface EraporData {
  version: number;
  kelasAktif: KelasKey;
  sekolah: DataSekolah;
  siswa: Siswa[];
  mapel: Mapel[];
  ekstrakurikuler: Ekstrakurikuler[];
  kokurikuler: Kokurikuler[];
  dimensiMaster: DimensiMaster[];
  // TP per [kelasKey][semester][mapelId]
  tpMapel: Record<string, Record<string, Record<string, TujuanPembelajaran[]>>>;
  // Nilai Mapel per [kelasKey][semester][mapelId]
  nilaiMapel: Record<string, Record<string, Record<string, NilaiMapelBucket>>>;
  // Nilai Ekstra per [kelasKey][semester][siswaId][ekstraId]
  nilaiEkstra: Record<string, Record<string, Record<string, Record<string, NilaiEkstraEntry>>>>;
  // Nilai Koku per [kelasKey][semester][kokuId]
  nilaiKoku: Record<string, Record<string, Record<string, NilaiKokuBucket>>>;
  // Pelengkap per [kelasKey][semester]
  pelengkap: Record<string, Record<string, PelengkapBucket>>;
  // Bank Master TP kustom per [kelasKey][subjectName]
  customMasterTP?: Record<string, Record<string, string[]>>;
}

export type MenuId =
  | 'dashboard'
  | 'data-sekolah'
  | 'data-siswa'
  | 'mapel-ekstra'
  | 'tujuan-pembelajaran'
  | 'nilai-pelajaran'
  | 'nilai-ekstra'
  | 'nilai-koku'
  | 'data-pelengkap'
  | 'legger'
  | 'cetak'
  | 'akun';
