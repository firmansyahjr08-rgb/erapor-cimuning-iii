import React, { createContext, useContext, useEffect, useState } from 'react';
import { createDefaultEraporData } from '../data/defaultData';
import { AuthAccount, EraporData, KelasKey, SemesterKey } from '../types/erapor';
import { generateSalt, hashSecret, verifySecret } from '../utils/crypto';

const DATA_STORAGE_KEY = 'erapor_sdn_cimuning_iii_v1';
const AUTH_STORAGE_KEY = 'erapor_sdn_cimuning_iii_auth_v1';
const SESSION_KEY = 'erapor_sdn_cimuning_iii_session';
export const SCHOOL_RECOVERY_NPSN = '20254028';

interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface EraporContextValue {
  data: EraporData;
  setData: React.Dispatch<React.SetStateAction<EraporData>>;
  updateData: (updater: (prev: EraporData) => EraporData) => void;
  setKelasAktif: (kelas: KelasKey) => void;
  setSemesterAktif: (semester: SemesterKey) => void;
  resetAllData: () => void;
  importBackupJson: (jsonText: string) => boolean;
  // Auth
  account: AuthAccount | null;
  isAuthenticated: boolean;
  setupAccount: (params: {
    username: string;
    password: string;
    recoveryQuestion: string;
    recoveryAnswer: string;
  }) => Promise<void>;
  login: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  resetPassword: (params: {
    username: string;
    recoveryInput: string;
    newPassword: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateAccount: (params: {
    currentPassword: string;
    newUsername: string;
    newPassword?: string;
    recoveryQuestion?: string;
    recoveryAnswer?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  // Toast
  toast: (message: string, type?: 'success' | 'error' | 'info') => void;
  toasts: ToastItem[];
}

const EraporContext = createContext<EraporContextValue | null>(null);

function loadStoredData(): EraporData {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return createDefaultEraporData();
    const parsed = JSON.parse(raw) as Partial<EraporData>;
    const def = createDefaultEraporData();
    const rawDimensi = Array.isArray(parsed.dimensiMaster) ? parsed.dimensiMaster : def.dimensiMaster;
    const cleanDimensi = rawDimensi.map((d) => {
      const desc = d.deskripsi as unknown;
      let cleanDesc = '';
      if (typeof desc === 'string') {
        cleanDesc = desc;
      } else if (desc && typeof desc === 'object') {
        const obj = desc as { nama?: string; tujuan?: string[] };
        cleanDesc = Array.isArray(obj.tujuan) ? obj.tujuan.slice(0, 3).join('; ') : obj.nama || d.nama;
      }
      return { ...d, deskripsi: cleanDesc || d.nama };
    });
    return {
      ...def,
      ...parsed,
      dimensiMaster: cleanDimensi,
      sekolah: {
        ...def.sekolah,
        ...(parsed.sekolah || {}),
        namaWaliKelas: { ...def.sekolah.namaWaliKelas, ...(parsed.sekolah?.namaWaliKelas || {}) },
        nipWaliKelas: { ...def.sekolah.nipWaliKelas, ...(parsed.sekolah?.nipWaliKelas || {}) },
        namaRombel: { ...def.sekolah.namaRombel, ...(parsed.sekolah?.namaRombel || {}) },
      },
    };
  } catch {
    return createDefaultEraporData();
  }
}

function loadStoredAccount(): AuthAccount | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthAccount) : null;
  } catch {
    return null;
  }
}

