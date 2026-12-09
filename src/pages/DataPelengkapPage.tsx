import React, { useRef, useState } from 'react';
import { Award, CalendarDays, CheckSquare, Copy, Download, Lightbulb, MessageSquareText, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useErapor } from '../context/EraporContext';
import { createEmptyPelengkap, INSPIRASI_CATATAN } from '../data/defaultData';
import { PelengkapBucket } from '../types/erapor';
import { getKelasInfo, getSiswaByKelas } from '../utils/calculations';
import { uid } from '../utils/crypto';

export const DataPelengkapPage: React.FC = () => {
  const { data, updateData, toast } = useErapor();
  const [showInspirasi, setShowInspirasi] = useState(false);
  const [prestasiSiswaId, setPrestasiSiswaId] = useState('');
  const [prestasiJenis, setPrestasiJenis] = useState('');
  const [prestasiKet, setPrestasiKet] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const kelasKey = data.kelasAktif;
  const semester = data.sekolah.semester;
  const kelasInfo = getKelasInfo(kelasKey);
  const siswaList = getSiswaByKelas(data, kelasKey);
  const pel: PelengkapBucket = data.pelengkap?.[kelasKey]?.[semester] || createEmptyPelengkap();

  const updatePel = (updater: (b: PelengkapBucket) => PelengkapBucket) => {
    updateData((prev) => {
      const cur = prev.pelengkap?.[kelasKey]?.[semester] || createEmptyPelengkap();
      return {
        ...prev,
        pelengkap: {
          ...prev.pelengkap,
          [kelasKey]: {
            ...(prev.pelengkap[kelasKey] || {}),
            [semester]: updater(cur),
          },
        },
      };
    });
  };

  const handleAddPrestasi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prestasiSiswaId || !prestasiJenis.trim()) {
      toast('Pilih siswa dan isi jenis prestasi.', 'error');
      return;
    }
    updatePel((b) => ({
      ...b,
      prestasi: [
        ...b.prestasi,
        { id: uid('pres'), siswaId: prestasiSiswaId, jenis: prestasiJenis.trim(), keterangan: prestasiKet.trim() },
      ],
    }));
    setPrestasiJenis('');
    setPrestasiKet('');
    toast('Prestasi siswa ditambahkan dan akan tampil di Rapor.', 'success');
  };

  const handleExportTemplate = () => {
    const rows = siswaList.map((s) => {
      const abs = pel.absensi[s.id] || { sakit: 0, izin: 0, alpha: 0 };
      return {
        ID_Siswa: s.id,
        Nama: s.nama,
        Sakit: abs.sakit,
        Izin: abs.izin,
        Alpha: abs.alpha,
        Catatan_Wali: pel.catatan[s.id] || '',
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Pelengkap');
    XLSX.writeFile(wb, `Pelengkap_${kelasInfo.label.replace(/\s+/g, '_')}_Sem${semester}.xlsx`);
    toast('Template Excel Data Pelengkap diunduh.', 'success');
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const wb = XLSX.read(reader.result, { type: 'array' });
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]]);
        updatePel((b) => {
          const absensi = { ...b.absensi };
          const catatan = { ...b.catatan };
          rows.forEach((r) => {
            const id = String(r['ID_Siswa'] || '').trim();
            const nama = String(r['Nama'] || '').trim().toLowerCase();
            const matched = siswaList.find((s) => s.id === id) || siswaList.find((s) => s.nama.toLowerCase() === nama);
            if (!matched) return;
            absensi[matched.id] = {
              sakit: Number(r['Sakit'] || 0),
              izin: Number(r['Izin'] || 0),
              alpha: Number(r['Alpha'] || 0),
            };
            if (r['Catatan_Wali'] !== undefined) catatan[matched.id] = String(r['Catatan_Wali']);
          });
          return { ...b, absensi, catatan };
        });
        toast('Data Pelengkap berhasil diimpor dari Excel.', 'success');
      } catch {
        toast('Gagal mengimpor file Excel.', 'error');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Header matching Bangbin 6.1 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Data Pelengkap Rapor — {kelasInfo.label} (Sem {semester})
          </h1>
          <p className="text-xs text-zinc-500">
            Rekap Absensi, Catatan Wali Kelas, Prestasi Siswa (otomatis tampil di Rapor), &amp; Status Akhir Tahun.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleExportTemplate} className="inline-flex items-center gap-1.5 rounded-full bg-white border border-zinc-200 px-4 py-2 text-xs font-semibold cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Ekspor Excel
          </button>
          <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] px-4 py-2 text-xs font-semibold cursor-pointer">
            <Upload className="h-3.5 w-3.5" /> Impor Excel
          </button>
          <button
            onClick={() => toast('Seluruh Data Pelengkap sudah tersimpan otomatis di komputer ini.', 'success')}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" /> Simpan Semua
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleImportExcel} className="hidden" />
        </div>
      </div>

      {/* 2 Side-by-Side Cards: Left = Rekap Absensi, Right = Catatan Wali Kelas */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* LEFT: Rekap Absensi */}
        <div className="xl:col-span-5 bento-card p-5 overflow-x-auto">
          <div className="flex items-center gap-2 mb-3">
            <CalendarDays className="h-4 w-4 text-[#447BFF]" />
            <h2 className="text-sm font-bold text-zinc-900">Rekap Absensi</h2>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white text-[11px] uppercase">
                <th className="py-2.5 px-2.5 rounded-tl-xl w-9 text-center">No</th>
                <th className="py-2.5 px-2.5">Nama Siswa</th>
                <th className="py-2.5 px-1.5 text-center w-16">Sakit</th>
                <th className="py-2.5 px-1.5 text-center w-16">Izin</th>
                <th className="py-2.5 px-1.5 rounded-tr-xl text-center w-16">Alpha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {siswaList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-zinc-400">Belum ada siswa di {kelasInfo.label}.</td>
                </tr>
              ) : (
                siswaList.map((s, i) => {
                  const abs = pel.absensi[s.id] || { sakit: 0, izin: 0, alpha: 0 };
                  return (
                    <tr key={s.id} className="hover:bg-emerald-50/30">
                      <td className="py-2 px-2 text-center text-zinc-400">{i + 1}</td>
                      <td className="py-2 px-2 font-semibold text-zinc-900">{s.nama}</td>
                      {(['sakit', 'izin', 'alpha'] as const).map((field) => (
                        <td key={field} className="py-1.5 px-1 text-center">
                          <input
                            type="number"
                            min={0}
                            value={abs[field]}
                            onChange={(e) =>
                              updatePel((b) => ({
                                ...b,
                                absensi: {
                                  ...b.absensi,
                                  [s.id]: { ...abs, [field]: Math.max(0, Number(e.target.value || 0)) },
                                },
                              }))
                            }
                            className="w-14 rounded-lg bg-[#F8F8F6] border border-zinc-200 px-2 py-1 text-center font-semibold outline-none focus:bg-white focus:border-[#447BFF]"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* RIGHT: Catatan Wali Kelas */}
        <div className="xl:col-span-7 bento-card p-5 overflow-x-auto">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-[#447BFF]" />
              <h2 className="text-sm font-bold text-zinc-900">Catatan Wali Kelas</h2>
            </div>
            <button
              onClick={() => setShowInspirasi(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white px-3.5 py-1.5 text-xs font-bold cursor-pointer"
            >
              <Lightbulb className="h-3.5 w-3.5 text-white" /> Inspirasi
            </button>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white text-[11px] uppercase">
                <th className="py-2.5 px-2.5 rounded-tl-xl w-9 text-center">No</th>
                <th className="py-2.5 px-2.5 w-44">Nama Siswa</th>
                <th className="py-2.5 px-2.5 rounded-tr-xl">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {siswaList.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-10 text-center text-zinc-400">Belum ada siswa di {kelasInfo.label}.</td>
                </tr>
              ) : (
                siswaList.map((s, i) => (
                  <tr key={s.id} className="hover:bg-emerald-50/30">
                    <td className="py-2 px-2 text-center text-zinc-400">{i + 1}</td>
                    <td className="py-2 px-2 font-semibold text-zinc-900">{s.nama}</td>
                    <td className="py-1.5 px-2">
                      <textarea
                        rows={1}
                        value={pel.catatan[s.id] || ''}
                        onChange={(e) =>
                          updatePel((b) => ({
                            ...b,
                            catatan: { ...b.catatan, [s.id]: e.target.value },
                          }))
                        }
                        placeholder="Catatan motivasi wali kelas..."
                        className="w-full rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-1.5 text-xs outline-none focus:bg-white focus:border-[#447BFF]"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Status Akhir Tahun (khusus Semester 2) */}
      {semester === '2' && (
        <div className="bento-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-zinc-900">
              Status Akhir Tahun ({kelasKey === 'kelas-6' ? 'Kelulusan Kelas VI' : `Kenaikan Kelas ${kelasInfo.romawi}`})
            </h2>
            {siswaList.length > 0 && (
              <button
                onClick={() => {
                  updatePel((b) => {
                    const st = { ...b.statusAkhir };
                    siswaList.forEach((s) => (st[s.id] = 'naik'));
                    return { ...b, statusAkhir: st };
                  });
                  toast(kelasKey === 'kelas-6' ? 'Semua siswa ditandai LULUS.' : 'Semua siswa ditandai NAIK KELAS.', 'success');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#3B63F6] px-3.5 py-1.5 text-xs font-bold cursor-pointer"
              >
                <CheckSquare className="h-3.5 w-3.5" /> Tandai Semua {kelasKey === 'kelas-6' ? 'Lulus' : 'Naik Kelas'}
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {siswaList.map((s, i) => {
              const status = pel.statusAkhir[s.id] || 'naik';
              return (
                <div key={s.id} className="rounded-2xl bg-[#F8F8F6] border border-zinc-200/70 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-zinc-900 truncate">{i + 1}. {s.nama}</span>
                  <select
                    value={status}
                    onChange={(e) =>
                      updatePel((b) => ({
                        ...b,
                        statusAkhir: { ...b.statusAkhir, [s.id]: e.target.value as 'naik' | 'tidak_naik' },
                      }))
                    }
                    className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                      status === 'naik' ? 'bg-emerald-100 text-[#141418]' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    <option value="naik">{kelasKey === 'kelas-6' ? 'LULUS' : `Naik Kelas ${kelasInfo.nextRomawi}`}</option>
                    <option value="tidak_naik">{kelasKey === 'kelas-6' ? 'Tidak Lulus' : 'Tinggal Kelas'}</option>
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Prestasi Siswa */}
      <div className="bento-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-[#8A6BFF]" />
          <h2 className="text-sm font-bold text-zinc-900">Prestasi Siswa (Otomatis Tampil di Rapor PDF &amp; Word)</h2>
        </div>

        <form onSubmit={handleAddPrestasi} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <select
            value={prestasiSiswaId}
            onChange={(e) => setPrestasiSiswaId(e.target.value)}
            className="sm:col-span-3 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-2 text-xs font-semibold"
          >
            <option value="">-- Pilih Siswa --</option>
            {siswaList.map((s) => (
              <option key={s.id} value={s.id}>{s.nama}</option>
            ))}
          </select>
          <input
            value={prestasiJenis}
            onChange={(e) => setPrestasiJenis(e.target.value)}
            placeholder="Cth: Akademik, Olahraga"
            className="sm:col-span-3 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-2 text-xs"
          />
          <input
            value={prestasiKet}
            onChange={(e) => setPrestasiKet(e.target.value)}
            placeholder="Cth: Juara 1 Lomba Cerdas Cermat"
            className="sm:col-span-4 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-2 text-xs"
          />
          <button type="submit" className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold py-2 text-xs cursor-pointer">
            <Plus className="h-3.5 w-3.5" /> Tambah
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-zinc-100 text-zinc-600 text-[11px] uppercase">
                <th className="py-2.5 px-3 rounded-tl-xl">Nama Siswa</th>
                <th className="py-2.5 px-3">Jenis Prestasi</th>
                <th className="py-2.5 px-3">Keterangan</th>
                <th className="py-2.5 px-3 rounded-tr-xl text-right w-16">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {pel.prestasi.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-zinc-400 italic">Belum ada data prestasi.</td>
                </tr>
              ) : (
                pel.prestasi.map((p) => {
                  const s = siswaList.find((x) => x.id === p.siswaId);
                  return (
                    <tr key={p.id}>
                      <td className="py-2.5 px-3 font-bold text-zinc-900">{s?.nama || 'Siswa'}</td>
                      <td className="py-2.5 px-3 font-semibold text-[#3B63F6]">{p.jenis}</td>
                      <td className="py-2.5 px-3 text-zinc-600">{p.keterangan}</td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => updatePel((b) => ({ ...b, prestasi: b.prestasi.filter((x) => x.id !== p.id) }))}
                          className="p-1.5 rounded-full bg-rose-50 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspirasi Catatan Modal */}
      {showInspirasi && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-zinc-900">Inspirasi Catatan Wali Kelas</h2>
              <button onClick={() => setShowInspirasi(false)} className="p-1.5 rounded-full hover:bg-zinc-100 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto">
              {INSPIRASI_CATATAN.map((txt, idx) => (
                <div key={idx} className="rounded-2xl bg-[#F8F8F6] border border-zinc-200/70 p-3.5 flex items-start justify-between gap-3">
                  <p className="text-xs text-zinc-700 leading-relaxed">{txt}</p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(txt);
                      toast('Catatan disalin ke clipboard.', 'success');
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white px-3 py-1.5 text-[11px] font-semibold shrink-0 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" /> Salin
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
