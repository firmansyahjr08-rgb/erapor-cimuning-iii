import React, { useState } from 'react';
import { FileDown, FileText, SlidersHorizontal, Wand2, X } from 'lucide-react';
import { useErapor } from '../context/EraporContext';
import { DEFAULT_KOKU_PREDIKAT } from '../data/defaultData';
import { KokuPredikatConfig } from '../types/erapor';
import { getKelasInfo, getSiswaByKelas } from '../utils/calculations';
import { exportKokuPdf, exportKokuWord } from '../utils/exporters';

export const InputNilaiKokuPage: React.FC = () => {
  const { data, updateData, toast } = useErapor();
  const [selectedKokuId, setSelectedKokuId] = useState(data.kokurikuler[0]?.id || '');
  const [bulkKode, setBulkKode] = useState('B');
  const [showPredikatModal, setShowPredikatModal] = useState(false);

  const kelasKey = data.kelasAktif;
  const semester = data.sekolah.semester;
  const kelasInfo = getKelasInfo(kelasKey);
  const siswaList = getSiswaByKelas(data, kelasKey);
  const koku = data.kokurikuler.find((k) => k.id === selectedKokuId);
  const dims = (koku?.dimensiIds || [])
    .map((id) => data.dimensiMaster.find((d) => d.id === id))
    .filter(Boolean);

  const bucket = data.nilaiKoku?.[kelasKey]?.[semester]?.[selectedKokuId] || {
    predikatLabel: DEFAULT_KOKU_PREDIKAT,
    scores: {},
  };

  const setScore = (siswaId: string, dimId: string, kode: string) => {
    if (!selectedKokuId) return;
    updateData((prev) => ({
      ...prev,
      nilaiKoku: {
        ...prev.nilaiKoku,
        [kelasKey]: {
          ...(prev.nilaiKoku[kelasKey] || {}),
          [semester]: {
            ...(prev.nilaiKoku[kelasKey]?.[semester] || {}),
            [selectedKokuId]: {
              predikatLabel: bucket.predikatLabel,
              scores: {
                ...bucket.scores,
                [siswaId]: {
                  ...(bucket.scores[siswaId] || {}),
                  [dimId]: kode,
                },
              },
            },
          },
        },
      },
    }));
  };

  const handleBulk = () => {
    if (!selectedKokuId || dims.length === 0) return;
    const nextScores = { ...bucket.scores };
    siswaList.forEach((s) => {
      const m: Record<string, string> = { ...(nextScores[s.id] || {}) };
      dims.forEach((d) => {
        m[d!.id] = bulkKode;
      });
      nextScores[s.id] = m;
    });
    updateData((prev) => ({
      ...prev,
      nilaiKoku: {
        ...prev.nilaiKoku,
        [kelasKey]: {
          ...(prev.nilaiKoku[kelasKey] || {}),
          [semester]: {
            ...(prev.nilaiKoku[kelasKey]?.[semester] || {}),
            [selectedKokuId]: { predikatLabel: bucket.predikatLabel, scores: nextScores },
          },
        },
      },
    }));
    toast(`Predikat ${bulkKode} diterapkan ke semua siswa & dimensi.`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Input Nilai Kokurikuler (P5) — {kelasInfo.label} (Sem {semester})
          </h1>
          <p className="text-xs text-zinc-500">
            Deskripsi capaian dirangkai otomatis ke Rapor dan dapat diekspor ke PDF maupun Word (.docx).
          </p>
        </div>
        {koku && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowPredikatModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-700 px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> Atur Label Predikat
            </button>
            <button
              onClick={() => exportKokuPdf(data, kelasKey, semester, koku, siswaList)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" /> Export PDF
            </button>
            <button
              onClick={() => exportKokuWord(data, kelasKey, semester, koku, siswaList)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" /> Export Word (.docx)
            </button>
          </div>
        )}
      </div>

      <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-3">
        <select
          value={selectedKokuId}
          onChange={(e) => setSelectedKokuId(e.target.value)}
          className="rounded-full bg-[#F5F5F2] border border-zinc-200 px-4 py-2 text-xs font-bold"
        >
          {data.kokurikuler.map((k) => (
            <option key={k.id} value={k.id}>{k.nama}</option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <select
            value={bulkKode}
            onChange={(e) => setBulkKode(e.target.value)}
            className="rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-1.5 text-xs font-semibold"
          >
            <option value="SB">SB (Sangat Baik)</option>
            <option value="B">B (Baik)</option>
            <option value="C">C (Cukup)</option>
            <option value="K">K (Kurang)</option>
          </select>
          <button
            onClick={handleBulk}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Wand2 className="h-3.5 w-3.5" /> Isi Semua
          </button>
        </div>
      </div>

      <div className="bento-card p-4 sm:p-5">
        {dims.length === 0 ? (
          <div className="py-10 text-center text-xs text-zinc-400">
            Kegiatan ini belum memiliki dimensi. Pilih dimensinya terlebih dahulu di menu <strong>Tujuan Pembelajaran → Dimensi Kokurikuler</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-zinc-200/70">
          <table className="w-full text-left border-separate border-spacing-0 text-xs">
            <thead>
              <tr className="bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white text-[11px] uppercase whitespace-nowrap">
                <th className="py-3 px-2 w-[44px] min-w-[44px] max-w-[44px] text-center border-r border-white/20 sticky left-0 z-20 bg-[#3B82F6]">
                  No
                </th>
                <th className="py-3 px-3 min-w-[180px] border-r border-white/20 sticky left-[44px] z-20 bg-[#3B82F6] shadow-[2px_0_10px_-4px_rgba(37,99,235,0.45)]">
                  Nama Siswa
                </th>
                {dims.map((d) => (
                  <th key={d!.id} className="py-3 px-2 text-center min-w-[110px] border-r border-white/20">{d!.nama}</th>
                ))}
                <th className="py-3 px-3 min-w-[260px]">Preview Deskripsi Rapor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {siswaList.map((s, i) => {
                const sc = bucket.scores[s.id] || {};
                const preview = dims
                  .map((d) => {
                    const kode = sc[d!.id];
                    if (!kode) return '';
                    return `Ananda ${s.nama} menunjukkan capaian ${
                      bucket.predikatLabel[kode as keyof typeof bucket.predikatLabel] || kode
                    } dalam ${d!.nama} pada kegiatan "${koku?.nama}".`;
                  })
                  .filter(Boolean)
                  .join(' ');
                return (
                  <tr key={s.id} className="group hover:bg-[#F4F6FD] transition-colors">
                    <td className="py-2.5 px-2 w-[44px] min-w-[44px] max-w-[44px] text-center text-zinc-400 border-b border-r border-zinc-100 sticky left-0 z-10 bg-white group-hover:bg-[#F4F6FD]">
                      {i + 1}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-zinc-900 border-b border-r border-zinc-200 sticky left-[44px] z-10 bg-white group-hover:bg-[#F4F6FD] shadow-[2px_0_8px_-4px_rgba(0,0,0,0.14)] whitespace-nowrap">
                      {s.nama}
                    </td>
                    {dims.map((d) => (
                      <td key={d!.id} className="py-2 px-1.5 text-center">
                        <select
                          value={sc[d!.id] || ''}
                          onChange={(e) => setScore(s.id, d!.id, e.target.value)}
                          className="rounded-lg bg-[#F8F8F6] border border-zinc-200 px-2 py-1.5 text-xs font-bold"
                        >
                          <option value="">-</option>
                          <option value="SB">SB</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="K">K</option>
                        </select>
                      </td>
                    ))}
                    <td className="py-2.5 px-2.5 text-zinc-600 text-[11px] leading-relaxed">{preview || '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {/* Modal Atur Label Predikat Koku */}
      {showPredikatModal && selectedKokuId && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-zinc-900">Atur Label Predikat Kokurikuler</h2>
              <button onClick={() => setShowPredikatModal(false)} className="p-1.5 rounded-full hover:bg-zinc-100 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {(['SB', 'B', 'C', 'K'] as (keyof KokuPredikatConfig)[]).map((kode) => (
                <div key={kode} className="flex items-center gap-3">
                  <span className="w-12 text-center rounded-xl bg-indigo-50/90 text-indigo-900 font-extrabold py-2 text-xs">
                    {kode}
                  </span>
                  <input
                    value={bucket.predikatLabel[kode]}
                    onChange={(e) => {
                      const nextLabels = { ...bucket.predikatLabel, [kode]: e.target.value };
                      updateData((prev) => ({
                        ...prev,
                        nilaiKoku: {
                          ...prev.nilaiKoku,
                          [kelasKey]: {
                            ...(prev.nilaiKoku[kelasKey] || {}),
                            [semester]: {
                              ...(prev.nilaiKoku[kelasKey]?.[semester] || {}),
                              [selectedKokuId]: { ...bucket, predikatLabel: nextLabels },
                            },
                          },
                        },
                      }));
                    }}
                    className="flex-1 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-2 text-xs"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setShowPredikatModal(false);
                  toast('Label predikat Kokurikuler diperbarui.', 'success');
                }}
                className="rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white px-5 py-2 text-xs font-semibold cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
