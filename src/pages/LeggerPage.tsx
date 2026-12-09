import React, { useState } from 'react';
import { FileDown, FileSpreadsheet, FileText, Trophy } from 'lucide-react';
import { useErapor } from '../context/EraporContext';
import { createEmptyPelengkap } from '../data/defaultData';
import { computeLeggerRows, getKelasInfo } from '../utils/calculations';
import { exportLeggerExcel, exportLeggerPdf, exportLeggerWord } from '../utils/exporters';

export const LeggerPage: React.FC = () => {
  const { data, updateData } = useErapor();
  const [modePeringkat, setModePeringkat] = useState(false);

  const kelasKey = data.kelasAktif;
  const semester = data.sekolah.semester;
  const kelasInfo = getKelasInfo(kelasKey);
  const rombel = data.sekolah.namaRombel[kelasKey] || kelasInfo.romawi;

  const hasAgamaMapel = data.mapel.some((m) => m.agama && m.agama !== 'Semua');
  const nonAgamaMapel = data.mapel.filter((m) => !m.agama || m.agama === 'Semua');
  const akademikColCount = (hasAgamaMapel ? 1 : 0) + nonAgamaMapel.length + 2; // + JML + RR

  const rows = computeLeggerRows(data, kelasKey, semester);
  const displayRows = modePeringkat ? [...rows].sort((a, b) => a.peringkat - b.peringkat) : rows;

  const setKeterangan = (siswaId: string, val: string) => {
    updateData((prev) => {
      const cur = prev.pelengkap?.[kelasKey]?.[semester] || createEmptyPelengkap();
      return {
        ...prev,
        pelengkap: {
          ...prev.pelengkap,
          [kelasKey]: {
            ...(prev.pelengkap[kelasKey] || {}),
            [semester]: {
              ...cur,
              leggerCatatan: { ...cur.leggerCatatan, [siswaId]: val },
            },
          },
        },
      };
    });
  };

  const totalCols =
    2 +
    akademikColCount +
    4 +
    Math.max(data.kokurikuler.length, 0) +
    Math.max(data.ekstrakurikuler.length, 0) +
    2;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Legger Nilai Kelas {rombel} — Semester {semester} T.A {data.sekolah.tahunAjaran}
          </h1>
          <p className="text-xs text-zinc-500">
            Akumulasi seluruh nilai akademik, absensi, kokurikuler, ekstrakurikuler, peringkat (menangani nilai seri), dan keterangan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setModePeringkat((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
              modePeringkat ? 'bg-amber-500 text-white shadow-md' : 'bg-white border border-zinc-200 text-zinc-700'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" /> {modePeringkat ? 'Mode Peringkat Aktif' : 'Urutkan Peringkat'}
          </button>
          <button
            onClick={() => exportLeggerPdf(data, kelasKey, semester, modePeringkat)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <FileDown className="h-3.5 w-3.5" /> PDF Landscape
          </button>
          <button
            onClick={() => exportLeggerWord(data, kelasKey, semester, modePeringkat)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" /> Word (.docx)
          </button>
          <button
            onClick={() => exportLeggerExcel(data, kelasKey, semester, modePeringkat)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-800 px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> Excel (.xlsx)
          </button>
        </div>
      </div>

      <div className="bento-card p-4 sm:p-5">
        <div className="overflow-x-auto rounded-xl border border-zinc-200/70">
        <table className="w-full text-left border-separate border-spacing-0 text-xs whitespace-nowrap">
          <thead>
            {/* Row 1: Grouped Headers matching Bangbin 6.1 */}
            <tr className="bg-[#181A22] text-white text-[11px] uppercase">
              <th rowSpan={2} className="py-2.5 px-2 w-[44px] min-w-[44px] max-w-[44px] text-center border-r border-white/10 sticky left-0 z-20 bg-[#181A22]">
                No
              </th>
              <th rowSpan={2} className="py-2.5 px-3 min-w-[180px] border-r border-white/10 sticky left-[44px] z-20 bg-[#181A22] shadow-[2px_0_8px_-4px_rgba(0,0,0,0.35)]">
                Nama Siswa
              </th>
              <th colSpan={akademikColCount} className="py-2 px-2 text-center border-b border-r border-white/10">
                Nilai Akademik
              </th>
              <th colSpan={4} className="py-2 px-2 text-center border-b border-r border-white/10 bg-[#11131A]/70">
                Absensi
              </th>
              {data.kokurikuler.length > 0 && (
                <th colSpan={data.kokurikuler.length} className="py-2 px-2 text-center border-b border-r border-white/10">
                  Kegiatan Kokurikuler
                </th>
              )}
              {data.ekstrakurikuler.length > 0 && (
                <th colSpan={data.ekstrakurikuler.length} className="py-2 px-2 text-center border-b border-r border-white/10 bg-[#11131A]/70">
                  Kegiatan Ekstrakurikuler
                </th>
              )}
              <th rowSpan={2} className="py-2.5 px-2.5 text-center border-r border-white/10">
                Rank
              </th>
              <th rowSpan={2} className="py-2.5 px-3 rounded-tr-xl min-w-[140px]">
                Keterangan
              </th>
            </tr>

            {/* Row 2: Sub-column Headers */}
            <tr className="bg-[#141418] text-emerald-50 text-[11px]">
              {hasAgamaMapel && (
                <th className="py-2 px-2 text-center border-r border-emerald-700/60" title="Pendidikan Agama (otomatis sesuai agama siswa)">
                  Agama
                </th>
              )}
              {nonAgamaMapel.map((m) => (
                <th key={m.id} className="py-2 px-2 text-center border-r border-emerald-700/60" title={m.nama}>
                  {m.singkatan}
                </th>
              ))}
              <th className="py-2 px-2 text-center bg-emerald-950/60 text-[#7DD3FC] font-bold border-r border-emerald-700/60">
                JML
              </th>
              <th className="py-2 px-2 text-center bg-emerald-950/60 text-[#7DD3FC] font-bold border-r border-emerald-700/60">
                RR
              </th>
              <th className="py-2 px-2 text-center border-r border-emerald-700/60">S</th>
              <th className="py-2 px-2 text-center border-r border-emerald-700/60">I</th>
              <th className="py-2 px-2 text-center border-r border-emerald-700/60">A</th>
              <th className="py-2 px-2 text-center font-bold border-r border-emerald-700/60">JL</th>
              {data.kokurikuler.map((k) => (
                <th key={k.id} className="py-2 px-2.5 text-center border-r border-emerald-700/60 font-medium">
                  {k.nama}
                </th>
              ))}
              {data.ekstrakurikuler.map((e) => (
                <th key={e.id} className="py-2 px-2.5 text-center border-r border-emerald-700/60 font-medium">
                  {e.nama}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-100">
            {displayRows.length === 0 ? (
              <tr>
                <td colSpan={totalCols} className="py-12 text-center text-zinc-400">
                  Belum ada data siswa di Kelas {rombel}. Tambahkan atau impor Excel di menu Data Siswa.
                </td>
              </tr>
            ) : (
              displayRows.map((r, i) => (
                <tr key={r.siswa.id} className="group hover:bg-[#F4F6FD] transition-colors">
                  <td className="py-2.5 px-2 w-[44px] min-w-[44px] max-w-[44px] text-center text-zinc-400 border-b border-r border-zinc-100 sticky left-0 z-10 bg-white group-hover:bg-[#F4F6FD]">
                    {i + 1}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-zinc-900 border-b border-r border-zinc-200 sticky left-[44px] z-10 bg-white group-hover:bg-[#F4F6FD] shadow-[2px_0_8px_-4px_rgba(0,0,0,0.14)]">
                    {r.siswa.nama}
                  </td>
                  {hasAgamaMapel && (
                    <td className="py-2.5 px-2 text-center font-medium border-r border-zinc-100">
                      {r.nilaiAgama ?? '-'}
                    </td>
                  )}
                  {nonAgamaMapel.map((m) => (
                    <td key={m.id} className="py-2.5 px-2 text-center font-medium border-r border-zinc-100">
                      {r.nilaiPerMapel[m.id] ?? '-'}
                    </td>
                  ))}
                  <td className="py-2.5 px-2 text-center font-extrabold text-[#141418] bg-emerald-50/60 border-r border-zinc-100">
                    {r.jumlah}
                  </td>
                  <td className="py-2.5 px-2 text-center font-bold text-[#141418] bg-emerald-50/60 border-r border-zinc-200">
                    {r.rataRata}
                  </td>
                  <td className="py-2.5 px-2 text-center text-zinc-600 border-r border-zinc-100">{r.absensi.sakit}</td>
                  <td className="py-2.5 px-2 text-center text-zinc-600 border-r border-zinc-100">{r.absensi.izin}</td>
                  <td className="py-2.5 px-2 text-center text-zinc-600 border-r border-zinc-100">{r.absensi.alpha}</td>
                  <td className="py-2.5 px-2 text-center font-bold text-zinc-800 border-r border-zinc-200">
                    {r.absensi.total}
                  </td>
                  {data.kokurikuler.map((k) => (
                    <td key={k.id} className="py-2.5 px-2.5 text-center text-zinc-600 border-r border-zinc-100">
                      {r.kokuRingkas[k.id] || '-'}
                    </td>
                  ))}
                  {data.ekstrakurikuler.map((e) => (
                    <td key={e.id} className="py-2.5 px-2.5 text-center text-zinc-600 border-r border-zinc-100">
                      {r.ekstraPerKegiatan[e.id] || '-'}
                    </td>
                  ))}
                  <td className="py-2.5 px-2 text-center border-r border-zinc-100">
                    <span className="inline-block rounded-full bg-amber-100 text-amber-900 font-bold px-2.5 py-0.5 text-[11px]">
                      #{r.peringkat}
                    </span>
                  </td>
                  <td className="py-2 px-2">
                    <input
                      value={r.keterangan}
                      onChange={(e) => setKeterangan(r.siswa.id, e.target.value)}
                      placeholder="Catatan legger..."
                      className="w-full rounded-lg bg-[#F8F8F6] border border-zinc-200 px-2.5 py-1 text-xs"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};
