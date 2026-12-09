import React, { useRef, useState } from 'react';
import { Building2, ImagePlus, Plus, Save, Trash2 } from 'lucide-react';
import { useErapor } from '../context/EraporContext';
import { KELAS_LIST } from '../data/defaultData';
import { DataSekolah } from '../types/erapor';

const DEFAULT_KURIKULUM_LIST = [
  'Kurikulum Merdeka',
  'Kurikulum SD Merdeka',
  'Kurikulum Nasional',
  'Kurikulum 2013',
];

export const DataSekolahPage: React.FC = () => {
  const { data, updateData, toast } = useErapor();
  const [form, setForm] = useState<DataSekolah>({
    ...data.sekolah,
    kurikulum: data.sekolah.kurikulum || 'Kurikulum Merdeka',
    kurikulumList:
      data.sekolah.kurikulumList && data.sekolah.kurikulumList.length > 0
        ? data.sekolah.kurikulumList
        : DEFAULT_KURIKULUM_LIST,
  });
  const [newKurikulum, setNewKurikulum] = useState('');
  const logoRef = useRef<HTMLInputElement>(null);

  const handleAddKurikulum = () => {
    const nama = newKurikulum.trim();
    if (!nama) {
      toast('Ketik nama kurikulum baru terlebih dahulu.', 'error');
      return;
    }
    const existing = form.kurikulumList || DEFAULT_KURIKULUM_LIST;
    if (existing.some((k) => k.toLowerCase() === nama.toLowerCase())) {
      setForm((prev) => ({ ...prev, kurikulum: nama }));
      setNewKurikulum('');
      toast(`Kurikulum "${nama}" sudah ada dan langsung dipilih.`, 'info');
      return;
    }
    const nextList = [...existing, nama];
    const nextSekolah = { ...form, kurikulum: nama, kurikulumList: nextList };
    setForm(nextSekolah);
    updateData((prev) => ({ ...prev, sekolah: nextSekolah }));
    setNewKurikulum('');
    toast(`Kurikulum "${nama}" ditambahkan dan aktif digunakan.`, 'success');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('File logo harus berupa gambar PNG/JPG.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast('Ukuran logo maksimal 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logoBase64: String(reader.result || '') }));
      toast('Logo berhasil dimuat. Klik Simpan untuk menerapkan.', 'info');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateData((prev) => ({ ...prev, sekolah: form }));
    toast('Data Sekolah berhasil disimpan.', 'success');
  };

  const inputCls =
    'w-full rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#447BFF] focus:ring-4 focus:ring-[#447BFF]/15 transition';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">Data Sekolah</h1>
          <p className="text-xs text-zinc-500">
            Identitas resmi satuan pendidikan, logo rapor, kepala sekolah, dan wali kelas.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold px-6 py-2.5 text-sm shadow-md shadow-[#447BFF]/25 transition cursor-pointer"
        >
          <Save className="h-4 w-4" /> Simpan Perubahan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Logo Card */}
        <div className="lg:col-span-4 bento-card p-6 flex flex-col items-center text-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">
              Logo Sekolah / Cover Rapor
            </div>
            <div className="h-40 w-40 mx-auto rounded-3xl bg-[#F5F5F2] border-2 border-dashed border-zinc-300 flex items-center justify-center overflow-hidden">
              {form.logoBase64 ? (
                <img src={form.logoBase64} alt="Logo Sekolah" className="h-36 w-36 object-contain" />
              ) : (
                <div className="text-zinc-400 flex flex-col items-center gap-1.5">
                  <Building2 className="h-10 w-10" />
                  <span className="text-xs">Belum ada logo</span>
                </div>
              )}
            </div>
            <p className="text-[11px] text-zinc-500 mt-3">
              Format PNG/JPG, maksimal 2 MB. Tampil di sidebar, login, dan Cover Rapor.
            </p>
          </div>
          <div className="flex gap-2 mt-5 w-full">
            <button
              type="button"
              onClick={() => logoRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold py-2.5 text-xs cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5" /> Unggah Logo
            </button>
            {form.logoBase64 && (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, logoBase64: '' }))}
                className="rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 p-2.5 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <input ref={logoRef} type="file" accept="image/png,image/jpeg" onChange={handleLogoUpload} className="hidden" />
          </div>
        </div>

        {/* School Identity */}
        <div className="lg:col-span-8 bento-card p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Nama Sekolah</label>
            <input className={inputCls} value={form.namaSekolah} onChange={(e) => setForm({ ...form, namaSekolah: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">NPSN</label>
            <input className={inputCls} value={form.npsn} onChange={(e) => setForm({ ...form, npsn: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Status</label>
              <input className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Akreditasi</label>
              <input className={inputCls} value={form.akreditasi} onChange={(e) => setForm({ ...form, akreditasi: e.target.value })} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Alamat Jalan / RT RW</label>
            <input className={inputCls} value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Kelurahan / Desa</label>
            <input className={inputCls} value={form.kelurahan} onChange={(e) => setForm({ ...form, kelurahan: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Kecamatan</label>
            <input className={inputCls} value={form.kecamatan} onChange={(e) => setForm({ ...form, kecamatan: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Kabupaten / Kota</label>
            <input className={inputCls} value={form.kabupatenKota} onChange={(e) => setForm({ ...form, kabupatenKota: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Provinsi</label>
            <input className={inputCls} value={form.provinsi} onChange={(e) => setForm({ ...form, provinsi: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Telepon</label>
            <input className={inputCls} value={form.telepon} onChange={(e) => setForm({ ...form, telepon: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Email</label>
            <input className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Website</label>
            <input className={inputCls} value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="Opsional" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Kode Pos</label>
            <input className={inputCls} value={form.kodePos} onChange={(e) => setForm({ ...form, kodePos: e.target.value })} />
          </div>
          <div className="sm:col-span-2 space-y-2">
            <label className="block text-xs font-semibold text-zinc-600">Kurikulum</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                className={inputCls}
                value={form.kurikulum || 'Kurikulum Merdeka'}
                onChange={(e) => setForm({ ...form, kurikulum: e.target.value })}
              >
                {(form.kurikulumList || DEFAULT_KURIKULUM_LIST).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  className={inputCls}
                  value={newKurikulum}
                  onChange={(e) => setNewKurikulum(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddKurikulum();
                    }
                  }}
                  placeholder="Tambah kurikulum baru..."
                />
                <button
                  type="button"
                  onClick={handleAddKurikulum}
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold px-3.5 py-2 text-xs transition cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Kepala Sekolah & Pengaturan Rapor */}
      <div className="bento-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-zinc-600 mb-1">Nama Kepala Sekolah</label>
          <input className={inputCls} value={form.kepalaSekolah} onChange={(e) => setForm({ ...form, kepalaSekolah: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-zinc-600 mb-1">NIP Kepala Sekolah</label>
          <input className={inputCls} value={form.nipKepalaSekolah} onChange={(e) => setForm({ ...form, nipKepalaSekolah: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-zinc-600 mb-1">Tahun Ajaran</label>
          <input className={inputCls} value={form.tahunAjaran} onChange={(e) => setForm({ ...form, tahunAjaran: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Kota TTD</label>
            <input className={inputCls} value={form.tempatRapor} onChange={(e) => setForm({ ...form, tempatRapor: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Tanggal Rapor</label>
            <input className={inputCls} value={form.tanggalRapor} onChange={(e) => setForm({ ...form, tanggalRapor: e.target.value })} />
          </div>
        </div>
      </div>

      {/* Wali Kelas & Rombel per Kelas 1-6 */}
      <div className="bento-card p-6">
        <h2 className="text-base font-bold text-zinc-900 mb-1">Wali Kelas &amp; Nama Rombel (Kelas 1 – 6)</h2>
        <p className="text-xs text-zinc-500 mb-4">
          Setiap wali kelas cukup mengisi nama, NIP, dan label rombel kelasnya sendiri (misal: II C, V B).
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {KELAS_LIST.map((k) => (
            <div key={k.key} className="rounded-2xl bg-[#F8F8F6] border border-zinc-200/70 p-4 space-y-2.5">
              <div className="text-xs font-bold text-[#3B63F6]">{k.label}</div>
              <input
                className={inputCls}
                placeholder={`Label Rombel (mis. ${k.romawi} A)`}
                value={form.namaRombel[k.key] || ''}
                onChange={(e) =>
                  setForm({ ...form, namaRombel: { ...form.namaRombel, [k.key]: e.target.value } })
                }
              />
              <input
                className={inputCls}
                placeholder="Nama Lengkap Wali Kelas"
                value={form.namaWaliKelas[k.key] || ''}
                onChange={(e) =>
                  setForm({ ...form, namaWaliKelas: { ...form.namaWaliKelas, [k.key]: e.target.value } })
                }
              />
              <input
                className={inputCls}
                placeholder="NIP Wali Kelas"
                value={form.nipWaliKelas[k.key] || ''}
                onChange={(e) =>
                  setForm({ ...form, nipWaliKelas: { ...form.nipWaliKelas, [k.key]: e.target.value } })
                }
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};
