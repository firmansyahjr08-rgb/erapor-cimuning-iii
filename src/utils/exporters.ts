import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  PageBreak,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { DEFAULT_KOKU_PREDIKAT } from '../data/defaultData';
import { EraporData, KelasKey, Kokurikuler, SemesterKey, Siswa } from '../types/erapor';
import {
  computeLeggerRows,
  generateDeskripsiKokuSiswa,
  getKelasInfo,
  getKeputusanText,
  hitungNilaiMapelSiswa,
  isSiswaMatchMapel,
} from './calculations';

const cleanFilename = (s: string) => s.replace(/[^a-zA-Z0-9_-]+/g, '_');

function fullAlamatSekolah(data: EraporData): string {
  const s = data.sekolah;
  return [s.alamat, s.kelurahan, s.kecamatan, s.kabupatenKota, s.provinsi]
    .filter(Boolean)
    .join(', ');
}

function getSemesterLabel(sem: SemesterKey): string {
  return sem === '1' ? '1 (Ganjil)' : '2 (Genap)';
}

// ============================================================
// 1. RAPOR NILAI — PDF
// ============================================================
export function exportRaporPdf(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  siswaList: Siswa[],
  filename?: string
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const kelasInfo = getKelasInfo(kelasKey);
  const rombel = data.sekolah.namaRombel[kelasKey] || kelasInfo.romawi;
  const wali = data.sekolah.namaWaliKelas[kelasKey] || '................................';
  const nipWali = data.sekolah.nipWaliKelas[kelasKey] || '-';
  const pel = data.pelengkap?.[kelasKey]?.[semester];

  siswaList.forEach((siswa, sIdx) => {
    if (sIdx > 0) doc.addPage();

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('LAPORAN HASIL BELAJAR (RAPOR)', 105, 16, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    const leftMeta = [
      ['Nama Murid', `:  ${siswa.nama || '-'}`],
      ['NIS / NISN', `:  ${siswa.nis || '-'} / ${siswa.nisn || '-'}`],
      ['Sekolah', `:  ${data.sekolah.namaSekolah}`],
      ['Alamat', `:  ${fullAlamatSekolah(data)}`],
    ];
    const rightMeta = [
      ['Kelas', `:  ${rombel}`],
      ['Kurikulum', `:  ${data.sekolah.kurikulum || 'Kurikulum Merdeka'}`],
      ['Semester', `:  ${getSemesterLabel(semester)}`],
      ['Tahun Ajaran', `:  ${data.sekolah.tahunAjaran}`],
    ];

    let y = 24;
    leftMeta.forEach(([k, v], i) => {
      doc.text(k, 14, y);
      const wrapped = doc.splitTextToSize(v, 76);
      doc.text(wrapped, 38, y);
      if (rightMeta[i]) {
        doc.text(rightMeta[i][0], 130, y);
        doc.text(rightMeta[i][1], 155, y);
      }
      y += Math.max(5, wrapped.length * 4.5);
    });

    // Tabel Nilai Mapel
    const mapelForSiswa = data.mapel.filter((m) => isSiswaMatchMapel(siswa, m));
    const mapelRows = mapelForSiswa.map((m, idx) => {
      const calc = hitungNilaiMapelSiswa(data, kelasKey, semester, m.id, siswa.id);
      return [
        String(idx + 1),
        m.nama,
        calc.nilaiAkhir !== null ? String(calc.nilaiAkhir) : '-',
        calc.deskripsi || '-',
      ];
    });

    autoTable(doc, {
      startY: y + 3,
      head: [['No.', 'Mata Pelajaran', 'Nilai\nAkhir', 'Capaian Kompetensi']],
      body: mapelRows,
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 2.2, textColor: [20, 20, 20], lineColor: [60, 60, 60], lineWidth: 0.2 },
      headStyles: { fillColor: [236, 240, 241], textColor: [20, 20, 20], fontStyle: 'bold', halign: 'center', valign: 'middle' },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 44 },
        2: { cellWidth: 15, halign: 'center', fontStyle: 'bold' },
        3: { cellWidth: 'auto' },
      },
      margin: { left: 14, right: 14 },
    });

    // Page 2 for Kokurikuler, Ekstra, Absensi, Catatan, Prestasi, Keputusan, TTD
    doc.addPage();
    let y2 = 16;

    // Kokurikuler
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('Kokurikuler', 14, y2);
    const kokuText = generateDeskripsiKokuSiswa(data, kelasKey, semester, siswa) || '-';
    autoTable(doc, {
      startY: y2 + 2,
      body: [[kokuText]],
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 3, textColor: [20, 20, 20], lineColor: [60, 60, 60], lineWidth: 0.2 },
      margin: { left: 14, right: 14 },
    });
    y2 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

    // Ekstrakurikuler
    doc.setFont('helvetica', 'bold');
    doc.text('Ekstrakurikuler', 14, y2);
    const ekstraMap = data.nilaiEkstra?.[kelasKey]?.[semester]?.[siswa.id] || {};
    const ekstraRows = data.ekstrakurikuler
      .filter((e) => ekstraMap[e.id]?.predikat)
      .map((e, i) => [
        String(i + 1),
        e.nama,
        `${ekstraMap[e.id].predikat}${ekstraMap[e.id].keterangan ? ' — ' + ekstraMap[e.id].keterangan : ''}`,
      ]);
    autoTable(doc, {
      startY: y2 + 2,
      head: [['No.', 'Ekstrakurikuler', 'Keterangan']],
      body: ekstraRows.length ? ekstraRows : [['1', '-', '-']],
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 2.2, textColor: [20, 20, 20], lineColor: [60, 60, 60], lineWidth: 0.2 },
      headStyles: { fillColor: [236, 240, 241], textColor: [20, 20, 20], fontStyle: 'bold', halign: 'center' },
      columnStyles: { 0: { cellWidth: 10, halign: 'center' }, 1: { cellWidth: 50 } },
      margin: { left: 14, right: 14 },
    });
    y2 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

    // Prestasi (jika ada)
    const prestasiSiswa = (pel?.prestasi || []).filter((p) => p.siswaId === siswa.id);
    if (prestasiSiswa.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text('Prestasi', 14, y2);
      autoTable(doc, {
        startY: y2 + 2,
        head: [['No.', 'Jenis Prestasi', 'Keterangan']],
        body: prestasiSiswa.map((p, i) => [String(i + 1), p.jenis, p.keterangan]),
        theme: 'grid',
        styles: { fontSize: 8.5, cellPadding: 2.2, textColor: [20, 20, 20], lineColor: [60, 60, 60], lineWidth: 0.2 },
        headStyles: { fillColor: [236, 240, 241], textColor: [20, 20, 20], fontStyle: 'bold', halign: 'center' },
        columnStyles: { 0: { cellWidth: 10, halign: 'center' }, 1: { cellWidth: 50 } },
        margin: { left: 14, right: 14 },
      });
      y2 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
    }

    // Ketidakhadiran & Catatan Wali Kelas
    const abs = pel?.absensi?.[siswa.id] || { sakit: 0, izin: 0, alpha: 0 };
    const catatan = pel?.catatan?.[siswa.id] || '-';
    autoTable(doc, {
      startY: y2,
      head: [['Ketidakhadiran', 'Catatan Wali Kelas']],
      body: [
        [
          `Sakit                   :  ${abs.sakit} hari\nIzin                      :  ${abs.izin} hari\nTanpa Keterangan :  ${abs.alpha} hari`,
          catatan,
        ],
      ],
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 3, textColor: [20, 20, 20], lineColor: [60, 60, 60], lineWidth: 0.2 },
      headStyles: { fillColor: [236, 240, 241], textColor: [20, 20, 20], fontStyle: 'bold', halign: 'center' },
      columnStyles: { 0: { cellWidth: 72 } },
      margin: { left: 14, right: 14 },
    });
    y2 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

    // Keputusan (Semester 2)
    if (semester === '2') {
      const keputusan = getKeputusanText(kelasKey, pel?.statusAkhir?.[siswa.id]);
      autoTable(doc, {
        startY: y2,
        head: [['Keputusan']],
        body: [[`Berdasarkan pencapaian seluruh kompetensi, peserta didik ditetapkan:\n\n${keputusan}`]],
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 3.5, halign: 'center', textColor: [20, 20, 20], lineColor: [60, 60, 60], lineWidth: 0.2 },
        headStyles: { fillColor: [236, 240, 241], textColor: [20, 20, 20], fontStyle: 'bold', halign: 'center' },
        margin: { left: 14, right: 14 },
      });
      y2 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
    }

    // Tanggapan Orang Tua
    autoTable(doc, {
      startY: y2,
      head: [['Tanggapan Orang Tua/Wali Murid']],
      body: [['\n\n']],
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 3, lineColor: [60, 60, 60], lineWidth: 0.2 },
      headStyles: { fillColor: [236, 240, 241], textColor: [20, 20, 20], fontStyle: 'bold', halign: 'center' },
      margin: { left: 14, right: 14 },
    });
    y2 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

    // Tanda Tangan
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Orang Tua Murid', 42, y2 + 4, { align: 'center' });
    doc.text('( ........................................ )', 42, y2 + 24, { align: 'center' });

    doc.text(`${data.sekolah.tempatRapor || 'Bekasi'}, ${data.sekolah.tanggalRapor || ''}`, 160, y2, { align: 'center' });
    doc.text('Wali Kelas', 160, y2 + 4, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.text(wali, 160, y2 + 24, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text(`NIP. ${nipWali}`, 160, y2 + 28, { align: 'center' });

    const yKepsek = y2 + 38;
    doc.text('Mengetahui,', 105, yKepsek - 4, { align: 'center' });
    doc.text('Kepala Sekolah', 105, yKepsek, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.text(data.sekolah.kepalaSekolah || '................................', 105, yKepsek + 19, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text(`NIP. ${data.sekolah.nipKepalaSekolah || '-'}`, 105, yKepsek + 23, { align: 'center' });
  });

  const outName =
    filename ||
    (siswaList.length === 1
      ? `Rapor_${cleanFilename(siswaList[0].nama)}.pdf`
      : `Rapor_Semua_${cleanFilename(rombel)}_Sem${semester}.pdf`);
  doc.save(outName);
}

// ============================================================
// 2. RAPOR NILAI — WORD (.docx)
// ============================================================
const thinBorders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
  left: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
  right: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
};

