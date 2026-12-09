import React, { useRef, useState } from 'react';
import { Download, Edit3, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useErapor } from '../context/EraporContext';
import { AGAMA_OPTIONS } from '../data/defaultData';
import { KelasKey, Siswa } from '../types/erapor';
import { getKelasInfo, getSiswaByKelas } from '../utils/calculations';
import { uid } from '../utils/crypto';

function emptySiswa(kelasKey: KelasKey): Siswa {
  return {
    id: uid('siswa'),
    kelasKey,
    nama: '',
    nis: '',
    nisn: '',
    tempatLahir: '',
    tanggalLahir: '',
    jenisKelamin: 'L',
    agama: 'Islam',
    pendidikanSebelumnya: '',
    alamatSiswa: '',
    namaAyah: '',
    namaIbu: '',
    pekerjaanAyah: '',
    pekerjaanIbu: '',
    alamatOrtuJalan: '',
    alamatOrtuKelurahan: '',
    alamatOrtuKecamatan: '',
    alamatOrtuKabKota: '',
    alamatOrtuProvinsi: '',
    teleponOrtu: '',
    namaWali: '',
    pekerjaanWali: '',
    alamatWali: '',
    teleponWali: '',
    tanggalDiterima: '',
    kelasDiterima: '',
  };
}

