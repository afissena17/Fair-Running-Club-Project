'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || 'Gagal memproses permintaan reset password.');
        return;
      }
      setMessage(json.data.message);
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
            Lupa Password
          </h1>
          <p className="text-sm text-[#525860] pt-1">
            Masukkan email akun Anda. Tautan reset password (berlaku 30 menit) akan dikirim via Email dan WhatsApp.
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
            {error}
          </div>
        )}
        {message && (
          <div role="status" className="rounded-md border border-emerald-300 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-950">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fp-email" className="block text-sm font-semibold text-[#111315] mb-1.5">
              Email Akun
            </label>
            <input
              id="fp-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@contoh.com"
              className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="frc-btn-primary w-full min-h-[46px] text-sm disabled:opacity-60"
          >
            {loading ? 'Mengirim Tautan...' : 'Kirim Tautan Reset Password'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E4E1D8] flex justify-between text-xs font-semibold">
          <Link href="/login" className="text-[#9A280A] underline underline-offset-2">
            Kembali ke Login
          </Link>
          <Link href="/" className="text-[#525860] hover:text-[#111315] underline underline-offset-2">
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
