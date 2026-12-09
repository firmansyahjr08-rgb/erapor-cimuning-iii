import React, { useState } from 'react';
import { KeyRound, Save, ShieldCheck } from 'lucide-react';
import { useErapor } from '../context/EraporContext';

export const AkunPage: React.FC = () => {
  const { account, updateAccount } = useErapor();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(account?.username || '');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryQuestion, setRecoveryQuestion] = useState(account?.recoveryQuestion || '');
  const [recoveryAnswer, setRecoveryAnswer] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!currentPassword) return setError('Masukkan password saat ini untuk menyimpan perubahan.');
    const res = await updateAccount({
      currentPassword,
      newUsername,
      newPassword: newPassword || undefined,
      recoveryQuestion,
      recoveryAnswer: recoveryAnswer || undefined,
    });
    if (!res.ok) {
      setError(res.error || 'Gagal memperbarui akun.');
    } else {
      setCurrentPassword('');
      setNewPassword('');
      setRecoveryAnswer('');
    }
  };

  const inp =
    'w-full rounded-xl bg-[#F8F8F6] border border-zinc-200 px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#447BFF]';

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900">Pengaturan Akun &amp; Password Lokal</h1>
        <p className="text-xs text-zinc-500">
          Akun ini tersimpan terenkripsi secara lokal di komputer Anda (100% offline).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bento-card p-6 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50/90 text-indigo-800 px-3.5 py-1.5 text-xs font-bold">
          <ShieldCheck className="h-4 w-4" /> Password disimpan dalam bentuk hash SHA-256 + salt
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-zinc-600 mb-1">Username</label>
          <input className={inp} value={newUsername} onChange={(e) => setNewUsername(e.target.value)} />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-600 mb-1">Password Saat Ini *</label>
          <input type="password" className={inp} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-600 mb-1">Password Baru (kosongkan jika tidak ganti)</label>
          <input type="password" className={inp} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </div>

        <div className="pt-2 border-t border-zinc-100 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
            <KeyRound className="h-3.5 w-3.5 text-[#8A6BFF]" /> Pertanyaan Pemulihan (Reset Password)
          </div>
          <input className={inp} value={recoveryQuestion} onChange={(e) => setRecoveryQuestion(e.target.value)} />
          <input
            className={inp}
            placeholder="Jawaban pemulihan baru (kosongkan jika tidak ganti)"
            value={recoveryAnswer}
            onChange={(e) => setRecoveryAnswer(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#5B6CFF] hover:from-[#2563EB] hover:to-[#4F46E5] text-white font-semibold px-6 py-2.5 text-sm cursor-pointer"
        >
          <Save className="h-4 w-4" /> Simpan Perubahan Akun
        </button>
      </form>
    </div>
  );
};
