import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { EraporProvider, useErapor } from './context/EraporContext';
import { AkunPage } from './pages/AkunPage';
import { CetakPage } from './pages/CetakPage';
import { DashboardPage } from './pages/DashboardPage';
import { DataPelengkapPage } from './pages/DataPelengkapPage';
import { DataSekolahPage } from './pages/DataSekolahPage';
import { DataSiswaPage } from './pages/DataSiswaPage';
import { InputNilaiEkstraPage } from './pages/InputNilaiEkstraPage';
import { InputNilaiKokuPage } from './pages/InputNilaiKokuPage';
import { InputNilaiPelajaranPage } from './pages/InputNilaiPelajaranPage';
import { LeggerPage } from './pages/LeggerPage';
import { LoginPage } from './pages/LoginPage';
import { MapelEkstraPage } from './pages/MapelEkstraPage';
import { TujuanPembelajaranPage } from './pages/TujuanPembelajaranPage';
import { MenuId } from './types/erapor';

const AppShell: React.FC = () => {
  const { isAuthenticated } = useErapor();
  const [activeMenu, setActiveMenu] = useState<MenuId>('dashboard');

  const handleSelectMenu = (menu: MenuId) => {
    setActiveMenu(menu);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <Layout activeMenu={activeMenu} onSelectMenu={handleSelectMenu}>
      <div key={activeMenu} className="animate-page-in">
        {activeMenu === 'dashboard' && <DashboardPage onNavigate={handleSelectMenu} />}
        {activeMenu === 'data-sekolah' && <DataSekolahPage />}
        {activeMenu === 'data-siswa' && <DataSiswaPage />}
        {activeMenu === 'mapel-ekstra' && <MapelEkstraPage />}
        {activeMenu === 'tujuan-pembelajaran' && <TujuanPembelajaranPage />}
        {activeMenu === 'nilai-pelajaran' && <InputNilaiPelajaranPage />}
        {activeMenu === 'nilai-ekstra' && <InputNilaiEkstraPage />}
        {activeMenu === 'nilai-koku' && <InputNilaiKokuPage />}
        {activeMenu === 'data-pelengkap' && <DataPelengkapPage />}
        {activeMenu === 'legger' && <LeggerPage />}
        {activeMenu === 'cetak' && <CetakPage />}
        {activeMenu === 'akun' && <AkunPage />}
      </div>
    </Layout>
  );
};

export function App() {
  return (
    <EraporProvider>
      <AppShell />
    </EraporProvider>
  );
}

export default App;
