import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  ChevronDown,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Printer,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react';
import { useErapor } from '../context/EraporContext';
import { KELAS_LIST } from '../data/defaultData';
import { KelasKey, MenuId, SemesterKey } from '../types/erapor';

interface LayoutProps {
  activeMenu: MenuId;
  onSelectMenu: (menu: MenuId) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ activeMenu, onSelectMenu, children }) => {
  const { data, setKelasAktif, setSemesterAktif, account, logout, toasts } = useErapor();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openNilaiGroup, setOpenNilaiGroup] = useState(true);
  const [openHasilGroup, setOpenHasilGroup] = useState(true);

  const navItem = (id: MenuId, label: string, icon: React.ReactNode, indent = false) => {
    const active = activeMenu === id;
    return (
      <button
        key={id}
        onClick={() => {
          onSelectMenu(id);
          setMobileOpen(false);
        }}
        className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-2 text-[13px] transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer ${
          indent ? 'pl-9 text-[12.5px]' : ''
        } ${
          active
            ? 'bg-white text-[#141418] font-semibold shadow-[0_6px_18px_-6px_rgba(20,20,30,0.14),inset_0_1px_0_rgba(255,255,255,1)] border border-white'
            : 'text-zinc-600 font-medium hover:bg-white/60 hover:text-zinc-900 border border-transparent'
        }`}
      >
        <span className={`transition-colors duration-200 ${active ? 'text-[#447BFF]' : 'text-zinc-400'}`}>{icon}</span>
        <span className="truncate">{label}</span>
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-4 py-3.5 flex items-center gap-3 border-b border-black/[0.05]">
        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#4CC3FF] via-[#447BFF] to-[#8A6BFF] text-white flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(68,123,255,0.5)] shrink-0">
          {data.sekolah.logoBase64 ? (
            <img src={data.sekolah.logoBase64} alt="Logo" className="h-7 w-7 object-contain rounded" />
          ) : (
            <GraduationCap className="h-5 w-5" />
          )}
        </div>
        <div className="min-w-0">
          <div className="font-bold text-sm text-[#141418] truncate">E-Rapor Digital</div>
          <div className="text-[11px] font-medium text-[#447BFF] truncate">SDN CIMUNING III</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2.5 space-y-0.5">
        {navItem('dashboard', 'Dashboard', <LayoutDashboard className="h-4 w-4" />)}
        {navItem('data-sekolah', 'Data Sekolah', <Building2 className="h-4 w-4" />)}
        {navItem('data-siswa', 'Data Siswa', <Users className="h-4 w-4" />)}
        {navItem('mapel-ekstra', 'Mapel & Ekstra', <BookOpen className="h-4 w-4" />)}
        {navItem('tujuan-pembelajaran', 'Tujuan Pembelajaran', <Target className="h-4 w-4" />)}

        {/* Group: Input Nilai */}
        <div className="pt-1">
          <button
            onClick={() => setOpenNilaiGroup((v) => !v)}
            className="w-full flex items-center justify-between rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-zinc-700 transition-colors cursor-pointer"
          >
            <span>Input Nilai</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-300 ease-out ${
                openNilaiGroup ? 'rotate-0' : '-rotate-90'
              }`}
            />
          </button>
          <div
            className={`grid transition-all duration-300 ease-out ${
              openNilaiGroup ? 'grid-rows-[1fr] opacity-100 mt-0.5' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden space-y-1">
              {navItem('nilai-pelajaran', 'Nilai Pelajaran', <ClipboardCheck className="h-4 w-4" />, true)}
              {navItem('nilai-ekstra', 'Nilai Ekstra', <Award className="h-4 w-4" />, true)}
              {navItem('nilai-koku', 'Nilai Kokurikuler', <Sparkles className="h-4 w-4" />, true)}
            </div>
          </div>
        </div>

        {navItem('data-pelengkap', 'Data Pelengkap', <ClipboardCheck className="h-4 w-4" />)}

        {/* Group: Hasil Akhir */}
        <div className="pt-1">
          <button
            onClick={() => setOpenHasilGroup((v) => !v)}
            className="w-full flex items-center justify-between rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-zinc-700 transition-colors cursor-pointer"
          >
            <span>Hasil Akhir</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-300 ease-out ${
                openHasilGroup ? 'rotate-0' : '-rotate-90'
              }`}
            />
          </button>
          <div
            className={`grid transition-all duration-300 ease-out ${
              openHasilGroup ? 'grid-rows-[1fr] opacity-100 mt-0.5' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden space-y-1">
              {navItem('legger', 'Legger Nilai', <FileSpreadsheet className="h-4 w-4" />, true)}
              {navItem('cetak', 'Cetak Rapor & Data', <Printer className="h-4 w-4" />, true)}
            </div>
          </div>
        </div>

        <div className="pt-2 mt-2 border-t border-zinc-100">
          {navItem('akun', 'Akun & Password', <KeyRound className="h-4 w-4" />)}
        </div>
      </nav>

      {/* Footer user & lock */}
      <div className="p-3 border-t border-black/[0.05] space-y-2">
        <div className="rounded-2xl bg-white/60 border border-white/80 p-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold text-zinc-900 truncate">{account?.username || 'Guru'}</div>
            <div className="text-[11px] text-zinc-500">Akun Lokal Offline</div>
          </div>
          <button
            onClick={logout}
            title="Kunci / Keluar"
            className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-rose-50 hover:text-rose-700 border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Keluar
          </button>
        </div>
        <div className="text-center text-[10px] font-semibold tracking-wider text-zinc-400/90 select-none">
          V.1 • FirmansyahF
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-transparent">
      {/* Desktop Floating Liquid Glass Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 m-3.5 mr-0 rounded-[1.75rem] bg-white/52 backdrop-blur-3xl saturate-200 border border-white/85 shadow-[0_24px_48px_-18px_rgba(30,48,95,0.16),0_8px_20px_-10px_rgba(30,48,95,0.08),inset_0_2px_3px_rgba(255,255,255,1),inset_1.5px_0_2px_rgba(255,255,255,0.7)] sticky top-3.5 h-[calc(100vh-1.75rem)] overflow-hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw] bg-white h-full shadow-2xl animate-drawer-in">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-100 text-zinc-600"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar — Floating iOS 27 Liquid Glass Capsule */}
        <header className="sticky top-3.5 z-30 mx-4 sm:mx-7 mt-3.5 rounded-[1.5rem] bg-white/55 backdrop-blur-3xl saturate-200 border border-white/85 shadow-[0_16px_36px_-14px_rgba(30,48,95,0.14),inset_0_1.5px_2px_rgba(255,255,255,1)] px-4 sm:px-6 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white border border-zinc-200 text-zinc-700"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <div className="text-xs font-bold text-[#141418] tracking-wide uppercase">
                  {data.sekolah.namaSekolah}
                </div>
                <div className="text-[11px] text-zinc-500">
                  T.A. {data.sekolah.tahunAjaran} • {data.sekolah.kurikulum || 'Kurikulum Merdeka'}
                </div>
              </div>
            </div>

            {/* Active Class & Semester Switcher */}
            <div className="flex items-center gap-2">
              <select
                value={data.kelasAktif}
                onChange={(e) => setKelasAktif(e.target.value as KelasKey)}
                className="rounded-full bg-white/90 border border-white shadow-[0_4px_14px_-4px_rgba(20,20,30,0.1)] px-3.5 py-1.5 text-xs font-semibold text-[#141418] outline-none focus:ring-2 focus:ring-[#447BFF]/25 transition cursor-pointer"
              >
                {KELAS_LIST.map((k) => (
                  <option key={k.key} value={k.key}>
                    {k.label} ({data.sekolah.namaRombel[k.key] || k.romawi})
                  </option>
                ))}
              </select>

              <select
                value={data.sekolah.semester}
                onChange={(e) => setSemesterAktif(e.target.value as SemesterKey)}
                className="rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] text-white shadow-[0_8px_20px_-6px_rgba(68,123,255,0.45)] px-3.5 py-1.5 text-xs font-semibold outline-none transition cursor-pointer"
              >
                <option value="1">Semester 1 (Ganjil)</option>
                <option value="2">Semester 2 (Genap)</option>
              </select>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Floating Liquid Glass Micro Watermark (UI only — excluded from print & exports) */}
      <div className="fixed bottom-3 right-4 z-20 pointer-events-none select-none print:hidden">
        <div className="rounded-full bg-white/55 backdrop-blur-xl border border-white/80 px-3 py-1 text-[10px] font-semibold tracking-wider text-zinc-500/90 shadow-[0_6px_16px_-6px_rgba(30,48,95,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]">
          V.1 • FirmansyahF
        </div>
      </div>

      {/* Toast Container */}
      <div className="fixed bottom-12 right-5 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-2xl px-4 py-3 text-xs font-semibold shadow-xl border backdrop-blur-md transition ${
              t.type === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : t.type === 'info'
                ? 'bg-zinc-900 text-white border-zinc-700'
                : 'bg-emerald-800 text-white border-emerald-700'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
};
