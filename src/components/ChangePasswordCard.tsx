'use client';

import { FormEvent, useState } from 'react';

export function ChangePasswordCard() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'err', text: 'Konfirmasi password baru tidak cocok.' });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/v1/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memperbarui password.' });
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({ type: 'ok', text: json.data.message });
    } catch {
      setFeedback({ type: 'err', text: 'Tidak dapat terhubung ke server.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="frc-card p-5 sm:p-6 space-y-4">
      <div className="border-b border-[#E4E1D8] pb-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Keamanan Akun</p>
        <h2 className="font-display text-2xl font-extrabold uppercase text-[#111315] leading-none mt-1">
          Ubah Password
        </h2>
        <p className="text-xs text-[#525860] mt-1.5">
          Gunakan kombinasi minimal 8 karakter yang tidak dipakai pada layanan lain.
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`rounded-md border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-red-300 bg-red-50 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label htmlFor="cp-current" className="block text-sm font-semibold text-[#111315] mb-1">
            Password Saat Ini
          </label>
          <input
            id="cp-current"
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Masukkan password lama"
            className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="cp-new" className="block text-sm font-semibold text-[#111315] mb-1">
              Password Baru
            </label>
            <input
              id="cp-new"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315]"
            />
          </div>
          <div>
            <label htmlFor="cp-confirm" className="block text-sm font-semibold text-[#111315] mb-1">
              Ulangi Password Baru
            </label>
            <input
              id="cp-confirm"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang password baru"
              className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315]"
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={saving}
            className="frc-btn-dark min-h-[44px] px-5 text-sm disabled:opacity-60"
          >
            {saving ? 'Memperbarui...' : 'Simpan Password Baru'}
          </button>
        </div>
      </form>
    </section>
  );
}