const noBorders = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

function cell(
  text: string,
  opts?: { bold?: boolean; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; shade?: string; widthPct?: number; noBorder?: boolean }
) {
  return new TableCell({
    width: opts?.widthPct ? { size: opts.widthPct, type: WidthType.PERCENTAGE } : undefined,
    shading: opts?.shade ? { type: ShadingType.CLEAR, fill: opts.shade } : undefined,
    borders: opts?.noBorder ? noBorders : thinBorders,
    margins: { top: 80, bottom: 80, left: 110, right: 110 },
    children: text.split('\n').map(
      (line) =>
        new Paragraph({
          alignment: opts?.align || AlignmentType.LEFT,
          children: [new TextRun({ text: line, bold: opts?.bold, size: 19, font: 'Calibri' })],
        })
    ),
  });
}

export async function exportRaporWord(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  siswaList: Siswa[],
  filename?: string
) {
  const kelasInfo = getKelasInfo(kelasKey);
  const rombel = data.sekolah.namaRombel[kelasKey] || kelasInfo.romawi;
  const wali = data.sekolah.namaWaliKelas[kelasKey] || '................................';
  const nipWali = data.sekolah.nipWaliKelas[kelasKey] || '-';
  const pel = data.pelengkap?.[kelasKey]?.[semester];

  const children: (Paragraph | Table)[] = [];

  siswaList.forEach((siswa, idx) => {
    if (idx > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ text: 'LAPORAN HASIL BELAJAR (RAPOR)', bold: true, size: 28, font: 'Calibri' })],
      })
    );

    // Identity table (borderless)
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              cell(`Nama Murid : ${siswa.nama || '-'}\nNIS / NISN : ${siswa.nis || '-'} / ${siswa.nisn || '-'}\nSekolah : ${data.sekolah.namaSekolah}\nAlamat : ${fullAlamatSekolah(data)}`, { widthPct: 60, noBorder: true }),
              cell(`Kelas : ${rombel}\nKurikulum : ${data.sekolah.kurikulum || 'Kurikulum Merdeka'}\nSemester : ${getSemesterLabel(semester)}\nTahun Ajaran : ${data.sekolah.tahunAjaran}`, { widthPct: 40, noBorder: true }),
            ],
          }),
        ],
      })
    );

    children.push(new Paragraph({ text: '' }));

    const mapelForSiswa = data.mapel.filter((m) => isSiswaMatchMapel(siswa, m));
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              cell('No.', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 7 }),
              cell('Mata Pelajaran', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 26 }),
              cell('Nilai Akhir', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 11 }),
              cell('Capaian Kompetensi', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 56 }),
            ],
          }),
          ...mapelForSiswa.map((m, i) => {
            const calc = hitungNilaiMapelSiswa(data, kelasKey, semester, m.id, siswa.id);
            return new TableRow({
              children: [
                cell(String(i + 1), { align: AlignmentType.CENTER, widthPct: 7 }),
                cell(m.nama, { widthPct: 26 }),
                cell(calc.nilaiAkhir !== null ? String(calc.nilaiAkhir) : '-', { bold: true, align: AlignmentType.CENTER, widthPct: 11 }),
                cell(calc.deskripsi || '-', { widthPct: 56 }),
              ],
            });
          }),
        ],
      })
    );

    children.push(new Paragraph({ children: [new PageBreak()] }));

    // Kokurikuler
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: 'Kokurikuler', bold: true, size: 21, font: 'Calibri' })],
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [new TableRow({ children: [cell(generateDeskripsiKokuSiswa(data, kelasKey, semester, siswa) || '-')] })],
      }),
      new Paragraph({ text: '' })
    );

    // Ekstrakurikuler
    const ekstraMap = data.nilaiEkstra?.[kelasKey]?.[semester]?.[siswa.id] || {};
    const ekstraRows = data.ekstrakurikuler
      .filter((e) => ekstraMap[e.id]?.predikat)
      .map(
        (e, i) =>
          new TableRow({
            children: [
              cell(String(i + 1), { align: AlignmentType.CENTER, widthPct: 8 }),
              cell(e.nama, { widthPct: 32 }),
              cell(`${ekstraMap[e.id].predikat}${ekstraMap[e.id].keterangan ? ' — ' + ekstraMap[e.id].keterangan : ''}`, { widthPct: 60 }),
            ],
          })
      );

    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: 'Ekstrakurikuler', bold: true, size: 21, font: 'Calibri' })],
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              cell('No.', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 8 }),
              cell('Ekstrakurikuler', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 32 }),
              cell('Keterangan', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 60 }),
            ],
          }),
          ...(ekstraRows.length ? ekstraRows : [new TableRow({ children: [cell('1', { align: AlignmentType.CENTER }), cell('-'), cell('-')] })]),
        ],
      }),
      new Paragraph({ text: '' })
    );

    // Prestasi
    const prestasiSiswa = (pel?.prestasi || []).filter((p) => p.siswaId === siswa.id);
    if (prestasiSiswa.length > 0) {
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: 'Prestasi', bold: true, size: 21, font: 'Calibri' })],
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell('No.', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 8 }),
                cell('Jenis Prestasi', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 32 }),
                cell('Keterangan', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 60 }),
              ],
            }),
            ...prestasiSiswa.map(
              (p, i) =>
                new TableRow({
                  children: [cell(String(i + 1), { align: AlignmentType.CENTER }), cell(p.jenis), cell(p.keterangan)],
                })
            ),
          ],
        }),
        new Paragraph({ text: '' })
      );
    }

    // Ketidakhadiran & Catatan
    const abs = pel?.absensi?.[siswa.id] || { sakit: 0, izin: 0, alpha: 0 };
    const catatan = pel?.catatan?.[siswa.id] || '-';
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              cell('Ketidakhadiran', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 40 }),
              cell('Catatan Wali Kelas', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF', widthPct: 60 }),
            ],
          }),
          new TableRow({
            children: [
              cell(`Sakit : ${abs.sakit} hari\nIzin : ${abs.izin} hari\nTanpa Keterangan : ${abs.alpha} hari`, { widthPct: 40 }),
              cell(catatan, { widthPct: 60 }),
            ],
          }),
        ],
      }),
      new Paragraph({ text: '' })
    );

    if (semester === '2') {
      const keputusan = getKeputusanText(kelasKey, pel?.statusAkhir?.[siswa.id]);
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({ children: [cell('Keputusan', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF' })] }),
            new TableRow({
              children: [
                cell(`Berdasarkan pencapaian seluruh kompetensi, peserta didik ditetapkan:\n\n${keputusan}`, {
                  bold: true,
                  align: AlignmentType.CENTER,
                }),
              ],
            }),
          ],
        }),
        new Paragraph({ text: '' })
      );
    }

    // Tanggapan Orang Tua
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ children: [cell('Tanggapan Orang Tua/Wali Murid', { bold: true, align: AlignmentType.CENTER, shade: 'E8ECEF' })] }),
          new TableRow({ children: [cell('\n\n')] }),
        ],
      }),
      new Paragraph({ text: '' }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              cell(`\nOrang Tua Murid\n\n\n\n( ................................... )`, { align: AlignmentType.CENTER, noBorder: true, widthPct: 50 }),
              cell(`${data.sekolah.tempatRapor || 'Bekasi'}, ${data.sekolah.tanggalRapor || ''}\nWali Kelas\n\n\n\n${wali}\nNIP. ${nipWali}`, {
                align: AlignmentType.CENTER,
                noBorder: true,
                widthPct: 50,
              }),
            ],
          }),
        ],
      }),
      new Paragraph({ text: '' }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Mengetahui,\nKepala Sekolah', size: 19, font: 'Calibri' })],
      }),
      new Paragraph({ text: '' }),
      new Paragraph({ text: '' }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: data.sekolah.kepalaSekolah || '................................', bold: true, size: 19, font: 'Calibri' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: `NIP. ${data.sekolah.nipKepalaSekolah || '-'}`, size: 19, font: 'Calibri' })],
      })
    );
  });

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  const outName =
    filename ||
    (siswaList.length === 1
      ? `Rapor_${cleanFilename(siswaList[0].nama)}.docx`
      : `Rapor_Semua_${cleanFilename(rombel)}_Sem${semester}.docx`);
  saveAs(blob, outName);
}

