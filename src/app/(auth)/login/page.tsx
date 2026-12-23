'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setPendingOrderId(null);
    setLoading(true);

    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || 'Gagal login. Periksa kembali email dan password Anda.');
        if (json?.error?.code === 'PAYMENT_PENDING' && json?.error?.details?.order_id) {
          setPendingOrderId(String(json.error.details.order_id));
        }
        return;
      }

      if (json.data.user.role === 'Coach') {
        router.push('/coach/dashboard');
      } else {
        router.push('/member/dashboard');
      }
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#111315] grid grid-cols-1 lg:grid-cols-12">
      {/* Athletic Identity Panel */}
      <aside className="relative lg:col-span-5 bg-[#111315] text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between overflow-hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 600 800"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        >
          <g fill="none" stroke="#FFFFFF" strokeWidth="1.5">
            <path d="M-60,720 C160,640 240,260 660,100" />
            <path d="M-60,760 C180,680 260,300 660,140" />
            <path d="M-60,800 C200,720 280,340 660,180" stroke="#C83812" strokeWidth="2.5" />
          </g>
        </svg>

        <div className="relative space-y-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <span
              className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#1B1E23] border border-[#2B3038] overflow-hidden"
              aria-hidden="true"
            >
              <span className="absolute -left-1 top-0 h-full w-1.5 bg-[#C83812] -skew-x-12" />
              <span className="font-display text-base font-extrabold tracking-wide text-white pl-0.5">
                FRC
              </span>
            </span>
            <div className="leading-tight">
              <p className="font-display text-xl font-extrabold uppercase tracking-wide">
                Fair Running Club
              </p>
              <p className="text-xs text-neutral-300">Padang / @fairrunning</p>
            </div>
          </Link>

          <div className="space-y-4 pt-2 lg:pt-12">
            <span className="track-rule" aria-hidden="true" />
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[0.96]">
              Masuk ke Portal Pembinaan Klub
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed max-w-sm">
              Akses jadwal latihan, laporan manual berbukti privat, riwayat aktivitas resmi, dan
              catatan evaluasi Coach untuk Atlet, Private Runners, serta Casis.
            </p>
          </div>
        </div>

        <div className="relative mt-8 pt-6 border-t border-[#2B3038] text-xs text-neutral-300 space-y-1.5">
          <p className="font-semibold text-white">Status Aktivasi Akun</p>
          <p className="leading-relaxed">
            <strong>Private Runners &amp; Casis</strong> otomatis aktif begitu pembayaran Midtrans
            lunas. <strong>Atlet</strong> baru dapat masuk setelah dinyatakan diterima oleh Coach.
          </p>
        </div>
      </aside>

      {/* Form Panel */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-[#E4E1D8] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">
              Autentikasi Satu Pintu
            </p>
            <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none">
              Masuk Akun
            </h1>
            <p className="text-sm text-[#525860] pt-1">
              Gunakan email dan password Coach atau Member aktif.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-300 bg-red-50 px-3.5 py-3 text-sm text-red-800 space-y-2.5"
            >
              <p>{error}</p>
              {pendingOrderId && (
                <Link
                  href={`/payment/checkout/${encodeURIComponent(pendingOrderId)}`}
                  className="frc-btn-primary inline-flex min-h-[40px] items-center justify-center px-4 text-xs"
                >
                  Lanjutkan Pembayaran Midtrans
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-[#111315] mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@contoh.com"
                className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315] placeholder:text-[#737982]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-semibold text-[#111315]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#9A280A] underline underline-offset-2"
                >
                  Lupa password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315] placeholder:text-[#737982]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="frc-btn-primary w-full min-h-[46px] text-sm disabled:opacity-60"
            >
              {loading ? 'Memproses...' : 'Masuk ke Sistem'}
            </button>
          </form>

          <div className="pt-4 border-t border-[#E4E1D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
            <p className="text-[#525860]">
              Belum bergabung?{' '}
              <Link href="/register" className="font-semibold text-[#9A280A] underline underline-offset-2">
                Daftar Mandiri
              </Link>
            </p>
            <Link href="/" className="text-xs font-semibold text-[#525860] hover:text-[#111315] underline underline-offset-2">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
