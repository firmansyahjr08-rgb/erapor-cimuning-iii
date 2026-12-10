import React, { useRef } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { useErapor } from '../context/EraporContext';
import { KELAS_LIST } from '../data/defaultData';
import { MenuId } from '../types/erapor';
import { getKelasInfo, getSiswaByKelas } from '../utils/calculations';

interface DashboardProps {
  onNavigate: (menu: MenuId) => void;
}

export const DashboardPage: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { data, setKelasAktif, resetAllData, importBackupJson, toast } = useErapor();
  const fileRef = useRef<HTMLInputElement>(null);

  const kelasInfo = getKelasInfo(data.kelasAktif);
  const siswaKelas = getSiswaByKelas(data, data.kelasAktif);
  const semester = data.sekolah.semester;

  const tpCount = Object.values(data.tpMapel?.[data.kelasAktif]?.[semester] || {}).reduce(
    (acc, arr) => acc + arr.length,
    0
  );

  // Hitung progres kesiapan rapor kelas & semester aktif (5 tahap)
  const waliTerisi = Boolean(data.sekolah.namaWaliKelas[data.kelasAktif]?.trim());
  const nilaiBuckets = Object.values(data.nilaiMapel?.[data.kelasAktif]?.[semester] || {});
  const mapelTernilaiCount = nilaiBuckets.filter((bucket) =>
    Object.values(bucket.scores || {}).some(
      (sc) =>
        sc.pas !== null && sc.pas !== undefined
          ? true
          : Object.values(sc.tp || {}).some((v) => v !== null && v !== undefined)
    )
  ).length;
  const pelBucket = data.pelengkap?.[data.kelasAktif]?.[semester];
  const pelengkapTerisiCount =
    Object.values(pelBucket?.catatan || {}).filter((c) => Boolean(c?.trim())).length +
    Object.values(pelBucket?.absensi || {}).filter((a) => a.sakit > 0 || a.izin > 0 || a.alpha > 0).length +
    (pelBucket?.prestasi?.length || 0);

  const readinessSteps: Array<{
    id: string;
    label: string;
    detail: string;
    done: boolean;
    menu: MenuId;
  }> = [
    {
      id: 'wali',
      label: 'Wali Kelas',
      detail: waliTerisi ? data.sekolah.namaWaliKelas[data.kelasAktif] : 'Belum diisi',
      done: waliTerisi,
      menu: 'data-sekolah',
    },
    {
      id: 'siswa',
      label: 'Data Siswa',
      detail: siswaKelas.length > 0 ? `${siswaKelas.length} siswa` : 'Belum ada siswa',
      done: siswaKelas.length > 0,
      menu: 'data-siswa',
    },
    {
      id: 'tp',
      label: `TP Sem. ${semester}`,
      detail: tpCount > 0 ? `${tpCount} TP aktif` : 'Belum diisi',
      done: tpCount > 0,
      menu: 'tujuan-pembelajaran',
    },
    {
      id: 'nilai',
      label: 'Input Nilai',
      detail: mapelTernilaiCount > 0 ? `${mapelTernilaiCount} mapel terisi` : 'Belum ada nilai',
      done: mapelTernilaiCount > 0,
      menu: 'nilai-pelajaran',
    },
    {
      id: 'pelengkap',
      label: 'Data Pelengkap',
      detail: pelengkapTerisiCount > 0 ? 'Sudah terisi' : 'Catatan/absensi',
      done: pelengkapTerisiCount > 0,
      menu: 'data-pelengkap',
    },
  ];

  const completedSteps = readinessSteps.filter((s) => s.done).length;
  const readinessPercent = Math.round((completedSteps / readinessSteps.length) * 100);

  const handleBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_ERapor_SDN_Cimuning_III_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('File backup JSON berhasil diunduh.', 'success');
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      importBackupJson(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (
      window.confirm(
        'Reset semua data siswa, nilai, TP, dan pelengkap kembali ke awal SDN CIMUNING III? Pastikan Anda sudah mengunduh Backup JSON terlebih dahulu.'
      )
    ) {
      resetAllData();
    }
  };

  return (
    <div className="space-y-6">
      {/* Apple Bento Grid Top Row — Precision Aligned */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Hero Card */}
        <div className="lg:col-span-5 bento-card p-7 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50/90 text-indigo-800 px-3 py-1 text-xs font-bold mb-4">
              <ShieldCheck className="h-3.5 w-3.5" /> NPSN {data.sekolah.npsn} • Akreditasi {data.sekolah.akreditasi}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 leading-tight">
              {data.sekolah.namaSekolah}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-2 leading-relaxed">
              {data.sekolah.alamat}, {data.sekolah.kelurahan}, {data.sekolah.kecamatan},{' '}
              {data.sekolah.kabupatenKota}, {data.sekolah.provinsi}
            </p>
            <div className="mt-5 glass-tile rounded-2xl p-4 text-xs text-zinc-700 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Kepala Sekolah</span>
                <strong className="text-zinc-900 text-right">{data.sekolah.kepalaSekolah}</strong>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/70">
                <span className="text-zinc-500">Wali {kelasInfo.label}</span>
                <strong className="text-zinc-900 text-right">
                  {data.sekolah.namaWaliKelas[data.kelasAktif] || 'Belum diisi (atur di Data Sekolah)'}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/70">
                <span className="text-zinc-500">Tanggal Rapor</span>
                <strong className="text-zinc-900 text-right">
                  {data.sekolah.tempatRapor}, {data.sekolah.tanggalRapor}
                </strong>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 mt-6">
            <button
              onClick={() => onNavigate('data-siswa')}
              className="rounded-full bg-white/85 hover:bg-white border border-white/95 text-[#141418] font-semibold px-5 py-2.5 text-xs shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] transition cursor-pointer"
            >
              Kelola Siswa
            </button>
            <button
              onClick={() => onNavigate('cetak')}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold px-5 py-2.5 text-xs shadow-[0_10px_24px_-8px_rgba(68,123,255,0.52)] transition cursor-pointer"
            >
              Cetak Rapor <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right 7-Column Subgrid: Top Row (Kelas Aktif + Ringkasan) & Bottom Row (Export + Keamanan) aligned 100% flush */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-7 gap-5 items-stretch">
          {/* Top-Left: Pastel Pearl-Lavender Card */}
          <div className="md:col-span-4 bento-amber p-5 text-[#141418] flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600/80">
                  Kelas Aktif • {data.sekolah.kurikulum || 'Kurikulum Merdeka'}
                </div>
                <div className="text-2xl font-extrabold text-[#141418] mt-1">
                  {kelasInfo.label} ({data.sekolah.namaRombel[data.kelasAktif] || kelasInfo.romawi})
                </div>
              </div>
              <div className="h-10 w-10 rounded-2xl bg-white/80 text-[#447BFF] shadow-xs flex items-center justify-center shrink-0">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <div className="text-2xl font-extrabold text-[#141418]">{siswaKelas.length}</div>
                <div className="text-xs text-zinc-600">Peserta Didik Terdaftar</div>
              </div>
              <button
                onClick={() => onNavigate('nilai-pelajaran')}
                className="rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 font-semibold px-4 py-2 text-xs shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] transition cursor-pointer"
              >
                Input Nilai
              </button>
            </div>
          </div>

          {/* Top-Right: Ringkasan Data */}
          <div className="md:col-span-3 bento-card p-5 flex flex-col justify-between">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">Ringkasan Data</div>
            <div className="space-y-3 mt-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600">
                  <BookOpen className="h-4 w-4 text-[#447BFF]" /> Mata Pelajaran
                </span>
                <span className="font-bold text-sm text-zinc-900">{data.mapel.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600">
                  <ClipboardCheck className="h-4 w-4 text-[#8A6BFF]" /> TP Semester {semester}
                </span>
                <span className="font-bold text-sm text-zinc-900">{tpCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600">
                  <FileSpreadsheet className="h-4 w-4 text-[#447BFF]" /> Total Siswa (1–6)
                </span>
                <span className="font-bold text-sm text-zinc-900">{data.siswa.length}</span>
              </div>
            </div>
          </div>

          {/* Bottom-Left: Iridescent Sky-Blue -> Violet Card */}
          <div className="md:col-span-4 bento-emerald p-5 text-white flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-white/90">
                    Semester {semester} • {data.sekolah.tahunAjaran}
                  </div>
                  <div className="text-xl font-bold mt-1">Export PDF &amp; Word Siap</div>
                </div>
                <div className="h-10 w-10 rounded-2xl bg-white/18 backdrop-blur-xs flex items-center justify-center shrink-0">
                  <Printer className="h-5 w-5 text-white" />
                </div>
              </div>
              <p className="text-xs text-white/95 mt-2 leading-relaxed">
                Rapor Nilai, Cover &amp; Data Siswa, Mutasi, Legger Landscape, dan Laporan Kokurikuler
                tersedia dalam format PDF &amp; Word (.docx).
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={() => onNavigate('legger')}
                className="rounded-full bg-white/20 hover:bg-white/30 text-white border border-white/40 font-semibold px-4 py-2 text-xs backdrop-blur-md transition cursor-pointer"
              >
                Buka Legger
              </button>
              <button
                onClick={() => onNavigate('cetak')}
                className="rounded-full bg-white hover:bg-blue-50 text-[#3B63F6] border border-white font-bold px-4 py-2 text-xs shadow-[0_8px_20px_-6px_rgba(20,40,120,0.3)] transition cursor-pointer"
              >
                Cetak Sekarang
              </button>
            </div>
          </div>

          {/* Bottom-Right: Backup & Restore Card */}
          <div className="md:col-span-3 bento-card p-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">Keamanan Data</div>
              <p className="text-xs text-zinc-500 mt-1">
                Cadangkan seluruh data ke file JSON atau pulihkan kapan saja.
              </p>
            </div>
            <div className="space-y-2 mt-4">
              <button
                onClick={handleBackup}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold py-2.5 text-xs shadow-[0_10px_24px_-8px_rgba(68,123,255,0.52)] transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Backup Data (JSON)
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white/85 hover:bg-white border border-white/95 text-[#141418] font-semibold py-2.5 text-xs shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] transition cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" /> Restore Backup
              </button>
              <input ref={fileRef} type="file" accept=".json" onChange={handleRestore} className="hidden" />
              <button
                onClick={handleReset}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-rose-50/85 hover:bg-rose-100/90 border border-rose-200/70 text-rose-700 font-semibold py-2 text-xs transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Data Awal
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pilih Kelas 1–6 Bento Row */}
      <div className="bento-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-zinc-900">Pilih Kelas Aktif (Kelas 1 – 6)</h2>
            <p className="text-xs text-zinc-500">
              Data siswa, tujuan pembelajaran, nilai, dan pelengkap dipisahkan rapi per kelas dan semester.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {KELAS_LIST.map((k) => {
            const active = data.kelasAktif === k.key;
            const count = getSiswaByKelas(data, k.key).length;
            return (
              <button
                key={k.key}
                onClick={() => setKelasAktif(k.key)}
                className={`rounded-2xl p-4 text-left transition-all duration-200 border cursor-pointer ${
                  active
                    ? 'bg-gradient-to-br from-[#4CC3FF] via-[#447BFF] to-[#8A6BFF] text-white border-white/45 shadow-[0_18px_36px_-12px_rgba(68,123,255,0.55),inset_0_1.5px_2px_rgba(255,255,255,0.5)] hover:-translate-y-0.5'
                    : 'glass-tile text-[#141418]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      active ? 'bg-white/22 text-white' : 'bg-[#F3F1EC] text-zinc-600'
                    }`}
                  >
                    {data.sekolah.namaRombel[k.key] || k.romawi}
                  </span>
                </div>
                <div className="text-lg font-extrabold mt-3">{k.label}</div>
                <div className={`text-xs mt-0.5 ${active ? 'text-white/85' : 'text-zinc-500'}`}>
                  {count} siswa
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Progress Bar Horizontal Progres Kesiapan Rapor Kelas Aktif */}
      <div className="bento-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
          <div>
            <h2 className="text-base font-bold text-zinc-900">
              Progres Kesiapan Rapor — {kelasInfo.label} ({data.sekolah.namaRombel[data.kelasAktif] || kelasInfo.romawi})
            </h2>
            <p className="text-xs text-zinc-500">
              Klik tahap di bawah untuk langsung melengkapi data Semester {semester} sebelum cetak rapor.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-lg font-extrabold tracking-tight text-zinc-900">
              {readinessPercent}%
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                readinessPercent === 100
                  ? 'bg-emerald-50/90 text-emerald-700 border border-emerald-200/80'
                  : 'bg-indigo-50/90 text-indigo-700 border border-indigo-200/70'
              }`}
            >
              {readinessPercent === 100 ? 'Siap Cetak Rapor' : `${completedSteps}/5 Tahap Selesai`}
            </span>
          </div>
        </div>

        {/* Liquid Glass Horizontal Progress Bar */}
        <div className="h-3 w-full rounded-full bg-slate-200/65 border border-white/80 overflow-hidden shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)] mb-4">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${
              readinessPercent === 100
                ? 'bg-gradient-to-r from-[#10B981] via-[#06B6D4] to-[#3B82F6] shadow-[0_0_14px_rgba(16,185,129,0.45)]'
                : 'bg-gradient-to-r from-[#38BDF8] via-[#3B82F6] to-[#8B5CF6] shadow-[0_0_14px_rgba(59,130,246,0.45)]'
            }`}
            style={{ width: `${Math.max(readinessPercent, 0)}%` }}
          />
        </div>

        {/* 5 Full-Width Interactive Readiness Step Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {readinessSteps.map((step, idx) => (
            <button
              key={step.id}
              onClick={() => onNavigate(step.menu)}
              className={`group rounded-2xl p-3.5 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-2 ${
                step.done
                  ? 'bg-emerald-50/65 hover:bg-emerald-50/90 border border-emerald-200/75 shadow-[0_8px_20px_-12px_rgba(16,185,129,0.28)]'
                  : 'glass-tile'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                {step.done ? (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                ) : (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/85 border border-zinc-200/80 text-[11px] font-extrabold text-zinc-600">
                    {idx + 1}
                  </span>
                )}
                <ArrowRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-[#3B82F6] group-hover:translate-x-0.5 transition" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-900">{step.label}</div>
                <div className={`text-[11px] truncate mt-0.5 ${step.done ? 'text-emerald-700 font-semibold' : 'text-zinc-500'}`}>
                  {step.detail}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
