import {
  DEFAULT_KOKU_PREDIKAT,
  DEFAULT_PREDIKAT,
  KELAS_LIST,
} from '../data/defaultData';
import {
  EraporData,
  KelasKey,
  Mapel,
  NilaiMapelBucket,
  PredikatRule,
  SemesterKey,
  Siswa,
  TujuanPembelajaran,
} from '../types/erapor';

export function getKelasInfo(kelasKey: KelasKey) {
  return KELAS_LIST.find((k) => k.key === kelasKey) || KELAS_LIST[0];
}

export function getSiswaByKelas(data: EraporData, kelasKey: KelasKey): Siswa[] {
  return data.siswa.filter((s) => s.kelasKey === kelasKey);
}

export function isSiswaMatchMapel(siswa: Siswa, mapel: Mapel): boolean {
  if (!mapel.agama) return true;
  if (!siswa.agama) return true;
  return siswa.agama.trim().toLowerCase() === mapel.agama.trim().toLowerCase();
}

export function getTpForMapel(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  mapelId: string
): TujuanPembelajaran[] {
  return data.tpMapel?.[kelasKey]?.[semester]?.[mapelId] || [];
}

export function getNilaiBucket(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  mapelId: string
): NilaiMapelBucket {
  const existing = data.nilaiMapel?.[kelasKey]?.[semester]?.[mapelId];
  return {
    bobot: {
      rr: existing?.bobot?.rr ?? 1,
      pas: existing?.bobot?.pas ?? 1,
    },
    predikat: existing?.predikat?.length ? existing.predikat : DEFAULT_PREDIKAT,
    scores: existing?.scores || {},
  };
}

export function hitungNilaiMapelSiswa(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  mapelId: string,
  siswaId: string
): {
  rataTP: number | null;
  pas: number | null;
  nilaiAkhir: number | null;
  predikat: PredikatRule | null;
  deskripsi: string;
} {
  const tps = getTpForMapel(data, kelasKey, semester, mapelId);
  const bucket = getNilaiBucket(data, kelasKey, semester, mapelId);
  const entry = bucket.scores[siswaId];

  const tpVals: { tp: TujuanPembelajaran; val: number }[] = [];
  for (const tp of tps) {
    const v = entry?.tp?.[tp.id];
    if (typeof v === 'number' && !Number.isNaN(v)) {
      tpVals.push({ tp, val: v });
    }
  }

  const rataTP =
    tpVals.length > 0
      ? tpVals.reduce((sum, item) => sum + item.val, 0) / tpVals.length
      : null;

  const pas =
    typeof entry?.pas === 'number' && !Number.isNaN(entry.pas) ? entry.pas : null;

  let nilaiAkhir: number | null = null;
  const bobotRR = bucket.bobot.rr ?? 1;
  const bobotPAS = bucket.bobot.pas ?? 1;

  if (rataTP !== null && pas !== null) {
    const totalBobot = bobotRR + bobotPAS;
    nilaiAkhir =
      totalBobot > 0
        ? (rataTP * bobotRR + pas * bobotPAS) / totalBobot
        : (rataTP + pas) / 2;
  } else if (rataTP !== null) {
    nilaiAkhir = rataTP;
  } else if (pas !== null) {
    nilaiAkhir = pas;
  }

  const nilaiBulat = nilaiAkhir !== null ? Math.round(nilaiAkhir) : null;
  const predikat =
    nilaiBulat !== null ? getPredikatForNilai(nilaiBulat, bucket.predikat) : null;

  // Build consistent Capaian Kompetensi (IDENTICAL in Preview, PDF, and Word)
  let deskripsi = '';
  if (tpVals.length > 0) {
    const sorted = [...tpVals].sort((a, b) => b.val - a.val);
    const tertinggi = sorted[0];
    const terendah = sorted[sorted.length - 1];
    const predTinggi = getPredikatForNilai(tertinggi.val, bucket.predikat);
    const kalTinggi = `${predTinggi.deskripsi} ${tertinggi.tp.deskripsi}.`;
    if (sorted.length > 1 && terendah.tp.id !== tertinggi.tp.id) {
      deskripsi = `${kalTinggi} Perlu peningkatan dalam ${terendah.tp.deskripsi}.`;
    } else {
      deskripsi = kalTinggi;
    }
  } else if (nilaiBulat !== null && predikat) {
    deskripsi = `${predikat.deskripsi} seluruh kompetensi mata pelajaran pada semester ini.`;
  }

  return {
    rataTP: rataTP !== null ? Number(rataTP.toFixed(1)) : null,
    pas,
    nilaiAkhir: nilaiBulat,
    predikat,
    deskripsi,
  };
}

export function getPredikatForNilai(nilai: number, rules: PredikatRule[]): PredikatRule {
  const sorted = [...rules].sort((a, b) => b.min - a.min);
  for (const r of sorted) {
    if (nilai >= r.min) return r;
  }
  return sorted[sorted.length - 1] || DEFAULT_PREDIKAT[3];
}

