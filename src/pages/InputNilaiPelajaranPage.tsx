import React, { useRef, useState } from 'react';
import { Download, SlidersHorizontal, Upload, X } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useErapor } from '../context/EraporContext';
import { PredikatRule } from '../types/erapor';
import {
  getKelasInfo,
  getNilaiBucket,
  getSiswaByKelas,
  getTpForMapel,
  hitungNilaiMapelSiswa,
  isSiswaMatchMapel,
} from '../utils/calculations';

export const InputNilaiPelajaranPage: React.FC = () => {
  const { data, updateData, toast } = useErapor();
  const [selectedMapelId, setSelectedMapelId] = useState(data.mapel[0]?.id || '');
  const [showPredikatModal, setShowPredikatModal] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const kelasKey = data.kelasAktif;
  const semester = data.sekolah.semester;
  const kelasInfo = getKelasInfo(kelasKey);
  const mapel = data.mapel.find((m) => m.id === selectedMapelId);
  const tps = selectedMapelId ? getTpForMapel(data, kelasKey, semester, selectedMapelId) : [];
  const bucket = selectedMapelId ? getNilaiBucket(data, kelasKey, semester, selectedMapelId) : null;
  const siswaList = getSiswaByKelas(data, kelasKey).filter((s) => (mapel ? isSiswaMatchMapel(s, mapel) : true));

  const updateBucket = (updater: (b: NonNullable<typeof bucket>) => NonNullable<typeof bucket>) => {
    if (!selectedMapelId || !bucket) return;
    const next = updater(bucket);
    updateData((prev) => ({
      ...prev,
      nilaiMapel: {
        ...prev.nilaiMapel,
        [kelasKey]: {
          ...(prev.nilaiMapel[kelasKey] || {}),
          [semester]: {
            ...(prev.nilaiMapel[kelasKey]?.[semester] || {}),
            [selectedMapelId]: next,
          },
        },
      },
    }));
  };

  const parseScore = (raw: string): number | null => {
    if (raw.trim() === '') return null;
    const n = Number(raw);
    if (Number.isNaN(n)) return null;
    return Math.max(0, Math.min(100, n));
  };

  const setTpScore = (siswaId: string, tpId: string, raw: string) => {
    const val = parseScore(raw);
    updateBucket((b) => {
      const prevSiswa = b.scores[siswaId] || { tp: {}, pas: null };
      return {
        ...b,
        scores: {
          ...b.scores,
          [siswaId]: {
            ...prevSiswa,
            tp: { ...prevSiswa.tp, [tpId]: val },
          },
        },
      };
    });
  };

  const setPasScore = (siswaId: string, raw: string) => {
    const val = parseScore(raw);
    updateBucket((b) => {
      const prevSiswa = b.scores[siswaId] || { tp: {}, pas: null };
      return {
        ...b,
        scores: {
          ...b.scores,
          [siswaId]: { ...prevSiswa, pas: val },
        },
      };
    });
  };

  const handleExportExcel = () => {
    if (!mapel || !bucket) return;
    const rows = siswaList.map((s) => {
      const sc = bucket.scores[s.id];
      const obj: Record<string, string | number> = {
        ID_Siswa: s.id,
        NIS: s.nis,
        Nama: s.nama,
      };
      tps.forEach((tp, idx) => {
        const v = sc?.tp?.[tp.id];
        obj[`TP${idx + 1}`] = v ?? '';
      });
      obj['PAS'] = sc?.pas ?? '';
      return obj;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Nilai');
    XLSX.writeFile(wb, `Nilai_${mapel.singkatan}_${kelasInfo.label.replace(/\s+/g, '_')}_Sem${semester}.xlsx`);
    toast('Template / data Excel Nilai berhasil diunduh.', 'success');
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !bucket) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const wb = XLSX.read(reader.result, { type: 'array' });
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]]);
        let count = 0;
        updateBucket((b) => {
          const nextScores = { ...b.scores };
          for (const row of rows) {
            const idCol = String(row['ID_Siswa'] || '').trim();
            const nisCol = String(row['NIS'] || '').trim();
            const matched =
              siswaList.find((s) => idCol && s.id === idCol) ||
              siswaList.find((s) => nisCol && s.nis === nisCol);
            if (!matched) continue;
            const prevEntry = nextScores[matched.id] || { tp: {}, pas: null };
            const tpMap = { ...prevEntry.tp };
            tps.forEach((tp, idx) => {
              const raw = row[`TP${idx + 1}`];
              if (raw !== undefined && String(raw).trim() !== '') {
                tpMap[tp.id] = parseScore(String(raw));
              }
            });
            const pasRaw = row['PAS'];
            const pasVal =
              pasRaw !== undefined && String(pasRaw).trim() !== ''
                ? parseScore(String(pasRaw))
                : prevEntry.pas;
            nextScores[matched.id] = { tp: tpMap, pas: pasVal };
            count++;
          }
          return { ...b, scores: nextScores };
        });
        toast(`Nilai untuk ${count} siswa berhasil diimpor.`, 'success');
      } catch {
        toast('Gagal mengimpor file Excel.', 'error');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Input Nilai Pelajaran — {kelasInfo.label} (Sem {semester})
          </h1>
          <p className="text-xs text-zinc-500">
            Mendukung nilai 0, nilai desimal, bobot fleksibel (termasuk 0), dan predikat kustom per mapel.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowPredikatModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-zinc-100 border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Atur Predikat
          </button>
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-zinc-100 border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Ekspor / Template Excel
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" /> Impor Excel
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleImportExcel} className="hidden" />
        </div>
      </div>

      {/* Controls */}
      <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-4">
        <select
          value={selectedMapelId}
          onChange={(e) => setSelectedMapelId(e.target.value)}
          className="rounded-full bg-[#F5F5F2] border border-zinc-200 px-4 py-2 text-xs font-bold text-zinc-800 outline-none focus:border-[#447BFF]"
        >
          {data.mapel.map((m) => (
            <option key={m.id} value={m.id}>{m.nama}</option>
          ))}
        </select>

        {bucket && (
          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-2 font-semibold text-zinc-600">
              Bobot Rata TP:
              <input
                type="number"
                min={0}
                step="0.5"
                value={bucket.bobot.rr}
                onChange={(e) =>
                  updateBucket((b) => ({
                    ...b,
                    bobot: { ...b.bobot, rr: e.target.value === '' ? 0 : Number(e.target.value) },
                  }))
                }
                className="w-16 rounded-xl bg-[#F5F5F2] border border-zinc-200 px-2.5 py-1.5 text-center font-bold"
              />
            </label>
            <label className="flex items-center gap-2 font-semibold text-zinc-600">
              Bobot PAS/SAS:
              <input
                type="number"
                min={0}
                step="0.5"
                value={bucket.bobot.pas}
                onChange={(e) =>
                  updateBucket((b) => ({
                    ...b,
                    bobot: { ...b.bobot, pas: e.target.value === '' ? 0 : Number(e.target.value) },
                  }))
                }
                className="w-16 rounded-xl bg-[#F5F5F2] border border-zinc-200 px-2.5 py-1.5 text-center font-bold"
              />
            </label>
          </div>
        )}
      </div>

      {/* Matrix Table */}
      <div className="bento-card p-4 sm:p-5">
        <div className="overflow-x-auto rounded-xl border border-zinc-200/70">
        <table className="w-full text-left border-separate border-spacing-0 text-xs whitespace-nowrap">
          <thead>
            <tr className="bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white text-[11px] uppercase">
              <th className="py-3 px-2 w-[44px] min-w-[44px] max-w-[44px] text-center border-r border-white/20 sticky left-0 z-20 bg-[#3B82F6]">
                No
              </th>
              <th className="py-3 px-3 min-w-[180px] border-r border-white/20 sticky left-[44px] z-20 bg-[#3B82F6] shadow-[2px_0_10px_-4px_rgba(37,99,235,0.45)]">
                Nama Peserta Didik
              </th>
              {tps.map((tp, idx) => (
                <th key={tp.id} className="py-3 px-2 text-center w-20 border-r border-white/20" title={tp.deskripsi}>
                  TP {idx + 1}
                </th>
              ))}
              <th className="py-3 px-2 text-center w-20 border-r border-white/20">PAS</th>
              <th className="py-3 px-2 text-center w-20 text-[#E0F2FE] font-extrabold border-r border-white/20">Akhir</th>
              <th className="py-3 px-2 text-center w-16">Pred.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {siswaList.length === 0 ? (
              <tr>
                <td colSpan={tps.length + 5} className="py-12 text-center text-zinc-400">
                  Belum ada siswa yang sesuai untuk mata pelajaran ini di {kelasInfo.label}.
                </td>
              </tr>
            ) : (
              siswaList.map((s, i) => {
                const sc = bucket?.scores?.[s.id];
                const calc = hitungNilaiMapelSiswa(data, kelasKey, semester, selectedMapelId, s.id);
                return (
                  <tr key={s.id} className="group hover:bg-[#F4F6FD] transition-colors">
                    <td className="py-2.5 px-2 w-[44px] min-w-[44px] max-w-[44px] text-center text-zinc-400 border-b border-r border-zinc-100 sticky left-0 z-10 bg-white group-hover:bg-[#F4F6FD]">
                      {i + 1}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-zinc-900 border-b border-r border-zinc-200 sticky left-[44px] z-10 bg-white group-hover:bg-[#F4F6FD] shadow-[2px_0_8px_-4px_rgba(0,0,0,0.14)]">
                      {s.nama}
                    </td>
                    {tps.map((tp) => {
                      const val = sc?.tp?.[tp.id];
                      return (
                        <td key={tp.id} className="py-2 px-1.5 text-center">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step="0.5"
                            value={val ?? ''}
                            onChange={(e) => setTpScore(s.id, tp.id, e.target.value)}
                            className="w-16 rounded-lg bg-[#F8F8F6] border border-zinc-200 px-2 py-1.5 text-center font-semibold outline-none focus:bg-white focus:border-[#447BFF]"
                          />
                        </td>
                      );
                    })}
                    <td className="py-2 px-1.5 text-center">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="0.5"
                        value={sc?.pas ?? ''}
                        onChange={(e) => setPasScore(s.id, e.target.value)}
                        className="w-16 rounded-lg bg-amber-50/70 border border-amber-200 px-2 py-1.5 text-center font-semibold outline-none focus:bg-white focus:border-amber-500"
                      />
                    </td>
                    <td className="py-2 px-2 text-center font-extrabold text-[#3B63F6] text-sm">
                      {calc.nilaiAkhir ?? '-'}
                    </td>
                    <td className="py-2 px-2 text-center">
                      {calc.predikat ? (
                        <span className="inline-block rounded-full bg-emerald-100 text-[#141418] font-bold px-2.5 py-0.5 text-[11px]">
                          {calc.predikat.huruf}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Custom Predikat Modal */}
      {showPredikatModal && bucket && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-zinc-900">Pengaturan Predikat &amp; Frasa Deskripsi</h2>
              <button onClick={() => setShowPredikatModal(false)} className="p-1.5 rounded-full hover:bg-zinc-100 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {bucket.predikat.map((rule: PredikatRule, idx: number) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    className="col-span-2 rounded-xl bg-[#F5F5F2] border border-zinc-200 px-2 py-2 text-center text-xs font-bold"
                    value={rule.huruf}
                    onChange={(e) => {
                      const next = [...bucket.predikat];
                      next[idx] = { ...rule, huruf: e.target.value };
                      updateBucket((b) => ({ ...b, predikat: next }));
                    }}
                  />
                  <input
                    type="number"
                    className="col-span-2 rounded-xl bg-[#F5F5F2] border border-zinc-200 px-2 py-2 text-center text-xs font-bold"
                    value={rule.min}
                    onChange={(e) => {
                      const next = [...bucket.predikat];
                      next[idx] = { ...rule, min: Number(e.target.value) };
                      updateBucket((b) => ({ ...b, predikat: next }));
                    }}
                  />
                  <input
                    className="col-span-8 rounded-xl bg-[#F5F5F2] border border-zinc-200 px-3 py-2 text-xs"
                    value={rule.deskripsi}
                    onChange={(e) => {
                      const next = [...bucket.predikat];
                      next[idx] = { ...rule, deskripsi: e.target.value };
                      updateBucket((b) => ({ ...b, predikat: next }));
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setShowPredikatModal(false);
                  toast('Predikat diperbarui dan langsung sinkron ke Rapor PDF & Word.', 'success');
                }}
                className="rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white font-semibold px-6 py-2 text-xs cursor-pointer"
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