// ============================================================
// 3. COVER & DATA SISWA — PDF & WORD
// ============================================================
let cachedDefaultSchoolLogo: string | null = null;
async function downscaleLogoForPdf(dataUrl: string, size = 360): Promise<string> {
  if (!dataUrl) return '';
  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(dataUrl);
        ctx.clearRect(0, 0, size, size);
        const scale = Math.min(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function getDefaultSchoolLogoDataUrl(): Promise<string> {
  if (cachedDefaultSchoolLogo) return cachedDefaultSchoolLogo;
  try {
    const res = await fetch('/logo-sdn-cimuning-iii.png');
    if (!res.ok) return '';
    const blob = await res.blob();
    const rawDataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
    cachedDefaultSchoolLogo = await downscaleLogoForPdf(rawDataUrl, 360);
    return cachedDefaultSchoolLogo;
  } catch {
    return '';
  }
}

export async function exportDataSiswaPdf(data: EraporData, siswaList: Siswa[]) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const s = data.sekolah;
  const coverLogo = s.logoBase64
    ? await downscaleLogoForPdf(s.logoBase64, 360)
    : await getDefaultSchoolLogoDataUrl();

  siswaList.forEach((siswa, idx) => {
    if (idx > 0) doc.addPage();

    // Page 1: Cover
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('RAPOR PESERTA DIDIK', 105, 38, { align: 'center' });
    doc.setFontSize(13);
    doc.text('SEKOLAH DASAR (SD)', 105, 46, { align: 'center' });

    if (coverLogo) {
      try {
        doc.addImage(coverLogo, 'PNG', 82, 62, 46, 46, 'school-logo', 'FAST');
      } catch {
        // ignore invalid image
      }
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text('Nama Peserta Didik:', 105, 140, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.rect(40, 144, 130, 12);
    doc.text(siswa.nama || '-', 105, 152, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text('NIS / NISN:', 105, 168, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.rect(40, 172, 130, 10);
    doc.text(`${siswa.nis || '-'} / ${siswa.nisn || '-'}`, 105, 179, { align: 'center' });

    doc.setFontSize(13);
    doc.text(s.namaSekolah, 105, 240, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`NPSN: ${s.npsn} — ${s.kabupatenKota}, ${s.provinsi}`, 105, 247, { align: 'center' });

    // Page 2: Identitas Sekolah
    doc.addPage();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('IDENTITAS SEKOLAH', 105, 22, { align: 'center' });
    autoTable(doc, {
      startY: 32,
      body: [
        ['Nama Sekolah', ':', s.namaSekolah],
        ['NPSN', ':', s.npsn],
        ['Status / Akreditasi', ':', `${s.status} / Akreditasi ${s.akreditasi}`],
        ['Alamat Sekolah', ':', s.alamat],
        ['Kelurahan / Desa', ':', s.kelurahan],
        ['Kecamatan', ':', s.kecamatan],
        ['Kabupaten / Kota', ':', s.kabupatenKota],
        ['Provinsi', ':', s.provinsi],
        ['Kode Pos', ':', s.kodePos],
        ['Telepon', ':', s.telepon],
        ['Email', ':', s.email],
        ['Website', ':', s.website || '-'],
        ['Kepala Sekolah', ':', s.kepalaSekolah],
        ['NIP Kepala Sekolah', ':', s.nipKepalaSekolah],
      ],
      theme: 'plain',
      styles: { fontSize: 10, cellPadding: 2.8 },
      columnStyles: { 0: { cellWidth: 52, fontStyle: 'bold' }, 1: { cellWidth: 6 } },
      margin: { left: 20, right: 20 },
    });

    // Page 3: Identitas Peserta Didik (Lengkap 25 Field)
    doc.addPage();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('IDENTITAS PESERTA DIDIK', 105, 18, { align: 'center' });
    autoTable(doc, {
      startY: 25,
      body: [
        ['1. Nama Lengkap', ':', siswa.nama || '-'],
        ['2. NIS / NISN', ':', `${siswa.nis || '-'} / ${siswa.nisn || '-'}`],
        ['3. Tempat, Tanggal Lahir', ':', `${siswa.tempatLahir || '-'}, ${siswa.tanggalLahir || '-'}`],
        ['4. Jenis Kelamin', ':', siswa.jenisKelamin === 'L' ? 'Laki-laki' : siswa.jenisKelamin === 'P' ? 'Perempuan' : '-'],
        ['5. Agama', ':', siswa.agama || '-'],
        ['6. Pendidikan Sebelumnya', ':', siswa.pendidikanSebelumnya || '-'],
        ['7. Alamat Peserta Didik', ':', siswa.alamatSiswa || '-'],
        ['8. Nama Orang Tua — Ayah', ':', siswa.namaAyah || '-'],
        ['   Nama Orang Tua — Ibu', ':', siswa.namaIbu || '-'],
        ['9. Pekerjaan Ayah / Ibu', ':', `${siswa.pekerjaanAyah || '-'} / ${siswa.pekerjaanIbu || '-'}`],
        [
          '10. Alamat Orang Tua',
          ':',
          [siswa.alamatOrtuJalan, siswa.alamatOrtuKelurahan, siswa.alamatOrtuKecamatan, siswa.alamatOrtuKabKota, siswa.alamatOrtuProvinsi]
            .filter(Boolean)
            .join(', ') || '-',
        ],
        ['11. Telepon Orang Tua', ':', siswa.teleponOrtu || '-'],
        ['12. Nama Wali', ':', siswa.namaWali || '-'],
        ['13. Pekerjaan / Alamat Wali', ':', `${siswa.pekerjaanWali || '-'} / ${siswa.alamatWali || '-'}`],
        ['14. Telepon Wali', ':', siswa.teleponWali || '-'],
        ['15. Diterima di Kelas / Tanggal', ':', `${siswa.kelasDiterima || '-'} / ${siswa.tanggalDiterima || '-'}`],
      ],
      theme: 'plain',
      styles: { fontSize: 9.5, cellPadding: 2.2 },
      columnStyles: { 0: { cellWidth: 58, fontStyle: 'bold' }, 1: { cellWidth: 6 } },
      margin: { left: 18, right: 18 },
    });

    const yEnd = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
    doc.rect(32, yEnd, 28, 36);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text('Pas Foto\n3 x 4', 46, yEnd + 17, { align: 'center' });

    doc.setFontSize(9.5);
    doc.text(`${s.tempatRapor || 'Bekasi'}, ${s.tanggalRapor || ''}`, 145, yEnd + 4, { align: 'center' });
    doc.text('Kepala Sekolah,', 145, yEnd + 9, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.text(s.kepalaSekolah || '-', 145, yEnd + 29, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text(`NIP. ${s.nipKepalaSekolah || '-'}`, 145, yEnd + 34, { align: 'center' });
  });

  doc.save(
    siswaList.length === 1
      ? `Data_Siswa_${cleanFilename(siswaList[0].nama)}.pdf`
      : `Cover_Data_Semua_Siswa.pdf`
  );
}

export async function exportDataSiswaWord(data: EraporData, siswaList: Siswa[]) {
  const s = data.sekolah;
  const children: (Paragraph | Table)[] = [];

  siswaList.forEach((siswa, idx) => {
    if (idx > 0) children.push(new Paragraph({ children: [new PageBreak()] }));

    // Cover
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 800, after: 120 },
        children: [new TextRun({ text: 'RAPOR PESERTA DIDIK', bold: true, size: 36, font: 'Calibri' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 1200 },
        children: [new TextRun({ text: 'SEKOLAH DASAR (SD)', bold: true, size: 28, font: 'Calibri' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Nama Peserta Didik:', size: 22, font: 'Calibri' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
        children: [new TextRun({ text: siswa.nama || '-', bold: true, size: 30, font: 'Calibri' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: `NIS / NISN: ${siswa.nis || '-'} / ${siswa.nisn || '-'}`, bold: true, size: 22, font: 'Calibri' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 1600 },
        children: [new TextRun({ text: s.namaSekolah, bold: true, size: 28, font: 'Calibri' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: `NPSN: ${s.npsn} — ${s.kabupatenKota}, ${s.provinsi}`, size: 20, font: 'Calibri' })],
      }),
      new Paragraph({ children: [new PageBreak()] })
    );

    // Identitas Sekolah + Peserta Didik
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'IDENTITAS SEKOLAH & PESERTA DIDIK', bold: true, size: 26, font: 'Calibri' })],
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          ['Nama Sekolah', s.namaSekolah],
          ['NPSN', s.npsn],
          ['Alamat Sekolah', fullAlamatSekolah(data)],
          ['Telepon / Email', `${s.telepon} / ${s.email}`],
          ['Kepala Sekolah', `${s.kepalaSekolah} (NIP. ${s.nipKepalaSekolah})`],
          ['Nama Peserta Didik', siswa.nama || '-'],
          ['NIS / NISN', `${siswa.nis || '-'} / ${siswa.nisn || '-'}`],
          ['Tempat, Tanggal Lahir', `${siswa.tempatLahir || '-'}, ${siswa.tanggalLahir || '-'}`],
          ['Jenis Kelamin / Agama', `${siswa.jenisKelamin || '-'} / ${siswa.agama || '-'}`],
          ['Alamat Peserta Didik', siswa.alamatSiswa || '-'],
          ['Orang Tua (Ayah / Ibu)', `${siswa.namaAyah || '-'} / ${siswa.namaIbu || '-'}`],
          ['Pekerjaan (Ayah / Ibu)', `${siswa.pekerjaanAyah || '-'} / ${siswa.pekerjaanIbu || '-'}`],
          ['Telepon Orang Tua', siswa.teleponOrtu || '-'],
          ['Nama Wali / Telepon', `${siswa.namaWali || '-'} / ${siswa.teleponWali || '-'}`],
        ].map(
          ([k, v]) =>
            new TableRow({
              children: [cell(k, { bold: true, widthPct: 35 }), cell(v, { widthPct: 65 })],
            })
        ),
      })
    );
  });

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  saveAs(
    blob,
    siswaList.length === 1
      ? `Data_Siswa_${cleanFilename(siswaList[0].nama)}.docx`
      : `Cover_Data_Semua_Siswa.docx`
  );
}

// ============================================================
// 4. MUTASI / PINDAH SEKOLAH — PDF & WORD
// ============================================================
export function exportMutasiPdf(data: EraporData, kelasKey: KelasKey, semester: SemesterKey, siswa: Siswa) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const mut = data.pelengkap?.[kelasKey]?.[semester]?.mutasi?.[siswa.id];
  const s = data.sekolah;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('KETERANGAN PINDAH SEKOLAH (KELUAR)', 105, 18, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Nama Peserta Didik : ${siswa.nama}   |   NIS / NISN : ${siswa.nis || '-'} / ${siswa.nisn || '-'}`, 14, 28);

  autoTable(doc, {
    startY: 34,
    head: [['Tanggal', 'Kelas yang Ditinggalkan', 'Sebab-Sebab Keluar / Atas Permintaan', 'Sekolah Tujuan & TTD Kepala Sekolah']],
    body: [
      [
        mut?.keluarTanggal || '-',
        mut?.keluarKelas || '-',
        mut?.keluarAlasan || '-',
        `${mut?.keluarTujuan || '-'}\n\n${s.tempatRapor}, ${mut?.keluarTanggal || s.tanggalRapor}\nKepala Sekolah\n\n\n${s.kepalaSekolah}\nNIP. ${s.nipKepalaSekolah}`,
      ],
    ],
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 3, textColor: [20, 20, 20] },
    headStyles: { fillColor: [6, 95, 70], textColor: [255, 255, 255], halign: 'center' },
    margin: { left: 14, right: 14 },
  });

  const y2 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('KETERANGAN PINDAH SEKOLAH (MASUK)', 105, y2, { align: 'center' });

  autoTable(doc, {
    startY: y2 + 6,
    head: [['Tanggal Masuk', 'Masuk di Kelas', 'Asal Sekolah', 'Tahun Ajaran & TTD Kepala Sekolah']],
    body: [
      [
        mut?.masukTanggal || '-',
        mut?.masukKelas || '-',
        mut?.masukAsalSekolah || '-',
        `T.A. ${mut?.masukTahunAjaran || s.tahunAjaran}\n\n${s.tempatRapor}, ${mut?.masukTanggal || s.tanggalRapor}\nKepala Sekolah\n\n\n${s.kepalaSekolah}\nNIP. ${s.nipKepalaSekolah}`,
      ],
    ],
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 3, textColor: [20, 20, 20] },
    headStyles: { fillColor: [6, 95, 70], textColor: [255, 255, 255], halign: 'center' },
    margin: { left: 14, right: 14 },
  });

  doc.save(`Mutasi_${cleanFilename(siswa.nama)}.pdf`);
}

export async function exportMutasiWord(data: EraporData, kelasKey: KelasKey, semester: SemesterKey, siswa: Siswa) {
  const mut = data.pelengkap?.[kelasKey]?.[semester]?.mutasi?.[siswa.id];
  const s = data.sekolah;
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 140 },
            children: [new TextRun({ text: 'KETERANGAN PINDAH SEKOLAH (MUTASI)', bold: true, size: 28, font: 'Calibri' })],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [new TextRun({ text: `Nama: ${siswa.nama}   |   NIS/NISN: ${siswa.nis || '-'} / ${siswa.nisn || '-'}   |   Sekolah: ${s.namaSekolah}`, size: 20, font: 'Calibri' })],
          }),
          new Paragraph({ children: [new TextRun({ text: 'A. Mutasi Keluar', bold: true, size: 22, font: 'Calibri' })] }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  cell('Tanggal', { bold: true, shade: '065F46' }),
                  cell('Kelas Ditinggalkan', { bold: true, shade: '065F46' }),
                  cell('Alasan Pindah', { bold: true, shade: '065F46' }),
                  cell('Tujuan & Pengesahan', { bold: true, shade: '065F46' }),
                ],
              }),
              new TableRow({
                children: [
                  cell(mut?.keluarTanggal || '-'),
                  cell(mut?.keluarKelas || '-'),
                  cell(mut?.keluarAlasan || '-'),
                  cell(`${mut?.keluarTujuan || '-'}\n\nKepala Sekolah\n\n${s.kepalaSekolah}\nNIP. ${s.nipKepalaSekolah}`),
                ],
              }),
            ],
          }),
          new Paragraph({ text: '' }),
          new Paragraph({ children: [new TextRun({ text: 'B. Mutasi Masuk', bold: true, size: 22, font: 'Calibri' })] }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  cell('Tanggal Masuk', { bold: true, shade: 'E8ECEF' }),
                  cell('Masuk Kelas', { bold: true, shade: 'E8ECEF' }),
                  cell('Asal Sekolah', { bold: true, shade: 'E8ECEF' }),
                  cell('Tahun Ajaran & Pengesahan', { bold: true, shade: 'E8ECEF' }),
                ],
              }),
              new TableRow({
                children: [
                  cell(mut?.masukTanggal || '-'),
                  cell(mut?.masukKelas || '-'),
                  cell(mut?.masukAsalSekolah || '-'),
                  cell(`T.A. ${mut?.masukTahunAjaran || s.tahunAjaran}\n\nKepala Sekolah\n\n${s.kepalaSekolah}\nNIP. ${s.nipKepalaSekolah}`),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Mutasi_${cleanFilename(siswa.nama)}.docx`);
}

// ============================================================
// 5. LEGGER NILAI — PDF (Landscape), WORD (.docx Landscape), EXCEL (.xlsx)
// ============================================================
export function exportLeggerPdf(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  modePeringkat: boolean
) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const rombel = data.sekolah.namaRombel[kelasKey] || getKelasInfo(kelasKey).romawi;
  const rows = computeLeggerRows(data, kelasKey, semester);
  const displayRows = modePeringkat ? [...rows].sort((a, b) => a.peringkat - b.peringkat) : rows;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    `LEGGER NILAI ${modePeringkat ? '(PERINGKAT) ' : ''}KELAS ${rombel} — SEMESTER ${semester} T.A. ${data.sekolah.tahunAjaran}`,
    148.5,
    13,
    { align: 'center' }
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`${data.sekolah.namaSekolah} (NPSN: ${data.sekolah.npsn})`, 148.5, 18.5, { align: 'center' });

  const head = [
    [
      'No',
      'Nama Peserta Didik',
      ...data.mapel.map((m) => m.singkatan || m.nama.slice(0, 6)),
      'Jml',
      'Rata',
      'S',
      'I',
      'A',
      'Ekstra',
      modePeringkat ? 'Rank' : 'Status',
      'Ket.',
    ],
  ];

  const body = displayRows.map((r, i) => [
    String(i + 1),
    r.siswa.nama,
    ...data.mapel.map((m) => (r.nilaiPerMapel[m.id] !== null ? String(r.nilaiPerMapel[m.id]) : '-')),
    String(r.jumlah),
    String(r.rataRata),
    String(r.absensi.sakit),
    String(r.absensi.izin),
    String(r.absensi.alpha),
    r.ekstraRingkas,
    modePeringkat ? `#${r.peringkat}` : r.status === 'naik' ? (kelasKey === 'kelas-6' ? 'Lulus' : 'Naik') : 'Tidak',
    r.keterangan || '-',
  ]);

  autoTable(doc, {
    startY: 23,
    head,
    body,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.6, textColor: [20, 20, 20], halign: 'center' },
    headStyles: { fillColor: [6, 95, 70], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 1: { halign: 'left', cellWidth: 42 }, [head[0].length - 3]: { halign: 'left' } },
    margin: { left: 10, right: 10 },
  });

  doc.save(`Legger_${cleanFilename(rombel)}_Sem${semester}${modePeringkat ? '_Peringkat' : ''}.pdf`);
}

