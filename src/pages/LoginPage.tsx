import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useErapor } from '../context/EraporContext';

type AuthMode = 'login' | 'setup' | 'reset';

export const LoginPage: React.FC = () => {
  const { account, setupAccount, login, resetPassword, data } = useErapor();
  const [mode, setMode] = useState<AuthMode>(account ? 'login' : 'setup');

  const [username, setUsername] = useState(account?.username || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryQuestion, setRecoveryQuestion] = useState(
    account?.recoveryQuestion || 'Apa nama hewan peliharaan / kata rahasia Anda?'
  );
  const [recoveryAnswer, setRecoveryAnswer] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * -12;
    const ny = (e.clientY / window.innerHeight - 0.5) * -8;
    setParallax({ x: nx, y: ny });
  };

  const formattedClock = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const formattedDate = now.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim()) return setError('Username wajib diisi.');
    if (password.length < 4) return setError('Password minimal 4 karakter.');
    if (password !== confirmPassword) return setError('Konfirmasi password tidak cocok.');
    if (!recoveryAnswer.trim()) return setError('Jawaban pemulihan wajib diisi untuk fitur Reset Password.');
    setBusy(true);
    try {
      await setupAccount({ username, password, recoveryQuestion, recoveryAnswer });
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) return setError('Masukkan username dan password.');
    setBusy(true);
    try {
      const res = await login(username, password);
      if (!res.ok) setError(res.error || 'Gagal masuk.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim()) return setError('Masukkan username Anda.');
    if (!recoveryAnswer.trim()) return setError('Masukkan jawaban pemulihan atau NPSN sekolah.');
    if (password.length < 4) return setError('Password baru minimal 4 karakter.');
    if (password !== confirmPassword) return setError('Konfirmasi password baru tidak cocok.');
    setBusy(true);
    try {
      const res = await resetPassword({
        username,
        recoveryInput: recoveryAnswer,
        newPassword: password,
      });
      if (!res.ok) {
        setError(res.error || 'Reset password gagal.');
      } else {
        setPassword('');
        setConfirmPassword('');
        setRecoveryAnswer('');
        setMode('login');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between p-4 sm:p-6 bg-[#11131C]"
    >
      {/* Full-screen HD Group Photo with Smooth Parallax + Subtle Ken Burns */}
      <div
        className="absolute -inset-1.5 transition-transform duration-300 ease-out will-change-transform"
        style={{ transform: `translate3d(${parallax.x * 0.5}px, ${parallax.y * 0.5}px, 0)` }}
      >
        <img
          src="/login-bg-hd.jpg"
          alt="Keluarga Besar Guru SDN CIMUNING III"
          className="h-full w-full object-cover object-[center_46%] select-none animate-ken-burns"
        />
      </div>

      {/* Top & Bottom ONLY atmospheric vignette — middle band (teachers) stays 100% crisp & clear! */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(16, 20, 36, 0.72) 0%, rgba(16, 20, 36, 0.14) 22%, rgba(0, 0, 0, 0.02) 48%, rgba(16, 20, 36, 0.16) 72%, rgba(16, 20, 36, 0.84) 100%)',
        }}
      />

      {/* Ambient Sky-Blue & Iridescent Lavender Bokeh Orbs in Sky/Corners (zero face overlap) */}
      <div
        className="pointer-events-none absolute -top-20 left-1/4 h-72 w-72 rounded-full blur-3xl mix-blend-screen animate-float-orb"
        style={{ background: 'radial-gradient(circle, rgba(76, 195, 255, 0.45) 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full blur-3xl mix-blend-screen animate-float-orb"
        style={{
          background: 'radial-gradient(circle, rgba(138, 107, 255, 0.45) 0%, transparent 70%)',
          animationDelay: '3.5s',
        }}
      />

      {/* TOP BAR (Sky/Tree Zone — zero overlap on people) */}
      <header className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-2 lg:gap-3 animate-header-in">
        <div className="justify-self-start inline-flex items-center gap-1.5 lg:gap-2.5 rounded-full bg-[#141418]/45 backdrop-blur-xl border border-white/25 px-3 py-1.5 lg:px-4 lg:py-2 text-[10px] lg:text-xs font-semibold text-white shadow-lg whitespace-nowrap min-w-0 max-w-full">
          <span className="h-2 w-2 lg:h-2.5 lg:w-2.5 rounded-full bg-[#4CC3FF] shadow-[0_0_10px_#4CC3FF] animate-pulse shrink-0" />
          <span className="truncate">{data.sekolah.namaSekolah}</span>
          <span className="hidden lg:inline text-white/45">•</span>
          <span className="hidden lg:inline text-sky-200">NPSN {data.sekolah.npsn}</span>
        </div>

        <div className="justify-self-center inline-flex items-center rounded-full bg-[#141418]/45 backdrop-blur-xl border border-white/25 px-3.5 py-1.5 lg:px-6 lg:py-2 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.45),inset_0_1px_1.5px_rgba(255,255,255,0.28)] whitespace-nowrap">
          <h1 className="text-xs sm:text-sm lg:text-lg font-extrabold tracking-tight text-white">
            E-Rapor{' '}
            <span className="bg-gradient-to-r from-[#7DD3FC] via-[#A5B4FC] to-[#E9D5FF] bg-clip-text text-transparent">
              Digital
            </span>
          </h1>
        </div>

        <div className="justify-self-end inline-flex items-center gap-1.5 lg:gap-2 rounded-full bg-[#141418]/45 backdrop-blur-xl border border-white/25 px-3 py-1.5 lg:px-4 lg:py-2 text-[10px] lg:text-xs font-semibold text-white shadow-lg whitespace-nowrap">
          <Clock className="h-3 w-3 lg:h-3.5 lg:w-3.5 text-sky-300 shrink-0" />
          <span>{formattedDate}</span>
          <span className="text-white/40">•</span>
          <span className="font-bold text-indigo-200 tabular-nums">{formattedClock}</span>
        </div>
      </header>

      {/* MIDDLE ZONE — 100% OPEN & UNOBSTRUCTED FOR ALL 17 TEACHERS */}
      <div className="relative z-10 flex-1 min-h-[260px] sm:min-h-[340px] pointer-events-none" />

      {/* BOTTOM FLOATING APPLE GLASS DOCK (Courtyard Paving Zone) */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto animate-dock-in">
        {/* Animated Liquid Glass Mascot Dots — Left (Boy) & Right (Girl) */}
        <div
          className="pointer-events-none select-none absolute -top-14 sm:-top-16 left-3 sm:left-5 z-20 mascot-float-a"
          aria-hidden="true"
        >
          <div className="relative h-14 w-14 sm:h-16 sm:w-16 flex items-center justify-center">
            {/* Orbiting glowing dots */}
            <div className="absolute -inset-2 dot-orbit-cw">
              <span className="absolute top-0 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-[#4CC3FF] shadow-[0_0_10px_#4CC3FF]" />
              <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-[#A5B4FC] shadow-[0_0_8px_#A5B4FC]" />
              <span className="absolute top-1/2 left-0 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_#ffffff]" />
            </div>
            {/* Liquid Glass bubble */}
            <div className="h-full w-full rounded-full bg-white/30 backdrop-blur-md border border-white/80 p-1.5 shadow-[0_10px_24px_-6px_rgba(30,48,95,0.35),inset_0_1.5px_2px_rgba(255,255,255,0.95)] flex items-center justify-center">
              <img
                src="/mascot-boy.png"
                alt="Maskot Siswa SDN CIMUNING III"
                className="h-full w-full object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]"
              />
            </div>
          </div>
        </div>

        <div
          className="pointer-events-none select-none absolute -top-14 sm:-top-16 right-3 sm:right-5 z-20 mascot-float-b"
          aria-hidden="true"
        >
          <div className="relative h-14 w-14 sm:h-16 sm:w-16 flex items-center justify-center">
            {/* Orbiting glowing dots */}
            <div className="absolute -inset-2 dot-orbit-ccw">
              <span className="absolute top-0 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-[#F472B6] shadow-[0_0_10px_#F472B6]" />
              <span className="absolute bottom-1 left-1 h-1.5 w-1.5 rounded-full bg-[#7DD3FC] shadow-[0_0_8px_#7DD3FC]" />
              <span className="absolute top-1/2 right-0 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_#ffffff]" />
            </div>
            {/* Liquid Glass bubble */}
            <div className="h-full w-full rounded-full bg-white/30 backdrop-blur-md border border-white/80 p-1.5 shadow-[0_10px_24px_-6px_rgba(30,48,95,0.35),inset_0_1.5px_2px_rgba(255,255,255,0.95)] flex items-center justify-center">
              <img
                src="/mascot-girl.png"
                alt="Maskot Siswi SDN CIMUNING III"
                className="h-full w-full object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]"
              />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-[2rem] px-5 py-4 sm:px-7 sm:py-5 text-zinc-900">
          {error && (
            <div className="mb-3 rounded-2xl bg-rose-50/95 border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* MODE: LOGIN — Ultra-clean single-row macOS Dock */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                {/* Brand mini */}
                <div className="flex items-center gap-3 lg:pr-2 shrink-0">
                  <div className="h-11 w-11 rounded-2xl bg-white/25 backdrop-blur-md border border-white/70 flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(30,48,95,0.22),inset_0_1.5px_2px_rgba(255,255,255,0.9)] shrink-0 p-1">
                    <img
                      src={data.sekolah.logoBase64 || '/logo-sdn-cimuning-iii.png'}
                      alt="Logo SDN CIMUNING III"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#141418] leading-tight">Masuk ke Aplikasi</div>
                    <div className="text-[11px] text-zinc-600 flex items-center gap-1 mt-0.5">
                      <ShieldCheck className="h-3 w-3 text-[#447BFF]" /> Login Lokal Offline
                    </div>
                  </div>
                </div>

                {/* Username */}
                <div className="relative flex-1">
                  <User className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    autoComplete="username"
                    className="w-full rounded-full bg-white/95 border border-white shadow-2xs pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#447BFF] focus:ring-4 focus:ring-[#447BFF]/15 transition"
                  />
                </div>

                {/* Password */}
                <div className="relative flex-1">
                  <Lock className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    autoComplete="current-password"
                    className="w-full rounded-full bg-white/95 border border-white shadow-2xs pl-10 pr-10 py-2.5 text-sm outline-none focus:border-[#447BFF] focus:ring-4 focus:ring-[#447BFF]/15 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {/* Submit Pill */}
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-shimmer inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-bold px-7 py-2.5 text-sm shadow-[0_10px_24px_-8px_rgba(68,123,255,0.55)] transition active:scale-[0.98] disabled:opacity-60 shrink-0 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#7DD3FC]" />
                  {busy ? 'Masuk...' : 'Masuk'}
                </button>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-2 pt-1.5 border-t border-zinc-900/10 text-[11px] text-zinc-600">
                <div className="flex flex-col items-start gap-1">
                  <span>{data.sekolah.kurikulum || 'Kurikulum Merdeka'} • Kelas 1–6 • Tersimpan aman di komputer masing-masing</span>
                  <span className="watermark-glow inline-flex items-center gap-1 rounded-full bg-white/25 backdrop-blur-md border border-white/65 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-zinc-700/90 select-none">
                    <span className="h-1 w-1 rounded-full bg-gradient-to-r from-[#4CC3FF] to-[#8A6BFF] shadow-[0_0_6px_#4CC3FF]" />
                    V.1 • FirmansyahF
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setPassword('');
                    setConfirmPassword('');
                    setMode('reset');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/30 hover:bg-white/50 backdrop-blur-md border border-white/75 px-3.5 py-1 text-[11px] font-semibold text-[#2563EB] hover:text-[#1D4ED8] shadow-[0_4px_12px_-4px_rgba(30,48,95,0.2),inset_0_1px_1.5px_rgba(255,255,255,0.9)] transition cursor-pointer"
                >
                  <KeyRound className="h-3 w-3" /> Lupa / Reset Password?
                </button>
              </div>
            </form>
          )}

          {/* MODE: FIRST-TIME SETUP — Compact 2-row Glass Dock */}
          {mode === 'setup' && (
            <form onSubmit={handleSetup} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-white/25 backdrop-blur-md border border-white/70 flex items-center justify-center shadow-[0_6px_14px_-5px_rgba(30,48,95,0.2),inset_0_1px_1.5px_rgba(255,255,255,0.9)] p-1">
                    <img
                      src={data.sekolah.logoBase64 || '/logo-sdn-cimuning-iii.png'}
                      alt="Logo SDN CIMUNING III"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-zinc-900">Buat Akun Lokal (Setup Pertama Kali)</div>
                    <div className="text-[11px] text-zinc-600">Tersimpan terenkripsi di komputer ini — 100% offline</div>
                  </div>
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPwd}
                    onChange={(e) => setShowPwd(e.target.checked)}
                    className="rounded accent-[#447BFF]"
                  />
                  Tampilkan password
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <div className="relative">
                  <User className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username baru"
                    className="w-full rounded-full bg-white/95 border border-zinc-200 pl-9 pr-3 py-2 text-xs outline-none focus:border-[#447BFF]"
                  />
                </div>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 4)"
                  className="w-full rounded-full bg-white/95 border border-zinc-200 px-3.5 py-2 text-xs outline-none focus:border-[#447BFF]"
                />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  className="w-full rounded-full bg-white/95 border border-zinc-200 px-3.5 py-2 text-xs outline-none focus:border-[#447BFF]"
                />
                <div className="relative">
                  <KeyRound className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={recoveryAnswer}
                    onChange={(e) => setRecoveryAnswer(e.target.value)}
                    placeholder="Kata rahasia pemulihan"
                    title={recoveryQuestion}
                    className="w-full rounded-full bg-white/95 border border-zinc-200 pl-9 pr-3 py-2 text-xs outline-none focus:border-[#447BFF]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-shimmer rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-bold py-2 px-5 text-xs shadow-lg shadow-[#447BFF]/30 cursor-pointer"
                >
                  {busy ? 'Menyimpan...' : 'Simpan & Masuk'}
                </button>
              </div>
            </form>
          )}

          {/* MODE: RESET PASSWORD — Compact Glass Dock */}
          {mode === 'reset' && (
            <form onSubmit={handleReset} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-extrabold text-zinc-900">
                  Reset Password Lokal{' '}
                  <span className="text-xs font-normal text-zinc-600">
                    (Gunakan jawaban pemulihan atau NPSN <strong>20254028</strong> — data nilai tetap aman)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('login');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-zinc-700 hover:text-zinc-950 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Login
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="w-full rounded-full bg-white/95 border border-zinc-200 px-3.5 py-2 text-xs outline-none focus:border-[#447BFF]"
                />
                <input
                  type="text"
                  value={recoveryAnswer}
                  onChange={(e) => setRecoveryAnswer(e.target.value)}
                  placeholder="Jawaban / NPSN 20254028"
                  className="w-full rounded-full bg-white/95 border border-zinc-200 px-3.5 py-2 text-xs outline-none focus:border-[#447BFF]"
                />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password baru"
                  className="w-full rounded-full bg-white/95 border border-zinc-200 px-3.5 py-2 text-xs outline-none focus:border-[#447BFF]"
                />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi baru"
                  className="w-full rounded-full bg-white/95 border border-zinc-200 px-3.5 py-2 text-xs outline-none focus:border-[#447BFF]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-full bg-gradient-to-r from-[#447BFF] to-[#8A6BFF] hover:opacity-95 text-white font-bold py-2 px-5 text-xs shadow-lg cursor-pointer"
                >
                  {busy ? 'Mereset...' : 'Simpan Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </footer>
    </div>
  );
};