export function generateDeskripsiKokuSiswa(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  siswa: Siswa
): string {
  const kalimat: string[] = [];
  for (const koku of data.kokurikuler) {
    const bucket = data.nilaiKoku?.[kelasKey]?.[semester]?.[koku.id];
    if (!bucket) continue;
    const labels = bucket.predikatLabel || DEFAULT_KOKU_PREDIKAT;
    const skorSiswa = bucket.scores?.[siswa.id];
    if (!skorSiswa) continue;

    for (const dimId of koku.dimensiIds) {
      const kode = skorSiswa[dimId];
      if (!kode) continue;
      const dim = data.dimensiMaster.find((d) => d.id === dimId);
      const labelText = labels[kode as keyof typeof labels] || kode;
      if (dim) {
        kalimat.push(
          `Ananda ${siswa.nama} menunjukkan capaian ${labelText} dalam ${dim.nama} pada kegiatan "${koku.nama}".`
        );
      }
    }
  }
  return kalimat.join(' ');
}

export function getKeputusanText(
  kelasKey: KelasKey,
  status: 'naik' | 'tidak_naik' | undefined
): string {
  const info = getKelasInfo(kelasKey);
  const isFinal = kelasKey === 'kelas-6';
  const ok = status !== 'tidak_naik';
  if (isFinal) {
    return ok ? 'LULUS DARI SATUAN PENDIDIKAN' : 'TIDAK LULUS DARI SATUAN PENDIDIKAN';
  }
  return ok ? `NAIK KELAS ${info.nextRomawi}` : `TINGGAL DI KELAS ${info.romawi}`;
}

export interface LeggerRow {
  siswa: Siswa;
  nilaiAgama: number | null;
  nilaiPerMapel: Record<string, number | null>;
  jumlah: number;
  rataRata: number;
  absensi: { sakit: number; izin: number; alpha: number; total: number };
  kokuRingkas: Record<string, string>;
  ekstraPerKegiatan: Record<string, string>;
  ekstraRingkas: string;
  status: 'naik' | 'tidak_naik';
  keterangan: string;
  peringkat: number;
}

export function computeLeggerRows(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey
): LeggerRow[] {
  const siswaList = getSiswaByKelas(data, kelasKey);
  const pel = data.pelengkap?.[kelasKey]?.[semester];

  const rows: LeggerRow[] = siswaList.map((siswa) => {
    const nilaiPerMapel: Record<string, number | null> = {};
    let nilaiAgama: number | null = null;
    let jumlah = 0;
    let count = 0;

    for (const m of data.mapel) {
      if (!isSiswaMatchMapel(siswa, m)) {
        nilaiPerMapel[m.id] = null;
        continue;
      }
      const res = hitungNilaiMapelSiswa(data, kelasKey, semester, m.id, siswa.id);
      nilaiPerMapel[m.id] = res.nilaiAkhir;
      if (m.agama && m.agama !== 'Semua' && res.nilaiAkhir !== null) {
        nilaiAgama = res.nilaiAkhir;
      }
      if (res.nilaiAkhir !== null) {
        jumlah += res.nilaiAkhir;
        count += 1;
      }
    }

    const abs = pel?.absensi?.[siswa.id] || { sakit: 0, izin: 0, alpha: 0 };
    const kokuRingkas: Record<string, string> = {};
    for (const k of data.kokurikuler) {
      const bucket = data.nilaiKoku?.[kelasKey]?.[semester]?.[k.id];
      const sc = bucket?.scores?.[siswa.id] || {};
      const vals = k.dimensiIds.map((d) => sc[d]).filter(Boolean);
      kokuRingkas[k.id] = vals.length > 0 ? vals.join(', ') : '-';
    }

    const ekstraMap = data.nilaiEkstra?.[kelasKey]?.[semester]?.[siswa.id] || {};
    const ekstraPerKegiatan: Record<string, string> = {};
    const ekstraParts = data.ekstrakurikuler
      .map((e) => {
        const entry = ekstraMap[e.id];
        ekstraPerKegiatan[e.id] = entry?.predikat || '-';
        return entry?.predikat ? `${e.nama} (${entry.predikat})` : '';
      })
      .filter(Boolean);

    return {
      siswa,
      nilaiAgama,
      nilaiPerMapel,
      jumlah,
      rataRata: count > 0 ? Number((jumlah / count).toFixed(1)) : 0,
      absensi: {
        sakit: abs.sakit || 0,
        izin: abs.izin || 0,
        alpha: abs.alpha || 0,
        total: (abs.sakit || 0) + (abs.izin || 0) + (abs.alpha || 0),
      },
      kokuRingkas,
      ekstraPerKegiatan,
      ekstraRingkas: ekstraParts.length > 0 ? ekstraParts.join('; ') : '-',
      status: pel?.statusAkhir?.[siswa.id] || 'naik',
      keterangan: pel?.leggerCatatan?.[siswa.id] || '',
      peringkat: 0,
    };
  });

  // Proper competition ranking (1, 2, 2, 4) based on jumlah (tie-break by rataRata)
  const sorted = [...rows].sort(
    (a, b) => b.jumlah - a.jumlah || b.rataRata - a.rataRata
  );
  let lastScore = '';
  let lastRank = 0;
  sorted.forEach((row, idx) => {
    const key = `${row.jumlah}|${row.rataRata}`;
    if (key === lastScore) {
      row.peringkat = lastRank;
    } else {
      row.peringkat = idx + 1;
      lastRank = row.peringkat;
      lastScore = key;
    }
  });

  return rows;
}