export const DataSiswaPage: React.FC = () => {
  const { data, updateData, toast } = useErapor();
  const [search, setSearch] = useState('');
  const [modalSiswa, setModalSiswa] = useState<Siswa | null>(null);
  const [isNew, setIsNew] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const kelasInfo = getKelasInfo(data.kelasAktif);
  const list = getSiswaByKelas(data, data.kelasAktif);
  const filtered = list.filter(
    (s) =>
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.nis.toLowerCase().includes(search.toLowerCase()) ||
      s.nisn.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveSiswa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalSiswa || !modalSiswa.nama.trim()) {
      toast('Nama siswa wajib diisi.', 'error');
      return;
    }
    updateData((prev) => {
      if (isNew) {
        return { ...prev, siswa: [...prev.siswa, modalSiswa] };
      }
      return {
        ...prev,
        siswa: prev.siswa.map((s) => (s.id === modalSiswa.id ? modalSiswa : s)),
      };
    });
    toast(isNew ? 'Siswa berhasil ditambahkan.' : 'Data siswa diperbarui.', 'success');
    setModalSiswa(null);
  };

  const handleDelete = (siswa: Siswa) => {
    if (!window.confirm(`Hapus data siswa "${siswa.nama}"? ID siswa lain tetap aman tidak tertukar.`)) return;
    updateData((prev) => ({
      ...prev,
      siswa: prev.siswa.filter((s) => s.id !== siswa.id),
    }));
    toast(`Siswa ${siswa.nama} dihapus.`, 'info');
  };

  const handleDownloadTemplate = () => {
    const sample = [
      {
        Nama: 'Contoh Siswa',
        NIS: '262701001',
        NISN: '0123456789',
        Tempat_Lahir: 'Bekasi',
        Tanggal_Lahir: '2018-05-12',
        JK: 'L',
        Agama: 'Islam',
        Pendidikan_Sebelumnya: 'TK Harapan',
        Alamat_Siswa: 'Jl. Bawang RT 01/08 Cimuning',
        Nama_Ayah: 'Ahmad',
        Nama_Ibu: 'Siti',
        Pekerjaan_Ayah: 'Wiraswasta',
        Pekerjaan_Ibu: 'Ibu Rumah Tangga',
        Alamat_Ortu_Jalan: 'Jl. Bawang RT 01/08',
        Kelurahan: 'Cimuning',
        Kecamatan: 'Mustika Jaya',
        Kab_Kota: 'Kota Bekasi',
        Provinsi: 'Jawa Barat',
        Telepon_Ortu: '08123456789',
        Nama_Wali: '',
        Pekerjaan_Wali: '',
        Alamat_Wali: '',
        Telepon_Wali: '',
        Tanggal_Diterima: '2026-07-14',
        Kelas_Diterima: kelasInfo.romawi,
      },
    ];
    const ws = XLSX.utils.json_to_sheet(sample);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'DataSiswa');
    XLSX.writeFile(wb, `Template_Data_Siswa_${kelasInfo.label.replace(/\s+/g, '_')}.xlsx`);
    toast('Template Excel Data Siswa berhasil diunduh.', 'success');
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const wb = XLSX.read(reader.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
        const imported: Siswa[] = rows
          .filter((r) => String(r['Nama'] || r['nama'] || '').trim())
          .map((r) => ({
            ...emptySiswa(data.kelasAktif),
            nama: String(r['Nama'] || r['nama'] || '').trim(),
            nis: String(r['NIS'] || r['nis'] || '').trim(),
            nisn: String(r['NISN'] || r['nisn'] || '').trim(),
            tempatLahir: String(r['Tempat_Lahir'] || '').trim(),
            tanggalLahir: String(r['Tanggal_Lahir'] || '').trim(),
            jenisKelamin: String(r['JK'] || 'L').toUpperCase().startsWith('P') ? 'P' : 'L',
            agama: String(r['Agama'] || 'Islam').trim(),
            pendidikanSebelumnya: String(r['Pendidikan_Sebelumnya'] || '').trim(),
            alamatSiswa: String(r['Alamat_Siswa'] || '').trim(),
            namaAyah: String(r['Nama_Ayah'] || '').trim(),
            namaIbu: String(r['Nama_Ibu'] || '').trim(),
            pekerjaanAyah: String(r['Pekerjaan_Ayah'] || '').trim(),
            pekerjaanIbu: String(r['Pekerjaan_Ibu'] || '').trim(),
            alamatOrtuJalan: String(r['Alamat_Ortu_Jalan'] || '').trim(),
            alamatOrtuKelurahan: String(r['Kelurahan'] || '').trim(),
            alamatOrtuKecamatan: String(r['Kecamatan'] || '').trim(),
            alamatOrtuKabKota: String(r['Kab_Kota'] || '').trim(),
            alamatOrtuProvinsi: String(r['Provinsi'] || '').trim(),
            teleponOrtu: String(r['Telepon_Ortu'] || '').trim(),
            namaWali: String(r['Nama_Wali'] || '').trim(),
            pekerjaanWali: String(r['Pekerjaan_Wali'] || '').trim(),
            alamatWali: String(r['Alamat_Wali'] || '').trim(),
            teleponWali: String(r['Telepon_Wali'] || '').trim(),
            tanggalDiterima: String(r['Tanggal_Diterima'] || '').trim(),
            kelasDiterima: String(r['Kelas_Diterima'] || '').trim(),
          }));

        if (imported.length === 0) {
          toast('Tidak ada baris siswa valid pada file Excel.', 'error');
          return;
        }
        updateData((prev) => ({ ...prev, siswa: [...prev.siswa, ...imported] }));
        toast(`${imported.length} siswa berhasil diimpor ke ${kelasInfo.label}.`, 'success');
      } catch {
        toast('Gagal membaca file Excel.', 'error');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const inputCls =
    'w-full rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-2 text-xs outline-none focus:bg-white focus:border-[#447BFF]';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Data Siswa — {kelasInfo.label} ({data.sekolah.namaRombel[data.kelasAktif]})
          </h1>
          <p className="text-xs text-zinc-500">
            25 kolom lengkap dengan ID permanen per siswa (hapus baris tidak menukar nilai siswa lain).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-700 font-semibold px-4 py-2 text-xs cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Template Excel
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] font-semibold px-4 py-2 text-xs cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" /> Impor Excel
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleImportExcel} className="hidden" />
          <button
            onClick={() => {
              setIsNew(true);
              setModalSiswa(emptySiswa(data.kelasAktif));
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold px-5 py-2 text-xs shadow-md shadow-[#447BFF]/25 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah Siswa
          </button>
        </div>
      </div>

      {/* Search & Table */}
      <div className="bento-card p-5 space-y-4">
        <div className="relative max-w-sm">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, NIS, atau NISN..."
            className="w-full rounded-full bg-[#F5F5F2] border border-zinc-200 pl-10 pr-4 py-2 text-xs outline-none focus:bg-white focus:border-[#447BFF]"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3 rounded-tl-xl w-10">No</th>
                <th className="py-3 px-3">Nama Peserta Didik</th>
                <th className="py-3 px-3">NIS / NISN</th>
                <th className="py-3 px-3">JK</th>
                <th className="py-3 px-3">Agama</th>
                <th className="py-3 px-3">TTL</th>
                <th className="py-3 px-3">Orang Tua</th>
                <th className="py-3 px-3 rounded-tr-xl text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-400">
                    Belum ada data siswa di {kelasInfo.label}. Klik <strong>Tambah Siswa</strong> atau{' '}
                    <strong>Impor Excel</strong> untuk memulai.
                  </td>
                </tr>
              ) : (
                filtered.map((s, i) => (
                  <tr key={s.id} className="hover:bg-emerald-50/40 transition">
                    <td className="py-3 px-3 font-medium text-zinc-500">{i + 1}</td>
                    <td className="py-3 px-3 font-bold text-zinc-900">{s.nama}</td>
                    <td className="py-3 px-3 text-zinc-600">
                      {s.nis || '-'} / {s.nisn || '-'}
                    </td>
                    <td className="py-3 px-3">{s.jenisKelamin || '-'}</td>
                    <td className="py-3 px-3">{s.agama || '-'}</td>
                    <td className="py-3 px-3 text-zinc-600">
                      {s.tempatLahir || '-'}, {s.tanggalLahir || '-'}
                    </td>
                    <td className="py-3 px-3 text-zinc-600">
                      {s.namaAyah || '-'} / {s.namaIbu || '-'}
                    </td>
                    <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setIsNew(false);
                          setModalSiswa({ ...s });
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#3B63F6] font-semibold px-3 py-1.5 cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" /> Edit 25 Kolom
                      </button>
                      <button
                        onClick={() => handleDelete(s)}
                        className="inline-flex items-center rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 p-1.5 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit 25 Kolom Siswa */}
      {modalSiswa && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h2 className="font-bold text-base text-zinc-900">
                {isNew ? 'Tambah Peserta Didik Baru' : `Edit Data Siswa — ${modalSiswa.nama}`}
              </h2>
              <button onClick={() => setModalSiswa(null)} className="p-1.5 rounded-full hover:bg-zinc-100 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSiswa} className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Nama Lengkap *</label>
                  <input className={inputCls} value={modalSiswa.nama} onChange={(e) => setModalSiswa({ ...modalSiswa, nama: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Jenis Kelamin</label>
                  <select className={inputCls} value={modalSiswa.jenisKelamin} onChange={(e) => setModalSiswa({ ...modalSiswa, jenisKelamin: e.target.value as 'L' | 'P' })}>
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">NIS</label>
                  <input className={inputCls} value={modalSiswa.nis} onChange={(e) => setModalSiswa({ ...modalSiswa, nis: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">NISN</label>
                  <input className={inputCls} value={modalSiswa.nisn} onChange={(e) => setModalSiswa({ ...modalSiswa, nisn: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Agama</label>
                  <select className={inputCls} value={modalSiswa.agama} onChange={(e) => setModalSiswa({ ...modalSiswa, agama: e.target.value })}>
                    {AGAMA_OPTIONS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Tempat Lahir</label>
                  <input className={inputCls} value={modalSiswa.tempatLahir} onChange={(e) => setModalSiswa({ ...modalSiswa, tempatLahir: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Tanggal Lahir</label>
                  <input className={inputCls} value={modalSiswa.tanggalLahir} onChange={(e) => setModalSiswa({ ...modalSiswa, tanggalLahir: e.target.value })} placeholder="dd-mm-yyyy" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Pendidikan Sebelumnya</label>
                  <input className={inputCls} value={modalSiswa.pendidikanSebelumnya} onChange={(e) => setModalSiswa({ ...modalSiswa, pendidikanSebelumnya: e.target.value })} />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Alamat Peserta Didik</label>
                  <input className={inputCls} value={modalSiswa.alamatSiswa} onChange={(e) => setModalSiswa({ ...modalSiswa, alamatSiswa: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Nama Ayah</label>
                  <input className={inputCls} value={modalSiswa.namaAyah} onChange={(e) => setModalSiswa({ ...modalSiswa, namaAyah: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Nama Ibu</label>
                  <input className={inputCls} value={modalSiswa.namaIbu} onChange={(e) => setModalSiswa({ ...modalSiswa, namaIbu: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Telepon Orang Tua</label>
                  <input className={inputCls} value={modalSiswa.teleponOrtu} onChange={(e) => setModalSiswa({ ...modalSiswa, teleponOrtu: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Pekerjaan Ayah</label>
                  <input className={inputCls} value={modalSiswa.pekerjaanAyah} onChange={(e) => setModalSiswa({ ...modalSiswa, pekerjaanAyah: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Pekerjaan Ibu</label>
                  <input className={inputCls} value={modalSiswa.pekerjaanIbu} onChange={(e) => setModalSiswa({ ...modalSiswa, pekerjaanIbu: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Alamat Ortu (Jalan)</label>
                  <input className={inputCls} value={modalSiswa.alamatOrtuJalan} onChange={(e) => setModalSiswa({ ...modalSiswa, alamatOrtuJalan: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Kelurahan</label>
                  <input className={inputCls} value={modalSiswa.alamatOrtuKelurahan} onChange={(e) => setModalSiswa({ ...modalSiswa, alamatOrtuKelurahan: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Kecamatan</label>
                  <input className={inputCls} value={modalSiswa.alamatOrtuKecamatan} onChange={(e) => setModalSiswa({ ...modalSiswa, alamatOrtuKecamatan: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Kabupaten/Kota</label>
                  <input className={inputCls} value={modalSiswa.alamatOrtuKabKota} onChange={(e) => setModalSiswa({ ...modalSiswa, alamatOrtuKabKota: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Provinsi</label>
                  <input className={inputCls} value={modalSiswa.alamatOrtuProvinsi} onChange={(e) => setModalSiswa({ ...modalSiswa, alamatOrtuProvinsi: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Nama Wali</label>
                  <input className={inputCls} value={modalSiswa.namaWali} onChange={(e) => setModalSiswa({ ...modalSiswa, namaWali: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Pekerjaan Wali</label>
                  <input className={inputCls} value={modalSiswa.pekerjaanWali} onChange={(e) => setModalSiswa({ ...modalSiswa, pekerjaanWali: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Alamat Wali</label>
                  <input className={inputCls} value={modalSiswa.alamatWali} onChange={(e) => setModalSiswa({ ...modalSiswa, alamatWali: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Telepon Wali</label>
                  <input className={inputCls} value={modalSiswa.teleponWali} onChange={(e) => setModalSiswa({ ...modalSiswa, teleponWali: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Tanggal / Kelas Diterima</label>
                  <input className={inputCls} value={modalSiswa.tanggalDiterima} onChange={(e) => setModalSiswa({ ...modalSiswa, tanggalDiterima: e.target.value })} placeholder="dd-mm-yyyy" />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
                <button type="button" onClick={() => setModalSiswa(null)} className="rounded-full bg-zinc-100 px-5 py-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                  Batal
                </button>
                <button type="submit" className="rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] px-6 py-2 text-xs font-semibold text-white cursor-pointer">
                  Simpan Siswa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
