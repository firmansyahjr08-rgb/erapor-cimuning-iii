import React, { useRef } from 'react';
import {
  ArrowRight,
  BookOpen,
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
      {/* Apple Bento Grid Top Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left White Hero Card (matching reference) */}
        <div className="lg:col-span-5 bento-card p-7 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 text-emerald-800 px-3 py-1 text-xs font-bold mb-4">
              <ShieldCheck className="h-3.5 w-3.5" /> NPSN {data.sekolah.npsn} • Akreditasi {data.sekolah.akreditasi}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 leading-tight">
              {data.sekolah.namaSekolah}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-2 leading-relaxed">
              {data.sekolah.alamat}, {data.sekolah.kelurahan}, {data.sekolah.kecamatan},{' '}
              {data.sekolah.kabupatenKota}, {data.sekolah.provinsi}
            </p>
            <div className="mt-4 pt-4 border-t border-zinc-100 text-xs text-zinc-600 space-y-1">
              <div>
                <span className="text-zinc-400">Kepala Sekolah:</span>{' '}
                <strong className="text-zinc-800">{data.sekolah.kepalaSekolah}</strong>
              </div>
              <div>
                <span className="text-zinc-400">Wali {kelasInfo.label}:</span>{' '}
                <strong className="text-zinc-800">
                  {data.sekolah.namaWaliKelas[data.kelasAktif] || 'Belum diisi (atur di Data Sekolah)'}
                </strong>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 mt-6">
            <button
              onClick={() => onNavigate('data-siswa')}
              className="rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-800 font-semibold px-4 py-2.5 text-xs transition cursor-pointer"
            >
              Kelola Siswa
            </button>
            <button
              onClick={() => onNavigate('cetak')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold px-4 py-2.5 text-xs shadow-sm transition cursor-pointer"
            >
              Cetak Rapor <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Center Stack: Refined Champagne-Amber Card + Deep Forest Card */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* Refined Warm Champagne Card */}
          <div className="bento-amber p-6 text-zinc-900 flex flex-col justify-between flex-1">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800/80">
                  Kelas Aktif • {data.sekolah.kurikulum || 'Kurikulum Merdeka'}
                </div>
                <div className="text-2xl font-extrabold text-zinc-900 mt-1">
                  {kelasInfo.label} ({data.sekolah.namaRombel[data.kelasAktif] || kelasInfo.romawi})
                </div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-800 flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <div className="text-2xl font-extrabold text-zinc-900">{siswaKelas.length}</div>
                <div className="text-xs text-zinc-600">Peserta Didik Terdaftar</div>
              </div>
              <button
                onClick={() => onNavigate('nilai-pelajaran')}
                className="rounded-xl bg-white text-zinc-900 border border-amber-200/90 font-semibold px-4 py-2 text-xs shadow-2xs hover:bg-amber-50 transition cursor-pointer"
              >
                Input Nilai
              </button>
            </div>
          </div>

          {/* Deep Emerald Card */}
          <div className="bento-emerald p-6 text-white flex flex-col justify-between flex-1">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200/90">
                  Semester {semester} • {data.sekolah.tahunAjaran}
                </div>
                <div className="text-xl font-bold mt-1">Export PDF &amp; Word Siap</div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                <Printer className="h-5 w-5 text-emerald-100" />
              </div>
            </div>
            <p className="text-xs text-emerald-100/80 mt-2 leading-relaxed">
              Rapor Nilai, Cover &amp; Data Siswa, Mutasi, Legger Landscape, dan Laporan Kokurikuler
              tersedia dalam format PDF &amp; Word (.docx).
            </p>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => onNavigate('legger')}
                className="rounded-xl bg-white/12 hover:bg-white/20 text-white font-semibold px-4 py-2 text-xs transition cursor-pointer"
              >
                Buka Legger
              </button>
              <button
                onClick={() => onNavigate('cetak')}
                className="rounded-xl bg-white hover:bg-emerald-50 text-emerald-950 font-semibold px-4 py-2 text-xs transition cursor-pointer"
              >
                Cetak Sekarang
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Stats & Backup */}
        <div className="lg:col-span-3 flex flex-col gap-5">
          <div className="bento-card p-5 space-y-3.5">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">Ringkasan Data</div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600">
                <BookOpen className="h-4 w-4 text-emerald-700" /> Mata Pelajaran
              </span>
              <span className="font-bold text-sm text-zinc-900">{data.mapel.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600">
                <ClipboardCheck className="h-4 w-4 text-amber-600" /> TP Semester {semester}
              </span>
              <span className="font-bold text-sm text-zinc-900">{tpCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600">
                <FileSpreadsheet className="h-4 w-4 text-emerald-700" /> Total Siswa (1–6)
              </span>
              <span className="font-bold text-sm text-zinc-900">{data.siswa.length}</span>
            </div>
          </div>

          {/* Backup & Restore Card */}
          <div className="bento-card p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">Keamanan Data</div>
              <p className="text-xs text-zinc-500 mt-1">
                Cadangkan seluruh data ke file JSON atau pulihkan kapan saja.
              </p>
            </div>
            <div className="space-y-2 mt-4">
              <button
                onClick={handleBackup}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-800 hover:bg-emerald-900 text-white font-semibold py-2.5 text-xs transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Backup Data (JSON)
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-semibold py-2.5 text-xs transition cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" /> Restore Backup
              </button>
              <input ref={fileRef} type="file" accept=".json" onChange={handleRestore} className="hidden" />
              <button
                onClick={handleReset}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold py-2 text-xs transition cursor-pointer"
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
                    ? 'bg-[#0B513E] text-white border-[#0B513E] shadow-md shadow-emerald-950/15'
                    : 'bg-[#F8F9F8] hover:bg-white hover:shadow-xs text-zinc-800 border-zinc-200/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg ${
                      active ? 'bg-white/18 text-white' : 'bg-white text-zinc-600 border border-zinc-200/70'
                    }`}
                  >
                    {data.sekolah.namaRombel[k.key] || k.romawi}
                  </span>
                </div>
                <div className="text-lg font-extrabold mt-3">{k.label}</div>
                <div className={`text-xs mt-0.5 ${active ? 'text-emerald-100' : 'text-zinc-500'}`}>
                  {count} siswa
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
