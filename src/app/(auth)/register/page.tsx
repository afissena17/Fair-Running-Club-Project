'use client';

import { FormEvent, Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { formatBillingSuffix, formatIdr } from '@/lib/club-info';

type TrackCategory = 'PrivateRunners' | 'Casis' | 'Atlet';

interface PackageOption {
  id: number;
  code: string;
  category: TrackCategory;
  name: string;
  priceIdr: number;
  billingType: 'Monthly' | 'UntilTest';
  trainingMode: string;
  frequencyNote: string;
}

const FALLBACK_PACKAGES: PackageOption[] = [
  {
    id: 1,
    code: 'PR_ONLINE',
    category: 'PrivateRunners',
    name: 'Paket Online',
    priceIdr: 500000,
    billingType: 'Monthly',
    trainingMode: 'Online (jarak jauh)',
    frequencyNote: 'Latihan 4-6 kali per minggu',
  },
  {
    id: 2,
    code: 'PR_DASAR',
    category: 'PrivateRunners',
    name: 'Paket Dasar',
    priceIdr: 800000,
    billingType: 'Monthly',
    trainingMode: 'Offline, tanpa strength training',
    frequencyNote: 'Latihan 4-6 kali per minggu',
  },
  {
    id: 3,
    code: 'PR_LENGKAP',
    category: 'PrivateRunners',
    name: 'Paket Lengkap',
    priceIdr: 1200000,
    billingType: 'Monthly',
    trainingMode: 'Offline, dengan strength training',
    frequencyNote: 'Latihan 4-6 kali per minggu',
  },
  {
    id: 4,
    code: 'CASIS_BULANAN',
    category: 'Casis',
    name: 'Biaya Bulanan Casis',
    priceIdr: 850000,
    billingType: 'Monthly',
    trainingMode: 'Offline (fokus Samapta A dan B, tidak termasuk renang)',
    frequencyNote: 'Persiapan tes kedinasan, TNI, Polri, dll.',
  },
  {
    id: 5,
    code: 'CASIS_SAMPAI_TEST',
    category: 'Casis',
    name: 'Biaya Sampai Test Casis',
    priceIdr: 3000000,
    billingType: 'UntilTest',
    trainingMode: 'Offline (fokus Samapta A dan B, tidak termasuk renang)',
    frequencyNote: 'Persiapan tes kedinasan, TNI, Polri, dll.',
  },
];

function RegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCat = searchParams.get('category');
  const rawPkg = searchParams.get('package');

  const initialCat: TrackCategory =
    rawCat === 'Casis' || rawCat === 'Atlet' || rawCat === 'PrivateRunners'
      ? rawCat
      : 'PrivateRunners';

  const [packages, setPackages] = useState<PackageOption[]>(FALLBACK_PACKAGES);
  const [category, setCategory] = useState<TrackCategory>(initialCat);
  const [packageCode, setPackageCode] = useState<string>(rawPkg || 'PR_DASAR');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successAtlet, setSuccessAtlet] = useState<{ regId: number; email: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/v1/packages', { cache: 'no-store' });
        const json = await res.json();
        if (res.ok && Array.isArray(json.data) && json.data.length > 0) {
          setPackages(json.data as PackageOption[]);
        }
      } catch {
        // Use fallback official packages if API temporarily unavailable
      }
    })();
  }, []);

  const categoryPackages = useMemo(
    () => packages.filter((p) => p.category === category),
    [packages, category]
  );

  useEffect(() => {
    if (category === 'Atlet') {
      setPackageCode('');
      return;
    }
    if (!categoryPackages.some((p) => p.code === packageCode)) {
      setPackageCode(categoryPackages[0]?.code ?? '');
    }
  }, [category, categoryPackages, packageCode]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    if ((category === 'PrivateRunners' || category === 'Casis') && !packageCode) {
      setError('Silakan pilih salah satu paket latihan terlebih dahulu.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          category,
          package_code: category === 'Atlet' ? null : packageCode,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || 'Pendaftaran gagal. Periksa data yang Anda masukkan.');
        if (json?.error?.details) {
          setFieldErrors(json.error.details);
        }
        return;
      }

      if (json.data.payment?.checkoutPath) {
        router.push(json.data.payment.checkoutPath);
        return;
      }

      setSuccessAtlet({
        regId: json.data.registration.id,
        email: json.data.user.email,
      });
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#111315] grid grid-cols-1 lg:grid-cols-12">
      {/* Identity Panel */}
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

          <div className="space-y-4 pt-2 lg:pt-8">
            <span className="track-rule" aria-hidden="true" />
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[0.96]">
              Pendaftaran 3 Jalur Keanggotaan
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed max-w-sm">
              Pilih jalur yang sesuai tujuan Anda. Pembayaran paket{' '}
              <strong className="text-white">Private Runners</strong> dan{' '}
              <strong className="text-white">Casis</strong> diproses aman melalui Midtrans.
            </p>
          </div>
        </div>

        <ol className="relative mt-8 pt-6 border-t border-[#2B3038] text-xs text-neutral-300 space-y-2.5">
          <li>
            <strong className="text-[#FF7A59]">Private Runners:</strong> Latihan 4-6x/minggu, bayar
            via Midtrans, langsung aktif.
          </li>
          <li>
            <strong className="text-[#FF7A59]">Casis:</strong> Persiapan TNI/Polri/Kedinasan
            (Samapta A &amp; B, non-renang), langsung aktif setelah lunas.
          </li>
          <li>
            <strong className="text-[#FF7A59]">Atlet:</strong> Tanpa biaya paket, diseleksi
            (diterima/ditolak) oleh Coach.
          </li>
        </ol>
      </aside>

      {/* Form Panel */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-lg bg-white border border-[#E4E1D8] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">
              Pengajuan Keanggotaan
            </p>
            <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none">
              Daftar Mandiri
            </h1>
            <p className="text-sm text-[#525860] pt-1">
              Lengkapi data diri dan pilih jalur pembinaan Anda.
            </p>
          </div>

          {successAtlet ? (
            <div className="space-y-4">
              <div
                role="status"
                className="rounded-md border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950 space-y-2"
              >
                <p className="font-bold">Pengajuan Jalur Atlet Berhasil Dikirim</p>
                <p>
                  Pengajuan untuk <strong>{successAtlet.email}</strong> tercatat dengan ID{' '}
                  <strong>#REG-{successAtlet.regId}</strong> dan berstatus{' '}
                  <span className="inline-block px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 font-semibold text-xs">
                    Pending (Seleksi Coach)
                  </span>
                  .
                </p>
                <p className="text-xs text-emerald-900">
                  Coach akan meninjau pengajuan Anda dan memutuskan apakah diterima atau ditolak.
                  Login tersedia setelah akun disetujui.
                </p>
              </div>
              <Link
                href="/login"
                className="frc-btn-dark flex min-h-[46px] w-full items-center justify-center text-sm"
              >
                Kembali ke Halaman Login
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Track Selector */}
                <fieldset className="space-y-2">
                  <legend className="block text-sm font-semibold text-[#111315]">
                    Pilih Jalur Keanggotaan *
                  </legend>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['PrivateRunners', 'Private Runners'],
                        ['Casis', 'Casis'],
                        ['Atlet', 'Atlet'],
                      ] as Array<[TrackCategory, string]>
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setCategory(key)}
                        aria-pressed={category === key}
                        className={`min-h-[44px] rounded-md border px-2 text-xs font-bold transition-colors ${
                          category === key
                            ? 'bg-[#111315] text-white border-[#111315]'
                            : 'bg-white text-[#111315] border-[#CFCBC0] hover:bg-[#F6F5F1]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                {/* Package Selector for Paid Paths */}
                {category === 'Atlet' ? (
                  <div className="rounded-md border border-[#E4E1D8] bg-[#FDF1ED] p-3.5 text-xs text-[#2D3238]">
                    <p className="font-bold text-[#9A280A]">Seleksi Coach (Tanpa Pembayaran)</p>
                    <p className="mt-1">
                      Pengajuan Atlet akan berstatus <strong>Pending</strong> sampai Coach
                      menetapkan keputusan diterima atau ditolak.
                    </p>
                  </div>
                ) : (
                  <fieldset className="space-y-2">
                    <legend className="block text-sm font-semibold text-[#111315]">
                      Pilih Paket {category === 'PrivateRunners' ? 'Private Runners' : 'Casis'} *
                    </legend>
                    <div className="space-y-2">
                      {categoryPackages.map((pkg) => {
                        const selected = packageCode === pkg.code;
                        return (
                          <label
                            key={pkg.code}
                            className={`flex items-start gap-3 rounded-md border p-3 transition-colors ${
                              selected
                                ? 'border-[#C83812] bg-[#FDF1ED]'
                                : 'border-[#CFCBC0] bg-white hover:bg-[#F6F5F1]'
                            }`}
                          >
                            <input
                              type="radio"
                              name="package_code"
                              value={pkg.code}
                              checked={selected}
                              onChange={() => setPackageCode(pkg.code)}
                              className="mt-1 h-4 w-4 accent-[#C83812]"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <span className="text-sm font-bold text-[#111315]">{pkg.name}</span>
                                <span className="font-display text-lg font-extrabold text-[#9A280A] tabular-nums">
                                  {formatIdr(pkg.priceIdr)}
                                  <span className="font-sans text-[11px] font-medium text-[#525860]">
                                    {formatBillingSuffix(pkg.billingType)}
                                  </span>
                                </span>
                              </div>
                              <p className="text-[11px] text-[#525860] mt-0.5">
                                {pkg.trainingMode} / {pkg.frequencyNote}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-[#111315] mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap sesuai identitas"
                    className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315] placeholder:text-[#737982]"
                  />
                  {fieldErrors.name && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.name[0]}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-[#111315] mb-1">
                      Email Aktif *
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@contoh.com"
                      className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315] placeholder:text-[#737982]"
                    />
                    {fieldErrors.email && (
                      <p className="text-xs text-red-700 mt-1">{fieldErrors.email[0]}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-semibold text-[#111315] mb-1">
                      Nomor Telepon *
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315] placeholder:text-[#737982]"
                    />
                    {fieldErrors.phone && (
                      <p className="text-xs text-red-700 mt-1">{fieldErrors.phone[0]}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="password" className="block text-sm font-semibold text-[#111315] mb-1">
                      Password * (min. 8)
                    </label>
                    <input
                      id="password"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315] placeholder:text-[#737982]"
                    />
                    {fieldErrors.password && (
                      <p className="text-xs text-red-700 mt-1">{fieldErrors.password[0]}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-sm font-semibold text-[#111315] mb-1"
                    >
                      Konfirmasi Password *
                    </label>
                    <input
                      id="confirmPassword"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi password"
                      className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3.5 py-2 text-sm text-[#111315] placeholder:text-[#737982]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="frc-btn-primary w-full min-h-[46px] text-sm disabled:opacity-60 mt-1"
                >
                  {loading
                    ? 'Memproses...'
                    : category === 'Atlet'
                      ? 'Ajukan Seleksi Atlet'
                      : 'Lanjut ke Pembayaran Midtrans'}
                </button>
              </form>

              <div className="pt-4 border-t border-[#E4E1D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                <p className="text-[#525860]">
                  Sudah punya akun?{' '}
                  <Link href="/login" className="font-semibold text-[#9A280A] underline underline-offset-2">
                    Masuk
                  </Link>
                </p>
                <Link href="/" className="text-xs font-semibold text-[#525860] hover:text-[#111315] underline underline-offset-2">
                  Kembali ke Beranda
                </Link>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F5F1] flex items-center justify-center p-6 text-sm text-[#525860]">
          Memuat formulir pendaftaran...
        </div>
      }
    >
      <RegisterFormInner />
    </Suspense>
  );
}
