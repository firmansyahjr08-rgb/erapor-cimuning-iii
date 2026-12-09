import React, { useEffect, useRef, useState } from 'react';

type Pose = 'run' | 'idle' | 'wave' | 'jump';

interface MascotState {
  x: number; // percentage 6..88
  facing: 1 | -1; // 1 = right, -1 = left
  pose: Pose;
  bubble: string;
  durationMs: number;
}

type DaySlot = 'pagi' | 'siang' | 'sore' | 'malam';

function getDaySlot(now: Date): DaySlot {
  const mins = now.getHours() * 60 + now.getMinutes();
  if (mins >= 5 * 60 && mins < 11 * 60) return 'pagi';
  if (mins >= 11 * 60 && mins < 15 * 60) return 'siang';
  if (mins >= 15 * 60 && mins < 18 * 60 + 30) return 'sore';
  return 'malam';
}

function formatJam(now: Date): string {
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}.${mm}`;
}

// Universal funny SD dialogues valid at any hour
const RANDOM_CHAT_PAIRS: Array<[string, string]> = [
  ['SDN CIMUNING III...', 'Hebaaaat !!!!'],
  ['Semangat Pak/Bu Guru!', 'E-Rapor siap nih!'],
  ['Nilai aku bagus ya?', 'Pasti juara dong!'],
  ['Halo semuanya!', 'Semangat terus ya!'],
  ['PR Matematika udah?', 'Udah dong, gampang!'],
  ['Hari ini pelajaran apa?', 'IPA sama Bahasa Sunda!'],
  ['Tas kamu berat banget!', 'Banyak buku cerita nih!'],
  ['Eh pensilku ketinggalan!', 'Nih pinjem punya aku!'],
  ['Siapa piket hari ini?', 'Aku! Kelas udah bersih!'],
  ['Nanti ekskul Pramuka ya?', 'Siap, seru banget tuh!'],
  ['Aku hafal perkalian lho!', 'Wah keren, ajarin dong!'],
  ['Rapor semester ini siap?', 'Beresss, cepat & rapi!'],
  ['Jangan lupa senyum hari ini!', 'Siap, senyum paling manis!'],
  ['Buku gambarnya lucu!', 'Makasih, aku gambar sekolah!'],
  ['Semangat input nilainya!', 'Pak/Bu Guru terbaik!'],
  ['Cimuning III selalu juara!', 'Maju, Cerdas & Berprestasi!'],
  ['Eh penghapusku hilang!', 'Coba cek di kolong meja!'],
  ['Kok kamu nyengir terus?', 'Habis dapat bintang 5!'],
  ['Siapa paling rajin?', 'Semua murid Cimuning III!'],
  ['Bekalmu hari ini apa?', 'Nugget sama telur dadar!'],
  ['Eh dasiku miring gak?', 'Aman, udah ganteng kok!'],
  ['Sepatumu baru ya?', 'Hehe iya, masih mengkilap!'],
  ['Kamu bawa penggaris gak?', 'Bawa nih, yang 30 cm!'],
  ['Tebak 7 kali 8 berapa?', '56 dong, gampang banget!'],
  ['Pelajaran favoritmu apa?', 'PJOK sama Seni Budaya!'],
  ['Awas jangan lari di koridor!', 'Siap, jalan pelan-pelan!'],
  ['Botol minummu lucu banget!', 'Biar rajin minum air putih!'],
  ['Nanti main petak umpet yuk!', 'Ayoo, aku yang jaga dulu!'],
  ['Kamu duduk di bangku mana?', 'Baris depan biar fokus!'],
  ['Papan tulisnya udah bersih?', 'Udah kinclong banget!'],
  ['Pak/Bu Guru hari ini keren!', 'Setuju, ramah banget lagi!'],
  ['Eh buku paketku kebawa dua!', 'Wkwk pantas tasmu berat!'],
  ['Kamu bisa bahasa Sunda?', 'Tiasa atuh, kumaha damang?'],
  ['Damang alhamdulillah!', 'Wih pinter banget sih!'],
  ['Jangan lupa cuci tangan ya!', 'Siap, biar selalu sehat!'],
  ['Kapan kita lomba cerdas cermat?', 'Yuk latihan dari sekarang!'],
  ['Eh bolpenku tintanya habis!', 'Tenang, aku bawa cadangan!'],
  ['Cita-citamu mau jadi apa?', 'Jadi dokter biar bantu orang!'],
  ['Kalau aku mau jadi guru!', 'Wah mulia banget tuh!'],
  ['Suaramu bagus pas nyanyi!', 'Makasih, nanti latihan lagi!'],
  ['Eh kucing sekolah lagi tidur!', 'Jangan diganggu, lucu banget!'],
  ['Tanaman kelas udah disiram?', 'Udah seger semuanya!'],
  ['Lagu Indonesia Raya siap?', 'Siap, nyanyi yang lantang!'],
  ['Jangan buang sampah sembarangan!', 'Masukin tempat sampah ya!'],
  ['Kapur sama spidol masih ada?', 'Lengkap di meja guru!'],
  ['Eh aku habis baca buku seru!', 'Pinjem dong habis ini!'],
  ['Tebak ibukota Jawa Barat?', 'Bandung dong, masa lupa!'],
  ['Kalau sekolah kita di mana?', 'Kota Bekasi, Cimuning!'],
  ['Keren banget SDN Cimuning III!', 'Sekolah kebanggaan kita!'],
  ['Jangan ngantuk pas belajar!', 'Ayo tepuk semangat dulu!'],
  ['Tepuk semangat... SE!', 'MA... NGAT... SEMANGAT!'],
  ['Pak/Bu Guru semangat terus!', 'Terima kasih ilmunya ya!'],
];

const RANDOM_CHASE_LINES: Array<[string, string]> = [
  ['Ayo kejar aku!', 'Tungguin dong!'],
  ['Haha kena deh!', 'Wlee gak kena!'],
  ['Lomba lari yuk!', 'Siapa takut!'],
  ['Wusss cepat banget!', 'Awas kesandung ya!'],
  ['Tangkap kalau bisa!', 'Sini jangan kabur!'],
  ['Ayo balapan ke kelas!', 'Aku pasti menang!'],
  ['Hehe aku duluan!', 'Tungguin bareng dong!'],
  ['Lari kayak superhero!', 'Wusss aku menyusul!'],
  ['Jangan kenceng-kenceng!', 'Haha ayo kejar lagi!'],
  ['Eh topiku hampir jatuh!', 'Pegangin dong wkwk!'],
  ['Ayo pemanasan PJOK!', 'Siap, lari santai!'],
  ['Dikit lagi ketangkap!', 'Gak bakal kena wlee!'],
  ['Putar balik cepat!', 'Eh kok jago banget sih!'],
  ['Olahraga biar sehat!', 'Betul, kuat terus!'],
  ['Awas ada garis finish!', 'Yeay aku duluan!'],
];

const RANDOM_JOY_LINES: Array<[string, string]> = [
  ['SDN CIMUNING III...', 'Hebaaaat !!!!'],
  ['Yeay! Semangat!', 'Asyik banget!'],
  ['Horeee dapat nilai 100!', 'Keren banget sih!'],
  ['Belajar itu seru!', 'Setuju banget!'],
  ['Kelas kita paling kompak!', 'Juara terus!'],
  ['Semangat Pak/Bu Guru!', 'Kami sayang Guru!'],
  ['Horeee hari ini ceria!', 'Senyum terus yuk!'],
  ['Yey bintang lima lagi!', 'Mantap jiwa!'],
  ['Cimuning III Maju!', 'Cerdas & Berkarakter!'],
  ['Lompat tinggi-tinggi!', 'Wih tinggi banget!'],
  ['Asyik bentar lagi main!', 'Jangan lupa belajar ya!'],
  ['Sukses selalu semuanya!', 'Aamiin, semangat!'],
];

function getTimeSyncedChats(now: Date): Array<[string, string]> {
  const mins = now.getHours() * 60 + now.getMinutes();
  const jam = formatJam(now);
  const slot = getDaySlot(now);

  // Special exact-schedule windows:
  if (mins >= 11 * 60 + 30 && mins < 12 * 60) {
    return [
      [`Udah jam ${jam}, mau istirahat!`, 'Asyik, bentar lagi jam 12!'],
      ['Sebentar lagi jam istirahat!', 'Siap-siap makan siang yuk!'],
    ];
  }
  if (mins >= 12 * 60 && mins <= 13 * 60 + 30) {
    return [
      [`Udah jam ${jam}, waktunya istirahat!`, 'Jangan lupa makan siang ya!'],
      ['Pak/Bu Guru istirahat dulu!', 'Ke kantin yuk, udah siang!'],
    ];
  }
  if (mins >= 15 * 60 + 30 && mins < 16 * 60) {
    return [
      [`Udah jam ${jam}, mau jam pulang!`, 'Yuk beres-beres dulu!'],
      ['Sebentar lagi jam 4 sore!', 'Asyik, bentar lagi pulang!'],
    ];
  }
  if (mins >= 16 * 60 && mins <= 17 * 60 + 30) {
    return [
      [`Udah jam ${jam}, waktunya pulang!`, 'Hati-hati di jalan, Pak/Bu!'],
      ['Yeay udah sore, yuk pulang!', 'Sampai ketemu besok ya!'],
    ];
  }

  // General time-of-day synced chats:
  if (slot === 'pagi') {
    return [
      [`Masih jam ${jam} pagi, seger banget!`, 'Yuk semangat belajar!'],
      ['Tadi sarapan pakai apa?', 'Nasi goreng buatan Mama!'],
      ['Udah bel masuk belum?', 'Yuk masuk kelas!'],
      ['Tadi upacara rapi banget!', 'Iya dong, barisnya lurus!'],
      ['Pak/Bu Guru udah ngopi pagi?', 'Biar makin fokus ya!'],
    ];
  }
  if (slot === 'siang') {
    return [
      [`Udah jam ${jam} siang nih!`, 'Tetap semangat ya Pak/Bu!'],
      ['Siang-siang gini minum air yuk!', 'Biar gak dehidrasi!'],
      ['Semangat pelajaran siangnya!', 'Cimuning III pantang kendor!'],
    ];
  }
  if (slot === 'sore') {
    return [
      [`Udah jam ${jam} sore nih!`, 'Sebentar lagi selesai ya!'],
      ['Sore yang adem banget!', 'Enak buat beres-beres kelas!'],
      ['Semangat sore, Pak/Bu Guru!', 'Data E-Rapor aman tersimpan!'],
    ];
  }
  return [
    [`Udah jam ${jam} malam, Pak/Bu!`, 'Jangan lupa istirahat ya!'],
    ['Semangat lembur E-Rapornya!', 'Jangan terlalu malam ya!'],
    ['Minum air hangat dulu, Pak/Bu!', 'Biar besok pagi tetap fit!'],
  ];
}

const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;

function getDaySyncedChats(now: Date): Array<[string, string]> {
  const d = now.getDay();
  if (d === 1) {
    return [
      ['Hari Senin nih, siap upacara!', 'Baris rapi & semangat!'],
      ['Selamat hari Senin, Pak/Bu!', 'Awali pekan dengan ceria!'],
    ];
  }
  if (d === 2) {
    return [
      ['Hari Selasa makin semangat!', 'Yuk lanjut belajar seru!'],
      ['Selasa ceria di Cimuning III!', 'Siap kejar prestasi!'],
    ];
  }
  if (d === 3) {
    return [
      ['Udah hari Rabu, tengah pekan!', 'Jangan kendor semangatnya!'],
      ['Hari Rabu pakai batik keren!', 'Cimuning III selalu rapi!'],
    ];
  }
  if (d === 4) {
    return [
      ['Hari Kamis penuh prestasi!', 'Semangat belajar Bahasa Sunda!'],
      ['Kamis ceria di Cimuning III!', 'Pak/Bu Guru semangat ya!'],
    ];
  }
  if (d === 5) {
    return [
      ['Jumat berkah semuanya!', 'Siap senam & Jumat bersih!'],
      ['Asyik hari Jumat nih!', 'Sebentar lagi akhir pekan!'],
    ];
  }
  if (d === 6) {
    return [
      ['Hari Sabtu masih semangat!', 'Ada ekskul Pramuka ya?'],
      ['Selamat berakhir pekan, Pak/Bu!', 'Jangan lupa istirahat ya!'],
    ];
  }
  return [
    ['Hari Minggu kok buka E-Rapor?', 'Wah rajin banget Pak/Bu Guru!'],
    ['Selamat hari Minggu!', 'Tetap jaga kesehatan ya!'],
  ];
}

function getTimeSalutation(now: Date): string {
  const slot = getDaySlot(now);
  const hari = HARI_ID[now.getDay()];
  if (slot === 'pagi') return `Selamat pagi, hari ${hari} ceria!`;
  if (slot === 'siang') return `Selamat siang di hari ${hari}!`;
  if (slot === 'sore') return `Selamat sore di hari ${hari}!`;
  return `Selamat malam, semangat hari ${hari}!`;
}

function BoyMascotSvg({ pose }: { pose: Pose }) {
  const isRun = pose === 'run';
  const isWave = pose === 'wave';
  const isJump = pose === 'jump';

  return (
    <svg
      viewBox="0 0 100 120"
      className="w-14 h-16 sm:w-16 sm:h-[72px] overflow-visible drop-shadow-[0_4px_6px_rgba(0,0,0,0.32)]"
    >
      <ellipse
        cx="50"
        cy="114"
        rx="18"
        ry="3.5"
        fill="rgba(0,0,0,0.28)"
        className={isRun || isJump ? 'mascot-shadow' : ''}
      />

      <g className={isJump ? 'mascot-jump-bob' : isRun ? 'mascot-body-bob' : 'mascot-idle-bob'}>
        {/* School Backpack (Blue with yellow front pocket) */}
        <g>
          <rect x="23" y="52" width="16" height="25" rx="6" fill="#2563EB" stroke="#1D4ED8" strokeWidth="1.2" />
          <rect x="24" y="62" width="11" height="12" rx="3.5" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.9" />
          <path d="M27 52 Q31 46 35 52" stroke="#1D4ED8" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>

        {/* Back Arm */}
        <g
          style={{ transformOrigin: '42px 58px' }}
          className={isRun ? 'mascot-arm-back' : isJump ? 'mascot-arm-up-back' : 'mascot-arm-idle'}
        >
          <path d="M42 58 Q30 68 25 76" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M31 69 L24 78" stroke="#FFD6A5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="23" cy="80" r="4.8" fill="#FFD6A5" stroke="#E0A96D" strokeWidth="0.8" />
        </g>

        {/* Back Leg */}
        <g style={{ transformOrigin: '45px 86px' }} className={isRun ? 'mascot-leg-back' : ''}>
          <rect x="40" y="84" width="9" height="17" rx="4" fill="#FFD6A5" />
          <rect x="40" y="96" width="9" height="6" rx="2" fill="#FFFFFF" />
          <ellipse cx="47" cy="105" rx="9" ry="4.8" fill="#1F2430" />
        </g>

        {/* Front Leg */}
        <g style={{ transformOrigin: '55px 86px' }} className={isRun ? 'mascot-leg-front' : ''}>
          <rect x="51" y="84" width="9" height="17" rx="4" fill="#FFD6A5" />
          <rect x="51" y="96" width="9" height="6" rx="2" fill="#FFFFFF" />
          <ellipse cx="58" cy="105" rx="9" ry="4.8" fill="#1F2430" />
        </g>

        {/* Red SD Shorts */}
        <path
          d="M35 76 L65 76 L67 91 L52 91 L50 86 L48 91 L33 91 Z"
          fill="#E11D48"
          stroke="#9F1239"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* White SD Shirt + Backpack Strap + Red Tie */}
        <path d="M36 52 Q50 49 64 52 L66 77 L34 77 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
        <path d="M39 52 L39 74" stroke="#2563EB" strokeWidth="3.2" strokeLinecap="round" />
        <polygon points="50,53 53.5,57 52,70 50,73 48,70 46.5,57" fill="#E11D48" />
        <polygon points="48,52 52,52 51,56 49,56" fill="#BE123C" />

        {/* Head Group */}
        <g style={{ transformOrigin: '50px 48px' }} className="mascot-head-bob">
          <circle cx="31" cy="34" r="4.5" fill="#FFD6A5" />
          <circle cx="50" cy="31" r="20" fill="#FFD6A5" stroke="#E5B27C" strokeWidth="0.9" />
          <path d="M30 28 C30 14, 70 14, 70 28 C64 21, 58 25, 52 21 C46 25, 38 22, 30 28 Z" fill="#1E1E24" />
          <path d="M31 23 C33 9, 67 9, 69 23 Z" fill="#E11D48" stroke="#9F1239" strokeWidth="0.9" />
          <path d="M58 19 Q76 19 79 25 Q68 27 57 23 Z" fill="#DC2626" stroke="#9F1239" strokeWidth="0.8" />
          <g className="mascot-blink" style={{ transformOrigin: '52px 32px' }}>
            <ellipse cx="47" cy="32" rx="3.4" ry="3.8" fill="#FFFFFF" stroke="#1E1E24" strokeWidth="0.8" />
            <circle cx="48.2" cy="32" r="1.8" fill="#1E1E24" />
            <circle cx="48.8" cy="31.2" r="0.6" fill="#FFFFFF" />
            <ellipse cx="58" cy="32" rx="3.4" ry="3.8" fill="#FFFFFF" stroke="#1E1E24" strokeWidth="0.8" />
            <circle cx="59.2" cy="32" r="1.8" fill="#1E1E24" />
            <circle cx="59.8" cy="31.2" r="0.6" fill="#FFFFFF" />
          </g>
          <ellipse cx="40" cy="38" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="63" cy="38" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.65" />
          <path d="M47 39 Q53 46 59 39 Z" fill="#FB7185" stroke="#BE123C" strokeWidth="0.8" />
          <path d="M50 42 Q53 44.5 56 42" stroke="#FDBA74" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>

        {/* Front Arm */}
        <g
          style={{ transformOrigin: '58px 58px' }}
          className={
            isWave || isJump ? 'mascot-arm-wave' : isRun ? 'mascot-arm-front' : 'mascot-arm-idle'
          }
        >
          <path d="M58 58 Q70 65 75 56" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M68 62 L76 54" stroke="#FFD6A5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="77" cy="52" r="4.8" fill="#FFD6A5" stroke="#E0A96D" strokeWidth="0.8" />
        </g>
      </g>
    </svg>
  );
}

function GirlMascotSvg({ pose }: { pose: Pose }) {
  const isRun = pose === 'run';
  const isWave = pose === 'wave';
  const isJump = pose === 'jump';

  return (
    <svg
      viewBox="0 0 100 120"
      className="w-14 h-16 sm:w-16 sm:h-[72px] overflow-visible drop-shadow-[0_4px_6px_rgba(0,0,0,0.32)]"
    >
      <ellipse
        cx="50"
        cy="114"
        rx="18"
        ry="3.5"
        fill="rgba(0,0,0,0.28)"
        className={isRun || isJump ? 'mascot-shadow' : ''}
      />

      <g
        className={isJump ? 'mascot-jump-bob' : isRun ? 'mascot-body-bob' : 'mascot-idle-bob'}
        style={{ animationDelay: '0.16s' }}
      >
        {/* School Backpack (Pastel Pink with cream pocket) */}
        <g>
          <rect x="23" y="53" width="16" height="24" rx="6" fill="#EC4899" stroke="#BE185D" strokeWidth="1.2" />
          <rect x="24" y="63" width="11" height="11" rx="3.5" fill="#FDE68A" stroke="#D97706" strokeWidth="0.9" />
          <path d="M27 53 Q31 47 35 53" stroke="#BE185D" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>

        {/* Back Arm */}
        <g
          style={{ transformOrigin: '42px 58px', animationDelay: '0.16s' }}
          className={isRun ? 'mascot-arm-back' : isJump ? 'mascot-arm-up-back' : 'mascot-arm-idle'}
        >
          <path d="M42 58 Q30 68 25 76" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M31 69 L24 78" stroke="#FFD6A5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="23" cy="80" r="4.8" fill="#FFD6A5" stroke="#E0A96D" strokeWidth="0.8" />
        </g>

        {/* Back Leg */}
        <g style={{ transformOrigin: '45px 86px', animationDelay: '0.16s' }} className={isRun ? 'mascot-leg-back' : ''}>
          <rect x="40" y="84" width="8.5" height="17" rx="4" fill="#FFD6A5" />
          <rect x="40" y="96" width="8.5" height="6" rx="2" fill="#FFFFFF" />
          <ellipse cx="47" cy="105" rx="9" ry="4.8" fill="#1F2430" />
        </g>

        {/* Front Leg */}
        <g style={{ transformOrigin: '55px 86px', animationDelay: '0.16s' }} className={isRun ? 'mascot-leg-front' : ''}>
          <rect x="51" y="84" width="8.5" height="17" rx="4" fill="#FFD6A5" />
          <rect x="51" y="96" width="8.5" height="6" rx="2" fill="#FFFFFF" />
          <ellipse cx="58" cy="105" rx="9" ry="4.8" fill="#1F2430" />
        </g>

        {/* Red SD Skirt */}
        <path
          d="M35 75 L65 75 L70 93 Q50 96 30 93 Z"
          fill="#E11D48"
          stroke="#9F1239"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* White SD Shirt + Backpack Strap + Pocket + Red Tie */}
        <path d="M36 52 Q50 49 64 52 L66 76 L34 76 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
        <path d="M39 52 L39 74" stroke="#EC4899" strokeWidth="3.2" strokeLinecap="round" />
        <rect x="55" y="59" width="6.5" height="7" rx="1" fill="none" stroke="#64748B" strokeWidth="1" />
        <polygon points="48,53 51.5,57 50,70 48,73 46,70 44.5,57" fill="#E11D48" />
        <polygon points="46,52 50,52 49,56 47,56" fill="#BE123C" />

        {/* Head Group */}
        <g style={{ transformOrigin: '50px 48px', animationDelay: '0.16s' }} className="mascot-head-bob">
          <path
            d="M25 36 C24 9, 76 9, 75 36 C76 48, 70 55, 62 53 L38 53 C30 55, 24 48, 25 36 Z"
            fill="#1C1917"
          />
          <ellipse cx="24" cy="34" rx="7" ry="10" transform="rotate(18 24 34)" fill="#1C1917" />
          <circle cx="52" cy="35" r="17" fill="#FFD6A5" stroke="#E5B27C" strokeWidth="0.9" />
          <path
            d="M27 33 C27 10, 74 10, 73 31 C68 23, 60 21, 52 24 C45 27, 36 25, 32 34 Z"
            fill="#1C1917"
          />
          <path d="M31 28 Q29 41 35 48 Q38 41 36 31 Z" fill="#1C1917" />
          <path d="M68 27 Q72 38 68 46 Q64 40 66 30 Z" fill="#1C1917" />
          <circle cx="31" cy="23" r="4" fill="#F43F5E" />
          <circle cx="36" cy="20" r="3.2" fill="#FB7185" />
          <circle cx="33.5" cy="21.5" r="1.6" fill="#FFE4E6" />
          <g className="mascot-blink" style={{ transformOrigin: '54px 35px', animationDelay: '1.1s' }}>
            <ellipse cx="49" cy="35" rx="3.3" ry="3.7" fill="#FFFFFF" stroke="#1E1E24" strokeWidth="0.8" />
            <circle cx="50.2" cy="35" r="1.8" fill="#1E1E24" />
            <circle cx="50.8" cy="34.2" r="0.6" fill="#FFFFFF" />
            <ellipse cx="60" cy="35" rx="3.3" ry="3.7" fill="#FFFFFF" stroke="#1E1E24" strokeWidth="0.8" />
            <circle cx="61.2" cy="35" r="1.8" fill="#1E1E24" />
            <circle cx="61.8" cy="34.2" r="0.6" fill="#FFFFFF" />
          </g>
          <ellipse cx="42" cy="41" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="65" cy="41" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.7" />
          <path d="M49 42 Q55 48 61 42 Z" fill="#FB7185" stroke="#BE123C" strokeWidth="0.8" />
          <path d="M52 44.5 Q55 47 58 44.5" stroke="#FDBA74" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </g>

        {/* Front Arm */}
        <g
          style={{ transformOrigin: '58px 58px', animationDelay: '0.16s' }}
          className={
            isWave || isJump ? 'mascot-arm-wave' : isRun ? 'mascot-arm-front' : 'mascot-arm-idle'
          }
        >
          <path d="M58 58 Q70 65 75 56" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M68 62 L76 54" stroke="#FFD6A5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="77" cy="52" r="4.8" fill="#FFD6A5" stroke="#E0A96D" strokeWidth="0.8" />
        </g>
      </g>
    </svg>
  );
}

function SpeechBubble({ text }: { text: string }) {
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (!text) {
      setTyping(false);
      return;
    }
    setTyping(true);
    const t = window.setTimeout(() => setTyping(false), 520);
    return () => clearTimeout(t);
  }, [text]);

  if (!text) return null;
  return (
    <div className="absolute bottom-[calc(100%-2px)] left-1/2 -translate-x-1/2 whitespace-nowrap z-30 pointer-events-none">
      <div
        key={typing ? 'typing' : text}
        className="relative animate-bubble-pop rounded-full bg-white/86 backdrop-blur-md border border-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#141418] shadow-[0_6px_16px_-4px_rgba(20,30,65,0.28)]"
      >
        {typing ? (
          <span className="inline-flex items-center gap-1 py-0.5 px-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3A6DF0] animate-typing-dot" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#3A6DF0] animate-typing-dot" style={{ animationDelay: '0.16s' }} />
            <span className="h-1.5 w-1.5 rounded-full bg-[#3A6DF0] animate-typing-dot" style={{ animationDelay: '0.32s' }} />
          </span>
        ) : (
          text
        )}
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-2 rotate-45 bg-white/88 border-r border-b border-white/90" />
      </div>
    </div>
  );
}

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

function createShufflePicker<T>(items: T[]) {
  let bag: T[] = [];
  return (extra: T[] = []): T => {
    if (extra.length > 0 && Math.random() < 0.35) {
      return pick(extra);
    }
    if (bag.length === 0) {
      bag = [...items];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    return bag.pop() as T;
  };
}

export const RunningMascots: React.FC<{ now: Date }> = ({ now }) => {
  const nowRef = useRef<Date>(now);
  nowRef.current = now;

  const [boy, setBoy] = useState<MascotState>({
    x: 20,
    facing: 1,
    pose: 'wave',
    bubble: 'Halo Bu Guru & Pak Guru!',
    durationMs: 900,
  });
  const [girl, setGirl] = useState<MascotState>({
    x: 72,
    facing: -1,
    pose: 'idle',
    bubble: '',
    durationMs: 900,
  });

  useEffect(() => {
    let timers: number[] = [];
    let cancelled = false;

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timers.push(id);
    };

    let currentBoyX = 20;
    let currentGirlX = 72;
    let lastScene = -1;
    const nextChat = createShufflePicker(RANDOM_CHAT_PAIRS);
    const nextChase = createShufflePicker(RANDOM_CHASE_LINES);
    const nextJoy = createShufflePicker(RANDOM_JOY_LINES);

    const runNextScene = () => {
      if (cancelled) return;
      // Pick a random scene different from the previous one
      const scenes = [0, 1, 2, 3]; // 0=chat, 1=chase-right, 2=chase-left, 3=joy-play
      const pool = scenes.filter((s) => s !== lastScene);
      const scene = pick(pool);
      lastScene = scene;

      if (scene === 0) {
        // SCENE: Meet up at a random spot and chat with sequential pop-up bubbles!
        const meetX = randBetween(26, 66);
        const boyTarget = Math.max(8, meetX - 6);
        const girlTarget = Math.min(86, meetX + 6);
        const boyDist = Math.abs(boyTarget - currentBoyX);
        const girlDist = Math.abs(girlTarget - currentGirlX);
        const walkMs = Math.max(1200, Math.min(2800, Math.max(boyDist, girlDist) * 42));

        setBoy({
          x: boyTarget,
          facing: boyTarget >= currentBoyX ? 1 : -1,
          pose: 'run',
          bubble: '',
          durationMs: walkMs,
        });
        setGirl({
          x: girlTarget,
          facing: girlTarget >= currentGirlX ? 1 : -1,
          pose: 'run',
          bubble: '',
          durationMs: walkMs,
        });
        currentBoyX = boyTarget;
        currentGirlX = girlTarget;

        const [line1, line2] = nextChat([
          ...getTimeSyncedChats(nowRef.current),
          ...getDaySyncedChats(nowRef.current),
        ]);
        schedule(() => {
          setBoy((b) => ({ ...b, facing: 1, pose: 'wave', bubble: line1, durationMs: 300 }));
          setGirl((g) => ({ ...g, facing: -1, pose: 'idle', bubble: '', durationMs: 300 }));
        }, walkMs + 150);

        schedule(() => {
          setBoy((b) => ({ ...b, pose: 'idle', bubble: '' }));
          setGirl((g) => ({ ...g, pose: 'wave', bubble: line2 }));
        }, walkMs + 3350);

        schedule(() => {
          setGirl((g) => ({ ...g, bubble: '' }));
          runNextScene();
        }, walkMs + 6650);
      } else if (scene === 1) {
        // SCENE: Boy chases Girl playfully to the right!
        const [lineA, lineB] = nextChase();
        const targetRight = randBetween(72, 86);
        const chaseMs = 2700;

        setGirl({
          x: targetRight,
          facing: 1,
          pose: 'run',
          bubble: lineA,
          durationMs: chaseMs,
        });
        setBoy({
          x: Math.max(8, targetRight - 13),
          facing: 1,
          pose: 'run',
          bubble: lineB,
          durationMs: chaseMs + 300,
        });
        currentGirlX = targetRight;
        currentBoyX = Math.max(8, targetRight - 13);

        schedule(() => {
          setBoy((b) => ({ ...b, pose: 'idle', bubble: '' }));
          setGirl((g) => ({ ...g, facing: -1, pose: 'wave', bubble: 'Hehe! 😄' }));
        }, chaseMs + 350);

        schedule(() => {
          setGirl((g) => ({ ...g, bubble: '' }));
          runNextScene();
        }, chaseMs + 2800);
      } else if (scene === 2) {
        // SCENE: Girl chases Boy playfully to the left!
        const [lineA, lineB] = nextChase();
        const targetLeft = randBetween(8, 22);
        const chaseMs = 2700;

        setBoy({
          x: targetLeft,
          facing: -1,
          pose: 'run',
          bubble: lineA,
          durationMs: chaseMs,
        });
        setGirl({
          x: Math.min(86, targetLeft + 13),
          facing: -1,
          pose: 'run',
          bubble: lineB,
          durationMs: chaseMs + 300,
        });
        currentBoyX = targetLeft;
        currentGirlX = Math.min(86, targetLeft + 13);

        schedule(() => {
          setGirl((g) => ({ ...g, pose: 'idle', bubble: '' }));
          setBoy((b) => ({ ...b, facing: 1, pose: 'wave', bubble: 'Haha! 😆' }));
        }, chaseMs + 350);

        schedule(() => {
          setBoy((b) => ({ ...b, bubble: '' }));
          runNextScene();
        }, chaseMs + 2800);
      } else {
        // SCENE: Random wander + jump for joy together!
        const bSpot = randBetween(14, 42);
        const gSpot = randBetween(54, 82);
        const walkMs = 2000;
        const [j1, j2] = nextJoy();

        setBoy({
          x: bSpot,
          facing: bSpot >= currentBoyX ? 1 : -1,
          pose: 'run',
          bubble: '',
          durationMs: walkMs,
        });
        setGirl({
          x: gSpot,
          facing: gSpot >= currentGirlX ? 1 : -1,
          pose: 'run',
          bubble: '',
          durationMs: walkMs,
        });
        currentBoyX = bSpot;
        currentGirlX = gSpot;

        schedule(() => {
          setBoy((b) => ({ ...b, facing: 1, pose: 'jump', bubble: j1 }));
          setGirl((g) => ({ ...g, facing: -1, pose: 'jump', bubble: j2 }));
        }, walkMs + 100);

        schedule(() => {
          setBoy((b) => ({ ...b, pose: 'idle', bubble: '' }));
          setGirl((g) => ({ ...g, pose: 'idle', bubble: '' }));
          runNextScene();
        }, walkMs + 3500);
      }
    };

    // Opening sequence with comfortable reading pauses:
    // 1) "Halo Bu Guru & Pak Guru!" (0s - 2.8s)
    // 2) "Selamat pagi/siang/sore, semangat ya!" (2.8s - 5.6s)
    // 3) Yel-yel: "SDN CIMUNING III..." -> "Hebaaaat !!!!" (5.6s - 9.0s)
    // 4) Enter endless random playful scenes
    schedule(() => {
      setBoy((b) => ({ ...b, pose: 'idle', bubble: '' }));
      setGirl((g) => ({ ...g, pose: 'wave', bubble: getTimeSalutation(nowRef.current) }));
    }, 2800);

    schedule(() => {
      setBoy((b) => ({ ...b, pose: 'jump', bubble: 'SDN CIMUNING III...' }));
      setGirl((g) => ({ ...g, pose: 'idle', bubble: '' }));
    }, 5600);

    schedule(() => {
      setGirl((g) => ({ ...g, pose: 'jump', bubble: 'Hebaaaat !!!!' }));
    }, 6700);

    schedule(() => {
      setBoy((b) => ({ ...b, pose: 'idle', bubble: '' }));
      setGirl((g) => ({ ...g, pose: 'idle', bubble: '' }));
      runNextScene();
    }, 9500);

    return () => {
      cancelled = true;
      timers.forEach((id) => clearTimeout(id));
    };
  }, []);

  return (
    <div
      className="pointer-events-none select-none absolute -top-[58px] sm:-top-[66px] inset-x-0 h-16 sm:h-[72px] z-20 overflow-visible"
      aria-hidden="true"
    >
      {/* Articulated Boy with Blue Backpack + Pop-up Bubble */}
      <div
        className="absolute bottom-0 w-14 sm:w-16"
        style={{
          left: `${boy.x}%`,
          transition: `left ${boy.durationMs}ms cubic-bezier(0.35, 0.05, 0.25, 1)`,
        }}
      >
        <SpeechBubble text={boy.bubble} />
        <div
          className="w-full h-full flex items-end justify-center transition-transform duration-150"
          style={{ transform: `scaleX(${boy.facing})` }}
        >
          <BoyMascotSvg pose={boy.pose} />
        </div>
      </div>

      {/* Articulated Girl with Pink Backpack + Pop-up Bubble */}
      <div
        className="absolute bottom-0 w-14 sm:w-16"
        style={{
          left: `${girl.x}%`,
          transition: `left ${girl.durationMs}ms cubic-bezier(0.35, 0.05, 0.25, 1)`,
        }}
      >
        <SpeechBubble text={girl.bubble} />
        <div
          className="w-full h-full flex items-end justify-center transition-transform duration-150"
          style={{ transform: `scaleX(${girl.facing})` }}
        >
          <GirlMascotSvg pose={girl.pose} />
        </div>
      </div>
    </div>
  );
};