export const EraporProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<EraporData>(loadStoredData);
  const [account, setAccount] = useState<AuthAccount | null>(loadStoredAccount);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => sessionStorage.getItem(SESSION_KEY) === 'active' && loadStoredAccount() !== null
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota error
    }
  }, [data]);

  const toast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const updateData = (updater: (prev: EraporData) => EraporData) => {
    setData((prev) => updater(prev));
  };

  const setKelasAktif = (kelas: KelasKey) => {
    setData((prev) => ({ ...prev, kelasAktif: kelas }));
  };

  const setSemesterAktif = (semester: SemesterKey) => {
    setData((prev) => ({
      ...prev,
      sekolah: { ...prev.sekolah, semester },
    }));
  };

  const resetAllData = () => {
    const fresh = createDefaultEraporData();
    setData(fresh);
    toast('Seluruh data telah direset ke pengaturan awal SDN CIMUNING III.', 'info');
  };

  const importBackupJson = (jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<EraporData>;
      if (!parsed || typeof parsed !== 'object' || !parsed.sekolah) {
        toast('Format file backup JSON tidak valid.', 'error');
        return false;
      }
      const def = createDefaultEraporData();
      setData({
        ...def,
        ...parsed,
        sekolah: {
          ...def.sekolah,
          ...parsed.sekolah,
          namaWaliKelas: { ...def.sekolah.namaWaliKelas, ...(parsed.sekolah.namaWaliKelas || {}) },
          nipWaliKelas: { ...def.sekolah.nipWaliKelas, ...(parsed.sekolah.nipWaliKelas || {}) },
          namaRombel: { ...def.sekolah.namaRombel, ...(parsed.sekolah.namaRombel || {}) },
        },
      });
      toast('Backup data berhasil dipulihkan!', 'success');
      return true;
    } catch {
      toast('Gagal membaca file backup JSON.', 'error');
      return false;
    }
  };

  const setupAccount: EraporContextValue['setupAccount'] = async ({
    username,
    password,
    recoveryQuestion,
    recoveryAnswer,
  }) => {
    const salt = generateSalt();
    const recoverySalt = generateSalt();
    const passwordHash = await hashSecret(password, salt);
    const recoveryAnswerHash = await hashSecret(recoveryAnswer.toLowerCase(), recoverySalt);
    const acc: AuthAccount = {
      username: username.trim(),
      passwordHash,
      salt,
      recoveryQuestion: recoveryQuestion.trim() || 'Nama sekolah / kode pemulihan',
      recoveryAnswerHash,
      recoverySalt,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(acc));
    sessionStorage.setItem(SESSION_KEY, 'active');
    setAccount(acc);
    setIsAuthenticated(true);
    toast(`Selamat datang, ${acc.username}! Akun lokal berhasil dibuat.`, 'success');
  };

  const login: EraporContextValue['login'] = async (username, password) => {
    if (!account) return { ok: false, error: 'Akun lokal belum dibuat.' };
    if (username.trim().toLowerCase() !== account.username.toLowerCase()) {
      return { ok: false, error: 'Username tidak cocok.' };
    }
    const valid = await verifySecret(password, account.salt, account.passwordHash);
    if (!valid) {
      return { ok: false, error: 'Password salah. Gunakan Reset Password jika lupa.' };
    }
    sessionStorage.setItem(SESSION_KEY, 'active');
    setIsAuthenticated(true);
    toast(`Berhasil masuk sebagai ${account.username}.`, 'success');
    return { ok: true };
  };

  const resetPassword: EraporContextValue['resetPassword'] = async ({
    username,
    recoveryInput,
    newPassword,
  }) => {
    if (!account) return { ok: false, error: 'Belum ada akun lokal terdaftar.' };
    if (username.trim().toLowerCase() !== account.username.toLowerCase()) {
      return { ok: false, error: 'Username tidak ditemukan di komputer ini.' };
    }
    const cleaned = recoveryInput.trim();
    const matchNpsn = cleaned === SCHOOL_RECOVERY_NPSN;
    const matchAnswer = await verifySecret(
      cleaned.toLowerCase(),
      account.recoverySalt,
      account.recoveryAnswerHash
    );
    if (!matchNpsn && !matchAnswer) {
      return {
        ok: false,
        error: 'Jawaban pemulihan / kode NPSN tidak sesuai.',
      };
    }
    const newSalt = generateSalt();
    const newHash = await hashSecret(newPassword, newSalt);
    const updated: AuthAccount = {
      ...account,
      salt: newSalt,
      passwordHash: newHash,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
    setAccount(updated);
    toast('Password berhasil direset! Silakan masuk dengan password baru.', 'success');
    return { ok: true };
  };

  const updateAccount: EraporContextValue['updateAccount'] = async ({
    currentPassword,
    newUsername,
    newPassword,
    recoveryQuestion,
    recoveryAnswer,
  }) => {
    if (!account) return { ok: false, error: 'Akun tidak ditemukan.' };
    const valid = await verifySecret(currentPassword, account.salt, account.passwordHash);
    if (!valid) return { ok: false, error: 'Password saat ini salah.' };

    let salt = account.salt;
    let passwordHash = account.passwordHash;
    if (newPassword && newPassword.trim().length > 0) {
      salt = generateSalt();
      passwordHash = await hashSecret(newPassword, salt);
    }

    let recoverySalt = account.recoverySalt;
    let recoveryAnswerHash = account.recoveryAnswerHash;
    if (recoveryAnswer && recoveryAnswer.trim().length > 0) {
      recoverySalt = generateSalt();
      recoveryAnswerHash = await hashSecret(recoveryAnswer.toLowerCase(), recoverySalt);
    }

    const updated: AuthAccount = {
      ...account,
      username: newUsername.trim() || account.username,
      salt,
      passwordHash,
      recoveryQuestion: recoveryQuestion?.trim() || account.recoveryQuestion,
      recoverySalt,
      recoveryAnswerHash,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
    setAccount(updated);
    toast('Pengaturan akun lokal berhasil diperbarui.', 'success');
    return { ok: true };
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setIsAuthenticated(false);
    toast('Aplikasi dikunci. Silakan login kembali untuk mengakses data.', 'info');
  };

  return (
    <EraporContext.Provider
      value={{
        data,
        setData,
        updateData,
        setKelasAktif,
        setSemesterAktif,
        resetAllData,
        importBackupJson,
        account,
        isAuthenticated,
        setupAccount,
        login,
        resetPassword,
        updateAccount,
        logout,
        toast,
        toasts,
      }}
    >
      {children}
    </EraporContext.Provider>
  );
};

export function useErapor() {
  const ctx = useContext(EraporContext);
  if (!ctx) throw new Error('useErapor must be used inside EraporProvider');
  return ctx;
}