export async function exportLeggerWord(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  modePeringkat: boolean
) {
  const rombel = data.sekolah.namaRombel[kelasKey] || getKelasInfo(kelasKey).romawi;
  const rows = computeLeggerRows(data, kelasKey, semester);
  const displayRows = modePeringkat ? [...rows].sort((a, b) => a.peringkat - b.peringkat) : rows;

  const headers = [
    'No',
    'Nama Peserta Didik',
    ...data.mapel.map((m) => m.singkatan || m.nama.slice(0, 6)),
    'Jml',
    'Rata',
    'S/I/A',
    modePeringkat ? 'Rank' : 'Status',
    'Keterangan',
  ];

  const doc = new Document({
    sections: [
      {
        properties: { page: { size: { orientation: PageOrientation.LANDSCAPE } } },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: `LEGGER NILAI KELAS ${rombel} — SEMESTER ${semester} T.A. ${data.sekolah.tahunAjaran}`,
                bold: true,
                size: 24,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [new TextRun({ text: data.sekolah.namaSekolah, size: 20, font: 'Calibri' })],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: headers.map((h) => cell(h, { bold: true, align: AlignmentType.CENTER, shade: 'D1FAE5' })),
              }),
              ...displayRows.map(
                (r, i) =>
                  new TableRow({
                    children: [
                      cell(String(i + 1), { align: AlignmentType.CENTER }),
                      cell(r.siswa.nama),
                      ...data.mapel.map((m) =>
                        cell(r.nilaiPerMapel[m.id] !== null ? String(r.nilaiPerMapel[m.id]) : '-', { align: AlignmentType.CENTER })
                      ),
                      cell(String(r.jumlah), { bold: true, align: AlignmentType.CENTER }),
                      cell(String(r.rataRata), { bold: true, align: AlignmentType.CENTER }),
                      cell(`${r.absensi.sakit}/${r.absensi.izin}/${r.absensi.alpha}`, { align: AlignmentType.CENTER }),
                      cell(
                        modePeringkat ? `#${r.peringkat}` : r.status === 'naik' ? (kelasKey === 'kelas-6' ? 'Lulus' : 'Naik') : 'Tidak',
                        { align: AlignmentType.CENTER }
                      ),
                      cell(r.keterangan || '-'),
                    ],
                  })
              ),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Legger_${cleanFilename(rombel)}_Sem${semester}${modePeringkat ? '_Peringkat' : ''}.docx`);
}

export function exportLeggerExcel(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  modePeringkat: boolean
) {
  const rombel = data.sekolah.namaRombel[kelasKey] || getKelasInfo(kelasKey).romawi;
  const rows = computeLeggerRows(data, kelasKey, semester);
  const displayRows = modePeringkat ? [...rows].sort((a, b) => a.peringkat - b.peringkat) : rows;

  const sheetData = displayRows.map((r, i) => {
    const obj: Record<string, string | number> = {
      No: i + 1,
      NIS: r.siswa.nis,
      'Nama Peserta Didik': r.siswa.nama,
    };
    data.mapel.forEach((m) => {
      obj[m.singkatan || m.nama] = r.nilaiPerMapel[m.id] ?? '';
    });
    obj['Jumlah'] = r.jumlah;
    obj['Rata-rata'] = r.rataRata;
    obj['Sakit'] = r.absensi.sakit;
    obj['Izin'] = r.absensi.izin;
    obj['Alpha'] = r.absensi.alpha;
    obj['Ekstrakurikuler'] = r.ekstraRingkas;
    obj['Peringkat'] = r.peringkat;
    obj['Status'] = r.status === 'naik' ? (kelasKey === 'kelas-6' ? 'Lulus' : 'Naik Kelas') : 'Tidak Naik';
    obj['Keterangan'] = r.keterangan;
    return obj;
  });

  const ws = XLSX.utils.json_to_sheet(sheetData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Legger');
  XLSX.writeFile(wb, `Legger_${cleanFilename(rombel)}_Sem${semester}.xlsx`);
}

// ============================================================
// 6. LAPORAN KOKURIKULER — PDF & WORD
// ============================================================
export function exportKokuPdf(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  koku: Kokurikuler,
  siswaList: Siswa[]
) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const bucket = data.nilaiKoku?.[kelasKey]?.[semester]?.[koku.id];
  const labels = bucket?.predikatLabel || DEFAULT_KOKU_PREDIKAT;
  const dims = koku.dimensiIds
    .map((id) => data.dimensiMaster.find((d) => d.id === id))
    .filter(Boolean);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`LAPORAN KOKURIKULER: ${koku.nama.toUpperCase()}`, 148.5, 14, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`${data.sekolah.namaSekolah} — Kelas ${data.sekolah.namaRombel[kelasKey]} — Semester ${semester}`, 148.5, 20, { align: 'center' });

  const head = [['No', 'Nama Siswa', ...dims.map((d) => d!.nama), 'Deskripsi Capaian']];
  const body = siswaList.map((s, i) => {
    const sc = bucket?.scores?.[s.id] || {};
    const desc = dims
      .map((d) => {
        const k = sc[d!.id];
        if (!k) return '';
        return `Capaian ${labels[k as keyof typeof labels] || k} dalam ${d!.nama}.`;
      })
      .filter(Boolean)
      .join(' ');
    return [String(i + 1), s.nama, ...dims.map((d) => sc[d!.id] || '-'), desc || '-'];
  });

  autoTable(doc, {
    startY: 25,
    head,
    body,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2, textColor: [20, 20, 20] },
    headStyles: { fillColor: [6, 95, 70], textColor: [255, 255, 255] },
    margin: { left: 10, right: 10 },
  });

  doc.save(`Laporan_Koku_${cleanFilename(koku.nama)}.pdf`);
}

export async function exportKokuWord(
  data: EraporData,
  kelasKey: KelasKey,
  semester: SemesterKey,
  koku: Kokurikuler,
  siswaList: Siswa[]
) {
  const bucket = data.nilaiKoku?.[kelasKey]?.[semester]?.[koku.id];
  const labels = bucket?.predikatLabel || DEFAULT_KOKU_PREDIKAT;
  const dims = koku.dimensiIds
    .map((id) => data.dimensiMaster.find((d) => d.id === id))
    .filter(Boolean);

  const doc = new Document({
    sections: [
      {
        properties: { page: { size: { orientation: PageOrientation.LANDSCAPE } } },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: `LAPORAN KOKURIKULER: ${koku.nama}`, bold: true, size: 24, font: 'Calibri' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [new TextRun({ text: `${data.sekolah.namaSekolah} — Kelas ${data.sekolah.namaRombel[kelasKey]}`, size: 20, font: 'Calibri' })],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  cell('No', { bold: true, shade: 'D1FAE5', align: AlignmentType.CENTER }),
                  cell('Nama Siswa', { bold: true, shade: 'D1FAE5' }),
                  ...dims.map((d) => cell(d!.nama, { bold: true, shade: 'D1FAE5', align: AlignmentType.CENTER })),
                  cell('Deskripsi Capaian', { bold: true, shade: 'D1FAE5' }),
                ],
              }),
              ...siswaList.map((s, i) => {
                const sc = bucket?.scores?.[s.id] || {};
                const desc = dims
                  .map((d) => {
                    const k = sc[d!.id];
                    return k ? `Capaian ${labels[k as keyof typeof labels] || k} dalam ${d!.nama}.` : '';
                  })
                  .filter(Boolean)
                  .join(' ');
                return new TableRow({
                  children: [
                    cell(String(i + 1), { align: AlignmentType.CENTER }),
                    cell(s.nama),
                    ...dims.map((d) => cell(sc[d!.id] || '-', { align: AlignmentType.CENTER })),
                    cell(desc || '-'),
                  ],
                });
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Laporan_Koku_${cleanFilename(koku.nama)}.docx`);
}
