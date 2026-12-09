import React, { useState } from 'react';
import { Check, Edit3, Plus, Trash2, X } from 'lucide-react';
import { useErapor } from '../context/EraporContext';
import { AGAMA_OPTIONS } from '../data/defaultData';
import { uid } from '../utils/crypto';

export const MapelEkstraPage: React.FC = () => {
  const { data, updateData, toast } = useErapor();
  const [tab, setTab] = useState<'mapel' | 'ekstra' | 'koku'>('mapel');

  // Add form states
  const [mapelNama, setMapelNama] = useState('');
  const [mapelSingkatan, setMapelSingkatan] = useState('');
  const [mapelAgama, setMapelAgama] = useState('');
  const [ekstraNama, setEkstraNama] = useState('');
  const [kokuNama, setKokuNama] = useState('');

  // Edit states
  const [editMapelId, setEditMapelId] = useState<string | null>(null);
  const [editMapelNama, setEditMapelNama] = useState('');
  const [editMapelSingkatan, setEditMapelSingkatan] = useState('');
  const [editMapelAgama, setEditMapelAgama] = useState('');

  const [editEkstraId, setEditEkstraId] = useState<string | null>(null);
  const [editEkstraNama, setEditEkstraNama] = useState('');

  const [editKokuId, setEditKokuId] = useState<string | null>(null);
  const [editKokuNama, setEditKokuNama] = useState('');

  const addMapel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mapelNama.trim()) return;
    updateData((prev) => ({
      ...prev,
      mapel: [
        ...prev.mapel,
        {
          id: uid('mapel'),
          nama: mapelNama.trim(),
          singkatan: mapelSingkatan.trim() || mapelNama.trim().slice(0, 6),
          agama: mapelAgama,
        },
      ],
    }));
    setMapelNama('');
    setMapelSingkatan('');
    setMapelAgama('');
    toast('Mata pelajaran ditambahkan.', 'success');
  };

  const saveEditMapel = (id: string) => {
    if (!editMapelNama.trim()) return;
    updateData((prev) => ({
      ...prev,
      mapel: prev.mapel.map((m) =>
        m.id === id
          ? {
              ...m,
              nama: editMapelNama.trim(),
              singkatan: editMapelSingkatan.trim() || editMapelNama.trim().slice(0, 6),
              agama: editMapelAgama,
            }
          : m
      ),
    }));
    setEditMapelId(null);
    toast('Mata pelajaran diperbarui.', 'success');
  };

  const addEkstra = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ekstraNama.trim()) return;
    updateData((prev) => ({
      ...prev,
      ekstrakurikuler: [...prev.ekstrakurikuler, { id: uid('ekstra'), nama: ekstraNama.trim() }],
    }));
    setEkstraNama('');
    toast('Ekstrakurikuler ditambahkan.', 'success');
  };

  const saveEditEkstra = (id: string) => {
    if (!editEkstraNama.trim()) return;
    updateData((prev) => ({
      ...prev,
      ekstrakurikuler: prev.ekstrakurikuler.map((x) =>
        x.id === id ? { ...x, nama: editEkstraNama.trim() } : x
      ),
    }));
    setEditEkstraId(null);
    toast('Ekstrakurikuler diperbarui.', 'success');
  };

  const addKoku = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kokuNama.trim()) return;
    updateData((prev) => ({
      ...prev,
      kokurikuler: [...prev.kokurikuler, { id: uid('koku'), nama: kokuNama.trim(), dimensiIds: [] }],
    }));
    setKokuNama('');
    toast('Kegiatan Kokurikuler ditambahkan.', 'success');
  };

  const saveEditKoku = (id: string) => {
    if (!editKokuNama.trim()) return;
    updateData((prev) => ({
      ...prev,
      kokurikuler: prev.kokurikuler.map((x) =>
        x.id === id ? { ...x, nama: editKokuNama.trim() } : x
      ),
    }));
    setEditKokuId(null);
    toast('Kegiatan Kokurikuler diperbarui.', 'success');
  };

  const pillTab = (id: 'mapel' | 'ekstra' | 'koku', label: string, count: number) => (
    <button
      onClick={() => setTab(id)}
      className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
        tab === id ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
      }`}
    >
      {label} <span className="ml-1 text-[11px] text-zinc-400">({count})</span>
    </button>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900">Mapel, Ekstrakurikuler &amp; Kokurikuler</h1>
        <p className="text-xs text-zinc-500">
          Kelola daftar mata pelajaran (termasuk muatan lokal Bahasa Sunda), kegiatan ekskul, dan projek kokurikuler.
        </p>
      </div>

      <div className="inline-flex flex-wrap p-1 rounded-2xl bg-zinc-200/70 gap-1">
        {pillTab('mapel', 'Mata Pelajaran', data.mapel.length)}
        {pillTab('ekstra', 'Ekstrakurikuler', data.ekstrakurikuler.length)}
        {pillTab('koku', 'Kokurikuler (P5)', data.kokurikuler.length)}
      </div>

      {tab === 'mapel' && (
        <div className="bento-card p-6 space-y-5">
          <form onSubmit={addMapel} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              className="sm:col-span-5 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#447BFF]"
              placeholder="Nama Mata Pelajaran"
              value={mapelNama}
              onChange={(e) => setMapelNama(e.target.value)}
            />
            <input
              className="sm:col-span-2 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#447BFF]"
              placeholder="Singkatan"
              value={mapelSingkatan}
              onChange={(e) => setMapelSingkatan(e.target.value)}
            />
            <select
              className="sm:col-span-3 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-2.5 text-xs outline-none"
              value={mapelAgama}
              onChange={(e) => setMapelAgama(e.target.value)}
            >
              <option value="">Umum (Semua Agama)</option>
              {AGAMA_OPTIONS.map((a) => (
                <option key={a} value={a}>Khusus Agama {a}</option>
              ))}
            </select>
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold py-2.5 text-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Tambah
            </button>
          </form>

          <div className="space-y-2.5">
            {data.mapel.map((m, i) => (
              <div key={m.id} className="glass-tile rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                {editMapelId === m.id ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      className="sm:col-span-5 rounded-xl bg-white border border-emerald-500 px-3 py-1.5 text-xs"
                      value={editMapelNama}
                      onChange={(e) => setEditMapelNama(e.target.value)}
                    />
                    <input
                      className="sm:col-span-2 rounded-xl bg-white border border-emerald-500 px-3 py-1.5 text-xs"
                      value={editMapelSingkatan}
                      onChange={(e) => setEditMapelSingkatan(e.target.value)}
                    />
                    <select
                      className="sm:col-span-3 rounded-xl bg-white border border-emerald-500 px-2.5 py-1.5 text-xs"
                      value={editMapelAgama}
                      onChange={(e) => setEditMapelAgama(e.target.value)}
                    >
                      <option value="">Umum (Semua Agama)</option>
                      {AGAMA_OPTIONS.map((a) => (
                        <option key={a} value={a}>Khusus Agama {a}</option>
                      ))}
                    </select>
                    <div className="sm:col-span-2 flex justify-end gap-1.5">
                      <button
                        onClick={() => saveEditMapel(m.id)}
                        className="p-2 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white cursor-pointer"
                        title="Simpan"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setEditMapelId(null)}
                        className="p-2 rounded-full bg-zinc-100 text-zinc-600 cursor-pointer"
                        title="Batal"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-7 w-7 rounded-full bg-indigo-50/90 text-indigo-800 font-bold text-xs flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-zinc-900 truncate">{m.nama}</div>
                        <div className="text-[11px] text-zinc-500">
                          Singkatan: <strong>{m.singkatan}</strong>
                          {m.agama ? ` • Filter Agama: ${m.agama}` : ' • Semua Siswa'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditMapelId(m.id);
                          setEditMapelNama(m.nama);
                          setEditMapelSingkatan(m.singkatan);
                          setEditMapelAgama(m.agama || '');
                        }}
                        className="p-2 rounded-full bg-white/85 hover:bg-white text-[#3B63F6] border border-white/95 cursor-pointer"
                        title="Edit Mata Pelajaran"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (!window.confirm(`Hapus mata pelajaran "${m.nama}"?`)) return;
                          updateData((prev) => ({ ...prev, mapel: prev.mapel.filter((x) => x.id !== m.id) }));
                          toast('Mata pelajaran dihapus.', 'info');
                        }}
                        className="p-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'ekstra' && (
        <div className="bento-card p-6 space-y-5">
          <form onSubmit={addEkstra} className="flex gap-3">
            <input
              className="flex-1 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#447BFF]"
              placeholder="Nama Kegiatan Ekstrakurikuler (contoh: Pramuka, Pencak Silat)"
              value={ekstraNama}
              onChange={(e) => setEkstraNama(e.target.value)}
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold px-5 py-2.5 text-xs cursor-pointer">
              <Plus className="h-4 w-4" /> Tambah
            </button>
          </form>

          <div className="space-y-2.5">
            {data.ekstrakurikuler.map((ek, i) => (
              <div key={ek.id} className="glass-tile rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                {editEkstraId === ek.id ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      className="flex-1 rounded-xl bg-white border border-emerald-500 px-3 py-1.5 text-xs"
                      value={editEkstraNama}
                      onChange={(e) => setEditEkstraNama(e.target.value)}
                    />
                    <button onClick={() => saveEditEkstra(ek.id)} className="p-2 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white cursor-pointer">
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => setEditEkstraId(null)} className="p-2 rounded-full bg-zinc-100 text-zinc-600 cursor-pointer">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="h-7 w-7 rounded-full bg-amber-50 text-amber-800 font-bold text-xs flex items-center justify-center">{i + 1}</span>
                      <span className="text-sm font-bold text-zinc-900">{ek.nama}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditEkstraId(ek.id);
                          setEditEkstraNama(ek.nama);
                        }}
                        className="p-2 rounded-full bg-white/85 hover:bg-white text-[#3B63F6] border border-white/95 cursor-pointer"
                        title="Edit Ekstrakurikuler"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          updateData((prev) => ({
                            ...prev,
                            ekstrakurikuler: prev.ekstrakurikuler.filter((x) => x.id !== ek.id),
                          }));
                          toast('Ekstrakurikuler dihapus.', 'info');
                        }}
                        className="p-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'koku' && (
        <div className="bento-card p-6 space-y-5">
          <form onSubmit={addKoku} className="flex gap-3">
            <input
              className="flex-1 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#447BFF]"
              placeholder="Nama Kegiatan Kokurikuler / Projek P5"
              value={kokuNama}
              onChange={(e) => setKokuNama(e.target.value)}
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold px-5 py-2.5 text-xs cursor-pointer">
              <Plus className="h-4 w-4" /> Tambah
            </button>
          </form>

          <div className="space-y-2.5">
            {data.kokurikuler.map((k, i) => (
              <div key={k.id} className="glass-tile rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                {editKokuId === k.id ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      className="flex-1 rounded-xl bg-white border border-emerald-500 px-3 py-1.5 text-xs"
                      value={editKokuNama}
                      onChange={(e) => setEditKokuNama(e.target.value)}
                    />
                    <button onClick={() => saveEditKoku(k.id)} className="p-2 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white cursor-pointer">
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => setEditKokuId(null)} className="p-2 rounded-full bg-zinc-100 text-zinc-600 cursor-pointer">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="h-7 w-7 rounded-full bg-indigo-50/90 text-indigo-800 font-bold text-xs flex items-center justify-center">{i + 1}</span>
                      <div>
                        <div className="text-sm font-bold text-zinc-900">{k.nama}</div>
                        <div className="text-[11px] text-zinc-500">{k.dimensiIds.length} dimensi dipilih (atur di menu Tujuan Pembelajaran)</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditKokuId(k.id);
                          setEditKokuNama(k.nama);
                        }}
                        className="p-2 rounded-full bg-white/85 hover:bg-white text-[#3B63F6] border border-white/95 cursor-pointer"
                        title="Edit Kokurikuler"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          updateData((prev) => ({
                            ...prev,
                            kokurikuler: prev.kokurikuler.filter((x) => x.id !== k.id),
                          }));
                          toast('Kokurikuler dihapus.', 'info');
                        }}
                        className="p-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
