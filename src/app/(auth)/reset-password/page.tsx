'use client';

import { FormEvent, Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!token) {
      setError('Token reset password tidak ditemukan pada URL.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/v1/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password: newPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || 'Gagal mereset password.');
        return;
      }
      setDone(true);
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#111315] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-[#E4E1D8] rounded-xl p-6 sm:p-8 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Pemulihan Akun</p>
          <h1 className="font-display text-4xl font-extrabold uppercase leading-none">
            Buat Password Baru
          </h1>
          <p className="text-sm text-[#525860] pt-1">
            Masukkan password baru Anda (minimal 8 karakter).
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
            {error}
          </div>
        )}

        {done ? (
          <div className="space-y-4">
            <div role="status" className="rounded-md border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950">
              Password Anda berhasil direset. Silakan masuk dengan password baru.
            </div>
            <Link href="/login" className="frc-btn-primary flex min-h-[46px] w-full items-center justify-center text-sm">
              Masuk ke Akun
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="rp-new" className="block text-sm font-semibold text-[#111315] mb-1">
                Password Baru
              </label>
              <input
                id="rp-new"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3.5 py-2 text-sm text-[#111315]"
              />
            </div>

            <div>
              <label htmlFor="rp-confirm" className="block text-sm font-semibold text-[#111315] mb-1">
                Konfirmasi Password Baru
              </label>
              <input
                id="rp-confirm"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3.5 py-2 text-sm text-[#111315]"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !token}
              className="frc-btn-primary w-full min-h-[46px] text-sm disabled:opacity-60"
            >
              {loading ? 'Menyimpan...' : 'Reset Password'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[#E4E1D8] flex justify-between text-xs font-semibold">
          <Link href="/forgot-password" className="text-[#9A280A] underline underline-offset-2">
            Minta Tautan Baru
          </Link>
          <Link href="/login" className="text-[#525860] hover:text-[#111315] underline underline-offset-2">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F5F1] flex items-center justify-center text-sm text-[#525860]">Memuat...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
