import React, { useState } from 'react';
import { BookMarked, Check, Plus, Settings2, Trash2, X } from 'lucide-react';
import { useErapor } from '../context/EraporContext';
import { KELAS_LIST, MASTER_TP_BY_KELAS } from '../data/defaultData';
import { KelasKey } from '../types/erapor';
import { getKelasInfo, getTpForMapel } from '../utils/calculations';
import { uid } from '../utils/crypto';

export const TujuanPembelajaranPage: React.FC = () => {
  const { data, updateData, toast } = useErapor();
  const [tab, setTab] = useState<'mapel' | 'koku'>('mapel');
  const [selectedMapelId, setSelectedMapelId] = useState(data.mapel[0]?.id || '');
  const [newTp, setNewTp] = useState('');
  const [showMasterModal, setShowMasterModal] = useState(false);
  const [masterKelas, setMasterKelas] = useState<KelasKey>(data.kelasAktif);
  const [masterSubject, setMasterSubject] = useState('');
  const [newMasterTp, setNewMasterTp] = useState('');
  const [checkedMaster, setCheckedMaster] = useState<string[]>([]);
  const [showDimensiModal, setShowDimensiModal] = useState(false);
  const [newDimNama, setNewDimNama] = useState('');
  const [newDimDesc, setNewDimDesc] = useState('');

  const kelasKey = data.kelasAktif;
  const semester = data.sekolah.semester;
  const kelasInfo = getKelasInfo(kelasKey);

  const currentTps = selectedMapelId ? getTpForMapel(data, kelasKey, semester, selectedMapelId) : [];

  const saveTpList = (mapelId: string, list: { id: string; deskripsi: string }[]) => {
    updateData((prev) => ({
      ...prev,
      tpMapel: {
        ...prev.tpMapel,
        [kelasKey]: {
          ...(prev.tpMapel[kelasKey] || {}),
          [semester]: {
            ...(prev.tpMapel[kelasKey]?.[semester] || {}),
            [mapelId]: list,
          },
        },
      },
    }));
  };

  const handleAddTp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMapelId) {
      toast('Pilih mata pelajaran terlebih dahulu.', 'error');
      return;
    }
    if (!newTp.trim()) {
      toast('Tulis deskripsi Tujuan Pembelajaran terlebih dahulu.', 'error');
      return;
    }
    saveTpList(selectedMapelId, [...currentTps, { id: uid('tp'), deskripsi: newTp.trim() }]);
    setNewTp('');
    toast('Tujuan Pembelajaran ditambahkan.', 'success');
  };

  const getMasterSubjects = (kKey: KelasKey): string[] => {
    const builtIn = Object.keys(MASTER_TP_BY_KELAS[kKey] || {});
    const customKeys = Object.keys(data.customMasterTP?.[kKey] || {});
    const mapelNames = data.mapel.map((m) => m.nama);
    return Array.from(new Set([...builtIn, ...customKeys, ...mapelNames]));
  };

  const masterSubjectsForModal = getMasterSubjects(masterKelas);
  const builtInMasterItems = MASTER_TP_BY_KELAS[masterKelas]?.[masterSubject] || [];
  const customMasterItems = data.customMasterTP?.[masterKelas]?.[masterSubject] || [];

  const handleOpenMaster = () => {
    const initialSubjects = getMasterSubjects(kelasKey);
    setMasterKelas(kelasKey);
    setMasterSubject(initialSubjects[0] || '');
    setNewMasterTp('');
    setCheckedMaster([]);
    setShowMasterModal(true);
  };

  const handleAddMasterTp = (e: React.FormEvent) => {
    e.preventDefault();
    const desc = newMasterTp.trim();
    if (!masterSubject) {
      toast('Pilih mata pelajaran di Bank Master terlebih dahulu.', 'error');
      return;
    }
    if (!desc) {
      toast('Tulis deskripsi TP baru untuk Bank Master terlebih dahulu.', 'error');
      return;
    }
    if (builtInMasterItems.includes(desc) || customMasterItems.includes(desc)) {
      toast('TP tersebut sudah ada di Bank Master.', 'info');
      return;
    }
    updateData((prev) => ({
      ...prev,
      customMasterTP: {
        ...(prev.customMasterTP || {}),
        [masterKelas]: {
          ...(prev.customMasterTP?.[masterKelas] || {}),
          [masterSubject]: [...(prev.customMasterTP?.[masterKelas]?.[masterSubject] || []), desc],
        },
      },
    }));
    setNewMasterTp('');
    toast(`TP baru ditambahkan ke Bank Master ${getKelasInfo(masterKelas).label}.`, 'success');
  };

  const handleDeleteCustomMasterTp = (desc: string) => {
    updateData((prev) => ({
      ...prev,
      customMasterTP: {
        ...(prev.customMasterTP || {}),
        [masterKelas]: {
          ...(prev.customMasterTP?.[masterKelas] || {}),
          [masterSubject]: (prev.customMasterTP?.[masterKelas]?.[masterSubject] || []).filter(
            (x) => x !== desc
          ),
        },
      },
    }));
    setCheckedMaster((prev) => prev.filter((x) => x !== desc));
    toast('TP kustom dihapus dari Bank Master.', 'info');
  };

  const handleApplyMaster = () => {
    if (!selectedMapelId || checkedMaster.length === 0) return;
    const added = checkedMaster.map((desc) => ({ id: uid('tp'), deskripsi: desc }));
    saveTpList(selectedMapelId, [...currentTps, ...added]);
    toast(`${added.length} TP berhasil diambil dari Bank Master.`, 'success');
    setShowMasterModal(false);
  };

  const toggleKokuDimensi = (kokuId: string, dimId: string) => {
    updateData((prev) => ({
      ...prev,
      kokurikuler: prev.kokurikuler.map((k) => {
        if (k.id !== kokuId) return k;
        const exists = k.dimensiIds.includes(dimId);
        return {
          ...k,
          dimensiIds: exists ? k.dimensiIds.filter((x) => x !== dimId) : [...k.dimensiIds, dimId],
        };
      }),
    }));
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900">
          Tujuan Pembelajaran — {kelasInfo.label} (Semester {semester})
        </h1>
        <p className="text-xs text-zinc-500">
          Kelola TP per Mata Pelajaran (dilengkapi Bank Master Kurikulum Merdeka Kelas 1–6) &amp; Dimensi Kokurikuler.
        </p>
      </div>

      <div className="inline-flex p-1 rounded-2xl bg-zinc-200/70 gap-1">
        <button
          onClick={() => setTab('mapel')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
            tab === 'mapel'
              ? 'bg-white text-zinc-900 shadow-xs'
              : 'text-zinc-600 hover:text-zinc-900'
          }`}
        >
          TP Mata Pelajaran
        </button>
        <button
          onClick={() => setTab('koku')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
            tab === 'koku'
              ? 'bg-white text-zinc-900 shadow-xs'
              : 'text-zinc-600 hover:text-zinc-900'
          }`}
        >
          Dimensi Kokurikuler (P5)
        </button>
      </div>

      {tab === 'mapel' && (
        <div className="bento-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={selectedMapelId}
              onChange={(e) => setSelectedMapelId(e.target.value)}
              className="rounded-full bg-[#F5F5F2] border border-zinc-200 px-4 py-2 text-xs font-bold text-zinc-800 outline-none focus:border-[#447BFF]"
            >
              {data.mapel.map((m) => (
                <option key={m.id} value={m.id}>{m.nama}</option>
              ))}
            </select>

            <button
              onClick={handleOpenMaster}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] font-semibold px-4 py-2 text-xs shadow-sm cursor-pointer"
            >
              <BookMarked className="h-3.5 w-3.5" /> Ambil dari Bank Master {kelasInfo.label}
            </button>
          </div>

          <form onSubmit={handleAddTp} className="flex gap-2.5">
            <input
              value={newTp}
              onChange={(e) => setNewTp(e.target.value)}
              placeholder="Tulis deskripsi Tujuan Pembelajaran baru..."
              className="flex-1 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#447BFF]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold px-5 py-2.5 text-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Tambah TP
            </button>
          </form>

          <div className="space-y-2.5">
            {currentTps.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-400">
                Belum ada TP untuk mata pelajaran ini. Tambah manual atau klik <strong>Ambil dari Bank Master</strong>.
              </div>
            ) : (
              currentTps.map((tp, idx) => (
                <div key={tp.id} className="glass-tile rounded-2xl px-4 py-3 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="h-6 w-6 rounded-full bg-indigo-50/90 text-indigo-800 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                      TP{idx + 1}
                    </span>
                    <span className="text-xs text-zinc-800 leading-relaxed">{tp.deskripsi}</span>
                  </div>
                  <button
                    onClick={() =>
                      saveTpList(
                        selectedMapelId,
                        currentTps.filter((x) => x.id !== tp.id)
                      )
                    }
                    className="p-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'koku' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setShowDimensiModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] font-semibold px-4 py-2 text-xs shadow-sm cursor-pointer"
            >
              <Settings2 className="h-3.5 w-3.5" /> Kelola Master Dimensi ({data.dimensiMaster.length})
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data.kokurikuler.map((koku) => (
              <div key={koku.id} className="bento-card p-5 space-y-3">
                <div className="font-bold text-sm text-zinc-900">{koku.nama}</div>
                <div className="text-[11px] text-zinc-500">Pilih dimensi profil lulusan (tersimpan berdasarkan ID stabil):</div>
                <div className="space-y-2">
                  {data.dimensiMaster.map((dim) => {
                    const active = koku.dimensiIds.includes(dim.id);
                    return (
                      <button
                        key={dim.id}
                        type="button"
                        onClick={() => toggleKokuDimensi(koku.id, dim.id)}
                        className={`w-full text-left rounded-2xl p-3.5 border transition flex items-start gap-3 cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-[#EEF4FF] to-[#F3EEFF] border-[#447BFF]/60 text-[#141418] shadow-[0_10px_24px_-12px_rgba(68,123,255,0.3)]'
                            : 'glass-tile text-zinc-700'
                        }`}
                      >
                        <span
                          className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            active ? 'bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white' : 'bg-white border border-zinc-300'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </span>
                        <div>
                          <div className="text-xs font-bold">{dim.nama}</div>
                          <div className="text-[11px] text-zinc-500">{dim.deskripsi}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kelola Master Dimensi Modal */}
      {showDimensiModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h2 className="font-bold text-sm text-zinc-900">Kelola Master Dimensi Kokurikuler (P5)</h2>
              <button onClick={() => setShowDimensiModal(false)} className="p-1.5 rounded-full hover:bg-zinc-100 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newDimNama.trim()) {
                    toast('Isi nama dimensi baru terlebih dahulu.', 'error');
                    return;
                  }
                  updateData((prev) => ({
                    ...prev,
                    dimensiMaster: [
                      ...prev.dimensiMaster,
                      {
                        id: uid('dim'),
                        key: uid('key'),
                        nama: newDimNama.trim(),
                        deskripsi: newDimDesc.trim() || newDimNama.trim(),
                      },
                    ],
                  }));
                  setNewDimNama('');
                  setNewDimDesc('');
                  toast('Dimensi master baru ditambahkan.', 'success');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2"
              >
                <input
                  value={newDimNama}
                  onChange={(e) => setNewDimNama(e.target.value)}
                  placeholder="Nama dimensi baru..."
                  className="sm:col-span-4 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-2 text-xs"
                />
                <input
                  value={newDimDesc}
                  onChange={(e) => setNewDimDesc(e.target.value)}
                  placeholder="Deskripsi singkat dimensi..."
                  className="sm:col-span-6 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white font-semibold py-2 text-xs cursor-pointer"
                >
                  + Tambah
                </button>
              </form>

              <div className="divide-y divide-zinc-100">
                {data.dimensiMaster.map((dim) => (
                  <div key={dim.id} className="py-2.5 flex items-center gap-2">
                    <input
                      value={dim.nama}
                      onChange={(e) =>
                        updateData((prev) => ({
                          ...prev,
                          dimensiMaster: prev.dimensiMaster.map((d) =>
                            d.id === dim.id ? { ...d, nama: e.target.value } : d
                          ),
                        }))
                      }
                      className="w-44 rounded-lg bg-[#F8F8F6] border border-zinc-200 px-2.5 py-1.5 text-xs font-bold"
                    />
                    <input
                      value={dim.deskripsi}
                      onChange={(e) =>
                        updateData((prev) => ({
                          ...prev,
                          dimensiMaster: prev.dimensiMaster.map((d) =>
                            d.id === dim.id ? { ...d, deskripsi: e.target.value } : d
                          ),
                        }))
                      }
                      className="flex-1 rounded-lg bg-[#F8F8F6] border border-zinc-200 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      onClick={() => {
                        updateData((prev) => ({
                          ...prev,
                          dimensiMaster: prev.dimensiMaster.filter((d) => d.id !== dim.id),
                          kokurikuler: prev.kokurikuler.map((k) => ({
                            ...k,
                            dimensiIds: k.dimensiIds.filter((id) => id !== dim.id),
                          })),
                        }));
                        toast('Dimensi dihapus.', 'info');
                      }}
                      className="p-1.5 rounded-full bg-rose-50 text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="px-6 py-3.5 border-t border-zinc-100 flex justify-end">
              <button onClick={() => setShowDimensiModal(false)} className="rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white px-5 py-2 text-xs font-semibold cursor-pointer">
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bank Master TP Modal */}
      {showMasterModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-sm text-zinc-900">
                  Bank Master TP — {getKelasInfo(masterKelas).label}
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Pilih TP untuk dimasukkan ke {kelasInfo.label} atau tambahkan koleksi Bank Master untuk semua kelas.
                </p>
              </div>
              <button onClick={() => setShowMasterModal(false)} className="p-1.5 rounded-full hover:bg-zinc-100 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <select
                  value={masterKelas}
                  onChange={(e) => {
                    const nextKelas = e.target.value as KelasKey;
                    const nextSubs = getMasterSubjects(nextKelas);
                    setMasterKelas(nextKelas);
                    if (!nextSubs.includes(masterSubject)) {
                      setMasterSubject(nextSubs[0] || '');
                    }
                    setCheckedMaster([]);
                  }}
                  className="sm:col-span-4 rounded-xl bg-[#F5F5F2] border border-zinc-200 px-3.5 py-2 text-xs font-bold text-[#141418]"
                >
                  {KELAS_LIST.map((k) => (
                    <option key={k.key} value={k.key}>
                      {k.label}
                    </option>
                  ))}
                </select>
                <select
                  value={masterSubject}
                  onChange={(e) => {
                    setMasterSubject(e.target.value);
                    setCheckedMaster([]);
                  }}
                  className="sm:col-span-8 rounded-xl bg-[#F5F5F2] border border-zinc-200 px-3.5 py-2 text-xs font-semibold"
                >
                  {masterSubjectsForModal.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <form onSubmit={handleAddMasterTp} className="flex gap-2">
                <input
                  value={newMasterTp}
                  onChange={(e) => setNewMasterTp(e.target.value)}
                  placeholder={`Tambah TP baru ke Bank Master (${getKelasInfo(masterKelas).label})...`}
                  className="flex-1 rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3.5 py-2 text-xs outline-none focus:bg-white focus:border-[#447BFF]"
                />
                <button
                  type="submit"
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-white/85 hover:bg-white text-[#141418] border border-white/95 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.14),inset_0_1px_1px_rgba(255,255,255,1)] px-3.5 py-2 text-xs font-semibold cursor-pointer transition"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah ke Bank
                </button>
              </form>

              <div className="space-y-2">
                {customMasterItems.map((desc, idx) => {
                  const checked = checkedMaster.includes(desc);
                  return (
                    <div
                      key={`custom-${idx}`}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs ${
                        checked ? 'bg-indigo-50/80 border-indigo-400' : 'bg-amber-50/40 border-amber-200/80'
                      }`}
                    >
                      <label className="flex-1 flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setCheckedMaster((prev) =>
                              checked ? prev.filter((x) => x !== desc) : [...prev, desc]
                            )
                          }
                          className="mt-0.5 accent-[#447BFF]"
                        />
                        <span className="flex-1">
                          <span className="inline-block mr-1.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px] px-2 py-0.5">
                            Kustom
                          </span>
                          {desc}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomMasterTp(desc)}
                        title="Hapus dari Bank Master"
                        className="p-1 rounded-full text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}

                {builtInMasterItems.map((desc, idx) => {
                  const checked = checkedMaster.includes(desc);
                  return (
                    <label
                      key={`builtin-${idx}`}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer text-xs ${
                        checked ? 'bg-indigo-50/80 border-indigo-400' : 'bg-[#F8F8F6] border-zinc-200/70'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCheckedMaster((prev) =>
                            checked ? prev.filter((x) => x !== desc) : [...prev, desc]
                          )
                        }
                        className="mt-0.5 accent-[#447BFF]"
                      />
                      <span>{desc}</span>
                    </label>
                  );
                })}

                {customMasterItems.length === 0 && builtInMasterItems.length === 0 && (
                  <div className="py-8 text-center text-xs text-zinc-400">
                    Belum ada TP di Bank Master untuk mata pelajaran ini pada {getKelasInfo(masterKelas).label}. Tambahkan di kolom atas!
                  </div>
                )}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-zinc-100 flex items-center justify-between">
              <span className="text-xs text-zinc-500">{checkedMaster.length} TP dipilih</span>
              <div className="flex gap-2">
                <button onClick={() => setShowMasterModal(false)} className="rounded-full bg-zinc-100 px-4 py-2 text-xs font-semibold cursor-pointer">
                  Batal
                </button>
                <button
                  onClick={handleApplyMaster}
                  disabled={checkedMaster.length === 0}
                  className="rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] disabled:opacity-50 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  Tambahkan TP Terpilih
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
