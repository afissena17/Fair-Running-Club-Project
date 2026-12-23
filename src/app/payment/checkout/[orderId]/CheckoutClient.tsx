'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { formatBillingSuffix, formatCategoryLabel, formatIdr } from '@/lib/club-info';

interface CheckoutData {
  orderId: string;
  invoiceNumber: string | null;
  isRenewal: boolean;
  receiptToken: string | null;
  mode: 'sandbox' | 'production';
  status: 'Pending' | 'Paid' | 'Failed' | 'Expired' | 'Cancelled';
  grossAmount: number;
  provider: string;
  isSimulation: boolean;
  isConfigured: boolean;
  paymentType: string | null;
  midtransStatus: string | null;
  snapToken: string | null;
  snapRedirectUrl: string | null;
  clientKey: string | null;
  snapJsUrl: string;
  simulatorUrl: string | null;
  paidAt: string | null;
  createdAt: string;
  applicant: {
    name: string;
    email: string;
    accountStatus: string;
  };
  package: {
    code: string;
    category: string;
    name: string;
    priceIdr: number;
    billingType: string;
    trainingMode: string;
    frequencyNote: string;
  };
}

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        options: {
          onSuccess?: () => void;
          onPending?: () => void;
          onError?: () => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

export function CheckoutClient({ orderId }: { orderId: string }) {
  const [data, setData] = useState<CheckoutData | null>(null);
  const [snapReady, setSnapReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const autoOpenedRef = useRef(false);

  const loadCheckout = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/v1/payments/${encodeURIComponent(orderId)}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || 'Transaksi pembayaran tidak ditemukan.');
        return;
      }
      setData(json.data as CheckoutData);
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadCheckout();
  }, [loadCheckout]);

  const checkMidtransStatus = useCallback(async () => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await fetch(`/api/v1/payments/${encodeURIComponent(orderId)}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || 'Gagal memeriksa status pembayaran ke Midtrans.');
        return;
      }
      setFeedback(json.data.message);
      await loadCheckout();
    } catch {
      setError('Gangguan koneksi saat menghubungi Midtrans.');
    } finally {
      setBusy(false);
    }
  }, [orderId, loadCheckout]);

  // Load official Midtrans Snap.js script
  useEffect(() => {
    if (!data || !data.snapJsUrl || !data.clientKey) return;
    if (window.snap) {
      setSnapReady(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${data.snapJsUrl}"]`
    );
    if (existing) {
      const onLoad = () => setSnapReady(true);
      existing.addEventListener('load', onLoad);
      return () => existing.removeEventListener('load', onLoad);
    }

    const script = document.createElement('script');
    script.src = data.snapJsUrl;
    script.setAttribute('data-client-key', data.clientKey);
    script.async = true;
    script.onload = () => setSnapReady(true);
    script.onerror = () =>
      setError('Gagal memuat script resmi Midtrans Snap.js. Gunakan tautan halaman pembayaran Midtrans di bawah.');
    document.body.appendChild(script);
  }, [data]);

  const openOfficialSnap = useCallback(() => {
    if (!data?.snapToken) return;
    if (window.snap) {
      setError('');
      window.snap.pay(data.snapToken, {
        onSuccess: () => {
          void checkMidtransStatus();
        },
        onPending: () => {
          setFeedback('Instruksi pembayaran telah dibuat. Selesaikan pembayaran lalu klik Cek Status ke Midtrans.');
          void loadCheckout();
        },
        onError: () => {
          setError('Pembayaran Midtrans gagal diproses atau dibatalkan.');
        },
        onClose: () => {
          void loadCheckout();
        },
      });
    } else if (data.snapRedirectUrl && data.snapRedirectUrl.startsWith('http')) {
      window.open(data.snapRedirectUrl, '_blank', 'noopener,noreferrer');
    } else {
      setError('Popup Midtrans Snap belum siap. Tunggu beberapa detik atau periksa MIDTRANS_CLIENT_KEY di .env.');
    }
  }, [data, checkMidtransStatus, loadCheckout]);

  // Automatically open official Midtrans Snap popup once when ready
  useEffect(() => {
    if (
      !data ||
      data.status !== 'Pending' ||
      !data.isConfigured ||
      !data.snapToken ||
      !snapReady ||
      autoOpenedRef.current
    ) {
      return;
    }
    autoOpenedRef.current = true;
    openOfficialSnap();
  }, [data, snapReady, openOfficialSnap]);

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#111315] py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span
              className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#111315] overflow-hidden"
              aria-hidden="true"
            >
              <span className="absolute -left-1 top-0 h-full w-1.5 bg-[#C83812] -skew-x-12" />
              <span className="font-display text-sm font-extrabold tracking-wide text-white pl-0.5">
                FRC
              </span>
            </span>
            <span className="font-display text-xl font-extrabold uppercase tracking-wide">
              Fair Running Club
            </span>
          </Link>
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded border border-[#CFCBC0] bg-white text-[#111315]">
            Midtrans Snap {data?.mode === 'production' ? 'Production' : 'Sandbox'}
          </span>
        </div>

        {loading ? (
          <div className="frc-card p-8 text-center text-sm text-[#525860]">
            Memuat rincian transaksi...
          </div>
        ) : !data ? (
          <div className="frc-card p-8 space-y-4">
            <p role="alert" className="text-sm font-semibold text-red-700">
              {error || 'Transaksi tidak ditemukan.'}
            </p>
            <Link href="/register" className="frc-btn-dark inline-flex min-h-[44px] items-center px-5 text-sm">
              Kembali ke Pendaftaran
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Ringkasan Tagihan */}
            <section className="md:col-span-5 bg-[#111315] text-white rounded-xl p-6 border-t-4 border-[#C83812] space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A59]">
                  Ringkasan Pembayaran
                </p>
                <h1 className="font-display text-3xl font-extrabold uppercase mt-1 leading-tight">
                  {data.package.name}
                </h1>
                <p className="text-xs text-neutral-300 mt-1">
                  {formatCategoryLabel(data.package.category)}
                </p>
              </div>

              <div className="border-y border-[#2B3038] py-4 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-neutral-400">Order ID</span>
                  <span className="font-semibold tabular-nums break-all text-right">{data.orderId}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-neutral-400">Pendaftar</span>
                  <span className="font-semibold text-right">{data.applicant.name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-neutral-400">Mode Latihan</span>
                  <span className="font-medium text-right">{data.package.trainingMode}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-neutral-400">Status Akun</span>
                  <span className="font-semibold">{data.applicant.accountStatus}</span>
                </div>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wider text-neutral-400">Total Tagihan</p>
                <p className="font-display text-4xl font-extrabold tabular-nums mt-0.5">
                  {formatIdr(data.grossAmount)}
                </p>
                <p className="text-[11px] text-neutral-300">
                  {formatBillingSuffix(data.package.billingType) || 'Pembayaran paket'}
                </p>
              </div>
            </section>

            {/* Panel Midtrans Snap Resmi */}
            <section className="md:col-span-7 frc-card p-6 space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-[#E4E1D8] pb-3.5">
                <div>
                  <h2 className="font-display text-2xl font-bold uppercase text-[#111315]">
                    Popup Pembayaran Midtrans
                  </h2>
                  <p className="text-xs text-[#525860]">
                    {data.isConfigured
                      ? `Midtrans Snap resmi (${data.mode})`
                      : 'Menunggu konfigurasi kredensial Midtrans di .env'}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded border ${
                    data.status === 'Paid'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : data.status === 'Pending'
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : 'bg-red-50 text-red-700 border-red-200'
                  }`}
                >
                  {data.status}
                </span>
              </div>

              {!data.isConfigured && (
                <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3.5 text-xs text-red-900 leading-relaxed space-y-1">
                  <p className="font-bold">Kredensial Midtrans Belum Diisi</p>
                  <p>
                    Isi <code>MIDTRANS_MODE=sandbox</code>, <code>MIDTRANS_SERVER_KEY</code>, dan{' '}
                    <code>MIDTRANS_CLIENT_KEY</code> di file <code>.env</code> dari{' '}
                    <a
                      href="https://dashboard.sandbox.midtrans.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold"
                    >
                      Midtrans Sandbox Dashboard
                    </a>{' '}
                    (Settings &gt; Access Keys), lalu restart server.
                  </p>
                </div>
              )}

              {error && (
                <div role="alert" className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
                  {error}
                </div>
              )}
              {feedback && (
                <div role="status" className="rounded-md border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
                  {feedback}
                </div>
              )}

              {data.status === 'Paid' ? (
                <div className="space-y-4">
                  <div className="rounded-md border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950 space-y-1.5">
                    <p className="font-bold">Pembayaran Lunas &amp; Akun Sudah Aktif</p>
                    {data.invoiceNumber && (
                      <p className="text-xs">
                        No. Invoice: <strong className="tabular-nums">{data.invoiceNumber}</strong>
                      </p>
                    )}
                    <p className="text-xs">
                      Metode: <strong>{data.paymentType || 'midtrans'}</strong> / Waktu:{' '}
                      <span className="tabular-nums">
                        {data.paidAt ? new Date(data.paidAt).toLocaleString('id-ID') : '-'}
                      </span>
                    </p>
                    <p className="text-xs">
                      Akun Anda langsung aktif otomatis. Silakan masuk ke portal Member dengan email{' '}
                      <strong>{data.applicant.email}</strong>.
                    </p>
                  </div>
                  <a
                    href={`/api/v1/payments/${encodeURIComponent(data.orderId)}/invoice${data.receiptToken ? `?token=${encodeURIComponent(data.receiptToken)}` : ''}`}
                    className="frc-btn-dark flex min-h-[44px] w-full items-center justify-center text-sm"
                  >
                    Unduh Invoice (PDF)
                  </a>
                  <Link
                    href="/login"
                    className="frc-btn-primary flex min-h-[46px] w-full items-center justify-center text-sm"
                  >
                    Masuk ke Portal Member
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <button
                    type="button"
                    disabled={busy || !data.isConfigured || !data.snapToken}
                    onClick={openOfficialSnap}
                    className="frc-btn-primary w-full min-h-[46px] text-sm disabled:opacity-60"
                  >
                    {!data.isConfigured
                      ? 'Menunggu Key Midtrans di .env'
                      : snapReady
                        ? 'Buka Popup Pembayaran Midtrans'
                        : 'Memuat Popup Midtrans...'}
                  </button>

                  <button
                    type="button"
                    disabled={busy || !data.isConfigured}
                    onClick={() => void checkMidtransStatus()}
                    className="w-full min-h-[42px] rounded-md border border-[#CFCBC0] bg-white text-sm font-semibold text-[#111315] hover:bg-[#F6F5F1] disabled:opacity-60"
                  >
                    {busy ? 'Memeriksa ke Midtrans...' : 'Cek Status ke Midtrans'}
                  </button>

                  {data.snapRedirectUrl && data.snapRedirectUrl.startsWith('http') && (
                    <a
                      href={data.snapRedirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-center text-xs font-semibold text-[#9A280A] underline underline-offset-2"
                    >
                      Buka Halaman Pembayaran Midtrans (Tab Baru)
                    </a>
                  )}

                  {data.mode === 'sandbox' && data.simulatorUrl && (
                    <div className="rounded-md border border-[#E4E1D8] bg-[#F6F5F1] p-3.5 text-xs text-[#2D3238] space-y-1.5 leading-relaxed">
                      <p className="font-bold text-[#111315]">Panduan Uji Midtrans Simulator (Sandbox)</p>
                      <ol className="list-decimal list-inside space-y-1">
                        <li>Pilih metode bayar (mis. BCA VA, BNI VA, atau QRIS) pada popup Midtrans Snap.</li>
                        <li>Salin nomor Virtual Account / kode bayar yang muncul.</li>
                        <li>
                          Lunasi transaksi di{' '}
                          <a
                            href={data.simulatorUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#9A280A] underline"
                          >
                            Midtrans Payment Simulator
                          </a>
                          .
                        </li>
                        <li>Kembali ke halaman ini lalu klik <strong>Cek Status ke Midtrans</strong>. Akun otomatis aktif saat status lunas.</li>
                      </ol>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-3 border-t border-[#E4E1D8] flex justify-between text-xs text-[#525860]">
                <Link href="/login" className="underline hover:text-[#111315]">
                  Ke Halaman Login
                </Link>
                <Link href="/" className="underline hover:text-[#111315]">
                  Kembali ke Beranda
                </Link>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
