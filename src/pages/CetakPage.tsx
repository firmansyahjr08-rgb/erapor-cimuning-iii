import React, { useState } from 'react';
import { ArrowRightLeft, BookOpen, Eye, FileDown, FileText, UserCheck, X } from 'lucide-react';
import { useErapor } from '../context/EraporContext';
import { createEmptyPelengkap } from '../data/defaultData';
import { MutasiEntry, Siswa } from '../types/erapor';
import {
  generateDeskripsiKokuSiswa,
  getKelasInfo,
  getKeputusanText,
  getSiswaByKelas,
  hitungNilaiMapelSiswa,
  isSiswaMatchMapel,
} from '../utils/calculations';
import {
  exportDataSiswaPdf,
  exportDataSiswaWord,
  exportMutasiPdf,
  exportMutasiWord,
  exportRaporPdf,
  exportRaporWord,
} from '../utils/exporters';

const EMPTY_MUTASI: MutasiEntry = {
  keluarTanggal: '',
  keluarKelas: '',
  keluarAlasan: '',
  keluarTujuan: '',
  masukTanggal: '',
  masukKelas: '',
  masukAsalSekolah: '',
  masukTahunAjaran: '',
};

export const CetakPage: React.FC = () => {
  const { data, updateData, toast } = useErapor();
  const [previewRapor, setPreviewRapor] = useState<Siswa | null>(null);
  const [previewDataSiswa, setPreviewDataSiswa] = useState<Siswa | null>(null);
  const [mutasiSiswa, setMutasiSiswa] = useState<Siswa | null>(null);

  const kelasKey = data.kelasAktif;
  const semester = data.sekolah.semester;
  const kelasInfo = getKelasInfo(kelasKey);
  const rombel = data.sekolah.namaRombel[kelasKey] || kelasInfo.romawi;
  const siswaList = getSiswaByKelas(data, kelasKey);
  const pel = data.pelengkap?.[kelasKey]?.[semester] || createEmptyPelengkap();

  const updateMutasi = (siswaId: string, patch: Partial<MutasiEntry>) => {
    updateData((prev) => {
      const cur = prev.pelengkap?.[kelasKey]?.[semester] || createEmptyPelengkap();
      const prevMut = cur.mutasi[siswaId] || EMPTY_MUTASI;
      return {
        ...prev,
        pelengkap: {
          ...prev.pelengkap,
          [kelasKey]: {
            ...(prev.pelengkap[kelasKey] || {}),
            [semester]: {
              ...cur,
              mutasi: { ...cur.mutasi, [siswaId]: { ...prevMut, ...patch } },
            },
          },
        },
      };
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Cetak Rapor, Data Siswa &amp; Mutasi — Kelas {rombel}
          </h1>
          <p className="text-xs text-zinc-500">
            Preview, PDF, dan Word (.docx) menggunakan mesin perhitungan deskripsi yang sama persis.
          </p>
        </div>

        {/* Batch Exports */}
        {siswaList.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => exportRaporPdf(data, kelasKey, semester, siswaList)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" /> Semua Rapor (PDF)
            </button>
            <button
              onClick={() => exportRaporWord(data, kelasKey, semester, siswaList)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" /> Semua Rapor (Word)
            </button>
            <button
              onClick={() => exportDataSiswaPdf(data, siswaList)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-800 px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" /> Semua Cover/Data (PDF)
            </button>
            <button
              onClick={() => exportDataSiswaWord(data, siswaList)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-800 px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" /> Semua Cover/Data (Word)
            </button>
          </div>
        )}
      </div>

      {/* Table of Students */}
      <div className="bento-card p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white uppercase text-[11px]">
              <th className="py-3 px-2.5 rounded-tl-xl w-10">No</th>
              <th className="py-3 px-2.5">Nama Peserta Didik</th>
              <th className="py-3 px-2.5">NIS / NISN</th>
              <th className="py-3 px-2.5 text-center">Rapor Nilai</th>
              <th className="py-3 px-2.5 text-center">Cover &amp; Data</th>
              <th className="py-3 px-2.5 rounded-tr-xl text-center">Mutasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {siswaList.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-zinc-400">
                  Belum ada siswa di Kelas {rombel}. Tambahkan siswa terlebih dahulu di menu <strong>Data Siswa</strong>.
                </td>
              </tr>
            ) : (
              siswaList.map((s, i) => (
                <tr key={s.id} className="hover:bg-emerald-50/35">
                  <td className="py-3 px-2.5 text-zinc-400">{i + 1}</td>
                  <td className="py-3 px-2.5 font-bold text-zinc-900">{s.nama}</td>
                  <td className="py-3 px-2.5 text-zinc-600">{s.nis || '-'} / {s.nisn || '-'}</td>
                  <td className="py-2.5 px-2 text-center space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => setPreviewRapor(s)}
                      className="inline-flex items-center gap-1 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <Eye className="h-3 w-3" /> Preview
                    </button>
                    <button
                      onClick={() => exportRaporPdf(data, kelasKey, semester, [s])}
                      className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <FileDown className="h-3 w-3" /> PDF
                    </button>
                    <button
                      onClick={() => exportRaporWord(data, kelasKey, semester, [s])}
                      className="inline-flex items-center gap-1 rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <FileText className="h-3 w-3" /> Word
                    </button>
                  </td>
                  <td className="py-2.5 px-2 text-center space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => setPreviewDataSiswa(s)}
                      className="inline-flex items-center gap-1 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <Eye className="h-3 w-3" /> Preview
                    </button>
                    <button
                      onClick={() => exportDataSiswaPdf(data, [s])}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#141418] px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <UserCheck className="h-3 w-3" /> PDF
                    </button>
                    <button
                      onClick={() => exportDataSiswaWord(data, [s])}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <FileText className="h-3 w-3" /> Word
                    </button>
                  </td>
                  <td className="py-2.5 px-2 text-center whitespace-nowrap">
                    <button
                      onClick={() => setMutasiSiswa(s)}
                      className="inline-flex items-center gap-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      <ArrowRightLeft className="h-3 w-3" /> Form Mutasi
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Preview Rapor Modal */}
      {previewRapor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between gap-3">
              <div className="font-bold text-sm text-zinc-900">Preview Rapor — {previewRapor.nama}</div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportRaporPdf(data, kelasKey, semester, [previewRapor])}
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <FileDown className="h-3.5 w-3.5" /> Download PDF
                </button>
                <button
                  onClick={() => exportRaporWord(data, kelasKey, semester, [previewRapor])}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-500 text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" /> Download Word (.docx)
                </button>
                <button onClick={() => setPreviewRapor(null)} className="p-1.5 rounded-full hover:bg-zinc-100 cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-7 overflow-y-auto text-xs space-y-5 font-sans">
              <h2 className="text-center font-extrabold text-base tracking-wide">LAPORAN HASIL BELAJAR (RAPOR)</h2>
              <div className="grid grid-cols-2 gap-4 text-[11px]">
                <div className="space-y-1">
                  <div>Nama Murid : <strong>{previewRapor.nama}</strong></div>
                  <div>NIS / NISN : {previewRapor.nis || '-'} / {previewRapor.nisn || '-'}</div>
                  <div>Sekolah : {data.sekolah.namaSekolah}</div>
                  <div>Alamat : {data.sekolah.alamat}, {data.sekolah.kelurahan}, {data.sekolah.kabupatenKota}</div>
                </div>
                <div className="space-y-1">
                  <div>Kelas : <strong>{rombel}</strong></div>
                  <div>Kurikulum : {data.sekolah.kurikulum || 'Kurikulum Merdeka'}</div>
                  <div>Semester : {semester === '1' ? '1 (Ganjil)' : '2 (Genap)'}</div>
                  <div>Tahun Ajaran : {data.sekolah.tahunAjaran}</div>
                </div>
              </div>

              <table className="w-full border-collapse border border-zinc-800 text-[11px]">
                <thead>
                  <tr className="bg-zinc-100">
                    <th className="border border-zinc-800 p-2 w-8">No</th>
                    <th className="border border-zinc-800 p-2 w-48">Mata Pelajaran</th>
                    <th className="border border-zinc-800 p-2 w-14">Nilai</th>
                    <th className="border border-zinc-800 p-2">Capaian Kompetensi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.mapel
                    .filter((m) => isSiswaMatchMapel(previewRapor, m))
                    .map((m, idx) => {
                      const calc = hitungNilaiMapelSiswa(data, kelasKey, semester, m.id, previewRapor.id);
                      return (
                        <tr key={m.id}>
                          <td className="border border-zinc-800 p-2 text-center">{idx + 1}</td>
                          <td className="border border-zinc-800 p-2">{m.nama}</td>
                          <td className="border border-zinc-800 p-2 text-center font-bold">{calc.nilaiAkhir ?? '-'}</td>
                          <td className="border border-zinc-800 p-2 leading-relaxed">{calc.deskripsi || '-'}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>

              <div className="border border-zinc-800 p-3">
                <div className="font-bold mb-1">Kokurikuler</div>
                <div>{generateDeskripsiKokuSiswa(data, kelasKey, semester, previewRapor) || '-'}</div>
              </div>

              {semester === '2' && (
                <div className="border border-zinc-800 p-3 text-center">
                  <div className="text-[11px]">Berdasarkan pencapaian seluruh kompetensi, peserta didik ditetapkan:</div>
                  <div className="font-extrabold text-sm mt-1">
                    {getKeputusanText(kelasKey, pel.statusAkhir[previewRapor.id])}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-6 pt-6 text-center text-[11px]">
                <div>
                  <div>Orang Tua Murid</div>
                  <div className="mt-12">( .................................... )</div>
                </div>
                <div>
                  <div>{data.sekolah.tempatRapor}, {data.sekolah.tanggalRapor}</div>
                  <div>Wali Kelas</div>
                  <div className="mt-10 font-bold">{data.sekolah.namaWaliKelas[kelasKey] || '................................'}</div>
                  <div>NIP. {data.sekolah.nipWaliKelas[kelasKey] || '-'}</div>
                </div>
              </div>
              <div className="text-center text-[11px] pt-2">
                <div>Mengetahui, Kepala Sekolah</div>
                <div className="mt-10 font-bold">{data.sekolah.kepalaSekolah}</div>
                <div>NIP. {data.sekolah.nipKepalaSekolah}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Cover & Data Siswa Modal */}
      {previewDataSiswa && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between gap-3">
              <div className="font-bold text-sm text-zinc-900">Preview Cover &amp; Data Siswa — {previewDataSiswa.nama}</div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportDataSiswaPdf(data, [previewDataSiswa])}
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <FileDown className="h-3.5 w-3.5" /> PDF
                </button>
                <button
                  onClick={() => exportDataSiswaWord(data, [previewDataSiswa])}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-500 text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" /> Word (.docx)
                </button>
                <button onClick={() => setPreviewDataSiswa(null)} className="p-1.5 rounded-full hover:bg-zinc-100 cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="p-7 overflow-y-auto space-y-6 text-xs">
              {/* Cover */}
              <div className="border-2 border-zinc-800 rounded-2xl p-8 text-center space-y-4">
                <div className="font-extrabold text-lg">RAPOR PESERTA DIDIK</div>
                <div className="font-bold text-sm">SEKOLAH DASAR (SD)</div>
                <img
                  src={data.sekolah.logoBase64 || '/logo-sdn-cimuning-iii.png'}
                  alt="Logo SDN CIMUNING III"
                  className="h-24 w-24 mx-auto object-contain"
                />
                <div className="pt-4">
                  <div className="text-zinc-500">Nama Peserta Didik:</div>
                  <div className="mt-1 inline-block border border-zinc-800 px-8 py-2 font-extrabold text-base">
                    {previewDataSiswa.nama}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500">NIS / NISN:</div>
                  <div className="mt-1 inline-block border border-zinc-800 px-8 py-1.5 font-bold">
                    {previewDataSiswa.nis || '-'} / {previewDataSiswa.nisn || '-'}
                  </div>
                </div>
                <div className="pt-6 font-extrabold text-sm">{data.sekolah.namaSekolah}</div>
                <div className="text-[11px] text-zinc-600">
                  NPSN: {data.sekolah.npsn} — {data.sekolah.kabupatenKota}, {data.sekolah.provinsi}
                </div>
              </div>

              {/* Identitas Sekolah */}
              <div className="border border-zinc-300 rounded-2xl p-5 space-y-2">
                <div className="font-extrabold text-center text-sm mb-3">IDENTITAS SEKOLAH</div>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  <span className="font-semibold">Nama Sekolah</span><span className="col-span-2">: {data.sekolah.namaSekolah}</span>
                  <span className="font-semibold">NPSN</span><span className="col-span-2">: {data.sekolah.npsn}</span>
                  <span className="font-semibold">Alamat</span><span className="col-span-2">: {data.sekolah.alamat}, {data.sekolah.kelurahan}, {data.sekolah.kecamatan}, {data.sekolah.kabupatenKota}, {data.sekolah.provinsi}</span>
                  <span className="font-semibold">Telepon / Email</span><span className="col-span-2">: {data.sekolah.telepon} / {data.sekolah.email}</span>
                  <span className="font-semibold">Kepala Sekolah</span><span className="col-span-2">: {data.sekolah.kepalaSekolah} (NIP. {data.sekolah.nipKepalaSekolah})</span>
                </div>
              </div>

              {/* Identitas Peserta Didik */}
              <div className="border border-zinc-300 rounded-2xl p-5 space-y-2">
                <div className="font-extrabold text-center text-sm mb-3">IDENTITAS PESERTA DIDIK</div>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  <span className="font-semibold">Nama Lengkap</span><span className="col-span-2">: {previewDataSiswa.nama}</span>
                  <span className="font-semibold">NIS / NISN</span><span className="col-span-2">: {previewDataSiswa.nis || '-'} / {previewDataSiswa.nisn || '-'}</span>
                  <span className="font-semibold">Tempat, Tgl Lahir</span><span className="col-span-2">: {previewDataSiswa.tempatLahir || '-'}, {previewDataSiswa.tanggalLahir || '-'}</span>
                  <span className="font-semibold">JK / Agama</span><span className="col-span-2">: {previewDataSiswa.jenisKelamin || '-'} / {previewDataSiswa.agama || '-'}</span>
                  <span className="font-semibold">Alamat Siswa</span><span className="col-span-2">: {previewDataSiswa.alamatSiswa || '-'}</span>
                  <span className="font-semibold">Ayah / Ibu</span><span className="col-span-2">: {previewDataSiswa.namaAyah || '-'} / {previewDataSiswa.namaIbu || '-'}</span>
                  <span className="font-semibold">Pekerjaan Ortu</span><span className="col-span-2">: {previewDataSiswa.pekerjaanAyah || '-'} / {previewDataSiswa.pekerjaanIbu || '-'}</span>
                  <span className="font-semibold">Telepon Ortu</span><span className="col-span-2">: {previewDataSiswa.teleponOrtu || '-'}</span>
                  <span className="font-semibold">Nama Wali</span><span className="col-span-2">: {previewDataSiswa.namaWali || '-'}</span>
                </div>
                <div className="flex items-end justify-between pt-6 text-[11px]">
                  <div className="h-28 w-22 border border-zinc-700 flex items-center justify-center text-zinc-400 text-center">
                    Pas Foto<br />3 x 4
                  </div>
                  <div className="text-center">
                    <div>{data.sekolah.tempatRapor}, {data.sekolah.tanggalRapor}</div>
                    <div>Kepala Sekolah,</div>
                    <div className="mt-10 font-bold">{data.sekolah.kepalaSekolah}</div>
                    <div>NIP. {data.sekolah.nipKepalaSekolah}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mutasi Modal (Persisted + PDF & Word Export) */}
      {mutasiSiswa && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-zinc-900">Form Mutasi (Pindah Sekolah) — {mutasiSiswa.nama}</h2>
              <button onClick={() => setMutasiSiswa(null)} className="p-1.5 rounded-full hover:bg-zinc-100 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            {(() => {
              const mut = pel.mutasi[mutasiSiswa.id] || EMPTY_MUTASI;
              const inp = 'w-full rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-2 text-xs';
              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2 text-xs font-bold text-[#3B63F6]">A. Keterangan Pindah Keluar</div>
                    <input className={inp} placeholder="Tanggal Pindah Keluar" value={mut.keluarTanggal} onChange={(e) => updateMutasi(mutasiSiswa.id, { keluarTanggal: e.target.value })} />
                    <input className={inp} placeholder="Kelas yang Ditinggalkan" value={mut.keluarKelas} onChange={(e) => updateMutasi(mutasiSiswa.id, { keluarKelas: e.target.value })} />
                    <input className={inp} placeholder="Alasan Pindah" value={mut.keluarAlasan} onChange={(e) => updateMutasi(mutasiSiswa.id, { keluarAlasan: e.target.value })} />
                    <input className={inp} placeholder="Sekolah Tujuan" value={mut.keluarTujuan} onChange={(e) => updateMutasi(mutasiSiswa.id, { keluarTujuan: e.target.value })} />

                    <div className="sm:col-span-2 text-xs font-bold text-amber-700 pt-2">B. Keterangan Pindah Masuk</div>
                    <input className={inp} placeholder="Tanggal Masuk" value={mut.masukTanggal} onChange={(e) => updateMutasi(mutasiSiswa.id, { masukTanggal: e.target.value })} />
                    <input className={inp} placeholder="Masuk di Kelas" value={mut.masukKelas} onChange={(e) => updateMutasi(mutasiSiswa.id, { masukKelas: e.target.value })} />
                    <input className={inp} placeholder="Asal Sekolah" value={mut.masukAsalSekolah} onChange={(e) => updateMutasi(mutasiSiswa.id, { masukAsalSekolah: e.target.value })} />
                    <input className={inp} placeholder="Tahun Ajaran Masuk" value={mut.masukTahunAjaran} onChange={(e) => updateMutasi(mutasiSiswa.id, { masukTahunAjaran: e.target.value })} />
                  </div>

                  <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-zinc-100">
                    <button
                      onClick={() => {
                        toast('Data Mutasi tersimpan otomatis.', 'success');
                        exportMutasiPdf(data, kelasKey, semester, mutasiSiswa);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <FileDown className="h-3.5 w-3.5" /> Export PDF
                    </button>
                    <button
                      onClick={() => {
                        toast('Data Mutasi tersimpan otomatis.', 'success');
                        exportMutasiWord(data, kelasKey, semester, mutasiSiswa);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" /> Export Word (.docx)
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
