import React, { useRef, useState } from 'react';
import { Download, Save, Search, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useErapor } from '../context/EraporContext';
import { getKelasInfo, getSiswaByKelas } from '../utils/calculations';

const DEFAULT_EKSTRA_DESC: Record<string, string> = {
  'Sangat Baik': 'Sangat aktif, disiplin, dan menunjukkan prestasi unggul dalam mengikuti kegiatan.',
  Baik: 'Aktif mengikuti kegiatan dengan baik, disiplin, dan bertanggung jawab.',
  Cukup: 'Cukup aktif mengikuti kegiatan dan perlu terus meningkatkan konsistensi.',
  Kurang: 'Perlu bimbingan dan motivasi lebih agar lebih aktif dalam kegiatan.',
};

export const InputNilaiEkstraPage: React.FC = () => {
  const { data, updateData, toast } = useErapor();
  const [search, setSearch] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const kelasKey = data.kelasAktif;
  const semester = data.sekolah.semester;
  const kelasInfo = getKelasInfo(kelasKey);
  const allSiswa = getSiswaByKelas(data, kelasKey);
  const siswaList = allSiswa.filter((s) => s.nama.toLowerCase().includes(search.toLowerCase()));

  const setEntry = (siswaId: string, ekstraId: string, predikat: string, keterangan: string) => {
    updateData((prev) => ({
      ...prev,
      nilaiEkstra: {
        ...prev.nilaiEkstra,
        [kelasKey]: {
          ...(prev.nilaiEkstra[kelasKey] || {}),
          [semester]: {
            ...(prev.nilaiEkstra[kelasKey]?.[semester] || {}),
            [siswaId]: {
              ...(prev.nilaiEkstra[kelasKey]?.[semester]?.[siswaId] || {}),
              [ekstraId]: { predikat, keterangan },
            },
          },
        },
      },
    }));
  };

  const handleBulkColumn = (ekstraId: string, predikat: string) => {
    if (!predikat) return;
    const autoDesc = DEFAULT_EKSTRA_DESC[predikat] || '';
    updateData((prev) => {
      const semMap = { ...(prev.nilaiEkstra[kelasKey]?.[semester] || {}) };
      allSiswa.forEach((s) => {
        const existing = semMap[s.id]?.[ekstraId];
        semMap[s.id] = {
          ...(semMap[s.id] || {}),
          [ekstraId]: {
            predikat: predikat === '__CLEAR__' ? '' : predikat,
            keterangan: predikat === '__CLEAR__' ? '' : existing?.keterangan || autoDesc,
          },
        };
      });
      return {
        ...prev,
        nilaiEkstra: {
          ...prev.nilaiEkstra,
          [kelasKey]: {
            ...(prev.nilaiEkstra[kelasKey] || {}),
            [semester]: semMap,
          },
        },
      };
    });
    toast(
      predikat === '__CLEAR__'
        ? 'Kolom ekstrakurikuler dikosongkan.'
        : `Predikat "${predikat}" diterapkan ke semua siswa.`,
      'success'
    );
  };

  const handleExportExcel = () => {
    const rows = allSiswa.map((s) => {
      const row: Record<string, string> = {
        ID_Siswa: s.id,
        Nama: s.nama,
      };
      data.ekstrakurikuler.forEach((ek) => {
        const entry = data.nilaiEkstra?.[kelasKey]?.[semester]?.[s.id]?.[ek.id];
        row[`${ek.nama}_Predikat`] = entry?.predikat || '';
        row[`${ek.nama}_Deskripsi`] = entry?.keterangan || '';
      });
      return row;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Ekstrakurikuler');
    XLSX.writeFile(wb, `Format_Ekstra_${kelasInfo.label.replace(/\s+/g, '_')}_Sem${semester}.xlsx`);
    toast('Template Excel Ekstrakurikuler diunduh.', 'success');
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const wb = XLSX.read(reader.result, { type: 'array' });
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]]);
        let count = 0;
        updateData((prev) => {
          const semMap = { ...(prev.nilaiEkstra[kelasKey]?.[semester] || {}) };
          rows.forEach((r) => {
            const id = String(r['ID_Siswa'] || '').trim();
            const nama = String(r['Nama'] || '').trim().toLowerCase();
            const matched = allSiswa.find((s) => s.id === id) || allSiswa.find((s) => s.nama.toLowerCase() === nama);
            if (!matched) return;
            const studentEkstra = { ...(semMap[matched.id] || {}) };
            prev.ekstrakurikuler.forEach((ek) => {
              const p = r[`${ek.nama}_Predikat`];
              const d = r[`${ek.nama}_Deskripsi`];
              if (p !== undefined || d !== undefined) {
                studentEkstra[ek.id] = {
                  predikat: String(p ?? ''),
                  keterangan: String(d ?? ''),
                };
              }
            });
            semMap[matched.id] = studentEkstra;
            count++;
          });
          return {
            ...prev,
            nilaiEkstra: {
              ...prev.nilaiEkstra,
              [kelasKey]: {
                ...(prev.nilaiEkstra[kelasKey] || {}),
                [semester]: semMap,
              },
            },
          };
        });
        toast(`Nilai ekstrakurikuler ${count} siswa berhasil diimpor.`, 'success');
      } catch {
        toast('Gagal membaca file Excel.', 'error');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900">
          Input Nilai Ekstrakurikuler — {kelasInfo.label} (Sem {semester})
        </h1>
        <p className="text-xs text-zinc-500">
          Pilih predikat dan berikan deskripsi untuk setiap kegiatan ekstrakurikuler yang diikuti oleh siswa (geser tabel ke samping untuk semua ekstra).
        </p>
      </div>

      {/* Toolbar matching Bangbin 6.1 */}
      <div className="bento-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama siswa..."
            className="w-full rounded-full bg-[#F8F8F6] border border-zinc-200 pl-9 pr-4 py-2 text-xs outline-none focus:bg-white focus:border-[#447BFF]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Template Excel
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" /> Impor Excel
          </button>
          <button
            onClick={() => toast('Seluruh nilai ekstrakurikuler tersimpan otomatis di komputer ini.', 'success')}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" /> Simpan Nilai
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleImportExcel} className="hidden" />
        </div>
      </div>

      {/* Horizontal Scrollable Matrix Table matching Bangbin 6.1 */}
      <div className="bento-card p-4">
        <div className="overflow-x-auto rounded-xl border border-zinc-200/70">
        <table className="w-full text-left border-separate border-spacing-0 text-xs whitespace-nowrap">
          <thead>
            {/* Row 1: Group Headers per Ekstrakurikuler */}
            <tr className="bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white text-[11px]">
              <th
                rowSpan={2}
                className="py-3 px-2 w-[44px] min-w-[44px] max-w-[44px] text-center border-r border-white/20 sticky left-0 z-20 bg-[#3B82F6]"
              >
                No
              </th>
              <th
                rowSpan={2}
                className="py-3 px-3 min-w-[180px] border-r border-white/20 sticky left-[44px] z-20 bg-[#3B82F6] shadow-[2px_0_10px_-4px_rgba(37,99,235,0.45)]"
              >
                Nama Siswa
              </th>
              {data.ekstrakurikuler.map((ek, idx) => (
                <th
                  key={ek.id}
                  colSpan={2}
                  className={`py-2.5 px-3 text-center font-bold border-b border-white/20 ${
                    idx < data.ekstrakurikuler.length - 1 ? 'border-r border-white/20' : 'rounded-tr-xl'
                  }`}
                >
                  {ek.nama}
                </th>
              ))}
            </tr>

            {/* Row 2: Predikat + Inline "Pilih Semua" + Deskripsi */}
            <tr className="bg-[#EEF4FF] text-[#1E3A8A] text-[11px] border-b border-blue-200/70">
              {data.ekstrakurikuler.map((ek) => (
                <React.Fragment key={ek.id}>
                  <th className="py-2 px-2.5 border-r border-emerald-100 min-w-[165px]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold">Predikat</span>
                      <select
                        value=""
                        onChange={(e) => handleBulkColumn(ek.id, e.target.value)}
                        className="rounded-lg bg-white border border-emerald-300 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 cursor-pointer"
                      >
                        <option value="">Pilih Semua</option>
                        <option value="Sangat Baik">Sangat Baik</option>
                        <option value="Baik">Baik</option>
                        <option value="Cukup">Cukup</option>
                        <option value="Kurang">Kurang</option>
                        <option value="__CLEAR__">-- Kosongkan --</option>
                      </select>
                    </div>
                  </th>
                  <th className="py-2 px-2.5 border-r border-emerald-200 min-w-[240px] font-bold">Deskripsi</th>
                </React.Fragment>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-100">
            {siswaList.length === 0 ? (
              <tr>
                <td colSpan={2 + data.ekstrakurikuler.length * 2} className="py-12 text-center text-zinc-400">
                  Belum ada data siswa di {kelasInfo.label}. Tambahkan atau impor Excel di menu Data Siswa.
                </td>
              </tr>
            ) : (
              siswaList.map((s, i) => (
                <tr key={s.id} className="group hover:bg-[#F4F6FD] transition-colors">
                  <td className="py-2 px-2 w-[44px] min-w-[44px] max-w-[44px] text-center text-zinc-400 border-b border-r border-zinc-100 sticky left-0 z-10 bg-white group-hover:bg-[#F4F6FD]">
                    {i + 1}
                  </td>
                  <td className="py-2 px-3 font-semibold text-zinc-900 border-b border-r border-zinc-200 sticky left-[44px] z-10 bg-white group-hover:bg-[#F4F6FD] shadow-[2px_0_8px_-4px_rgba(0,0,0,0.14)]">
                    {s.nama}
                  </td>
                  {data.ekstrakurikuler.map((ek) => {
                    const entry = data.nilaiEkstra?.[kelasKey]?.[semester]?.[s.id]?.[ek.id] || {
                      predikat: '',
                      keterangan: '',
                    };
                    return (
                      <React.Fragment key={ek.id}>
                        <td className="py-1.5 px-2 border-r border-zinc-100">
                          <select
                            value={entry.predikat}
                            onChange={(e) => {
                              const newP = e.target.value;
                              const nextDesc = entry.keterangan || DEFAULT_EKSTRA_DESC[newP] || '';
                              setEntry(s.id, ek.id, newP, newP ? nextDesc : '');
                            }}
                            className="w-full rounded-lg bg-[#F8F8F6] border border-zinc-200 px-2.5 py-1.5 text-xs font-medium outline-none focus:bg-white focus:border-[#447BFF]"
                          >
                            <option value="">-- Kosong --</option>
                            <option value="Sangat Baik">Sangat Baik</option>
                            <option value="Baik">Baik</option>
                            <option value="Cukup">Cukup</option>
                            <option value="Kurang">Kurang</option>
                          </select>
                        </td>
                        <td className="py-1.5 px-2 border-r border-zinc-200">
                          <input
                            value={entry.keterangan}
                            onChange={(e) => setEntry(s.id, ek.id, entry.predikat, e.target.value)}
                            placeholder="Capaian kompetensi..."
                            className="w-full rounded-lg bg-[#F8F8F6] border border-zinc-200 px-2.5 py-1.5 text-xs outline-none focus:bg-white focus:border-[#447BFF]"
                          />
                        </td>
                      </React.Fragment>
                    );
                  })}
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
