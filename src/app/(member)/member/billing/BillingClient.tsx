'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatBillingSuffix, formatCategoryLabel, formatIdr } from '@/lib/club-info';

interface PackageItem {
  id: number;
  code: string;
  category: string;
  name: string;
  priceIdr: number;
  billingType: string;
  trainingMode: string;
  frequencyNote: string;
}

interface PaymentItem {
  id: number;
  orderId: string;
  invoiceNumber: string | null;
  isRenewal: boolean;
  grossAmount: number;
  status: 'Pending' | 'Paid' | 'Failed' | 'Expired' | 'Cancelled';
  paymentType: string | null;
  paidAt: string | null;
  createdAt: string;
  package: { code: string; category: string; name: string; priceIdr: number; billingType: string };
}

interface BillingData {
  category: string;
  activePackage: PackageItem | null;
  packageExpiresAt: string | null;
  daysRemaining: number | null;
  isExpired: boolean;
  isExpiringSoon: boolean;
  eligiblePackages: PackageItem[];
  payments: PaymentItem[];
}

function statusBadge(status: PaymentItem['status']) {
  if (status === 'Paid') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (status === 'Pending') return 'bg-amber-50 text-amber-800 border border-amber-300';
  return 'bg-red-50 text-red-700 border border-red-200';
}

export function BillingClient() {
  const router = useRouter();
  const [data, setData] = useState<BillingData | null>(null);
  const [selectedCode, setSelectedCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/payments/my', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memuat informasi paket.' });
        return;
      }
      const d = json.data as BillingData;
      setData(d);
      setSelectedCode(d.activePackage?.code ?? d.eligiblePackages[0]?.code ?? '');
    } catch {
      setFeedback({ type: 'err', text: 'Tidak dapat terhubung ke server.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleRenew() {
    if (!selectedCode) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/payments/renew', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ package_code: selectedCode }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal membuat transaksi perpanjangan.' });
        return;
      }
      router.push(json.data.checkoutPath);
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="border-b border-[#E4E1D8] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Keanggotaan &amp; Transaksi</p>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
          Paket Aktif &amp; Invoice
        </h1>
        <p className="text-sm text-[#525860] mt-2">
          Pantau masa aktif paket, lakukan perpanjangan via Midtrans Snap, dan unduh invoice PDF resmi.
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

      {loading || !data ? (
        <p className="text-sm text-[#525860]">{loading ? 'Memuat rincian paket...' : 'Data tidak tersedia.'}</p>
      ) : (
        <>
          <section className="bg-[#111315] text-white rounded-xl p-6 border-t-4 border-[#C83812] grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A59]">
                {formatCategoryLabel(data.category)}
              </p>
              <h2 className="font-display text-3xl font-extrabold uppercase leading-none">
                {data.activePackage ? data.activePackage.name : 'Jalur Atlet (Tanpa Biaya Paket)'}
              </h2>
              {data.activePackage && (
                <p className="text-xs text-neutral-300">
                  {data.activePackage.trainingMode} / {formatIdr(data.activePackage.priceIdr)}
                  {formatBillingSuffix(data.activePackage.billingType)}
                </p>
              )}
            </div>

            <div className="md:col-span-5 md:text-right space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Status Masa Aktif
              </p>
              {data.category === 'Atlet' ? (
                <p className="font-display text-2xl font-bold uppercase text-white">Pembinaan Klub</p>
              ) : data.activePackage?.billingType === 'UntilTest' ? (
                <p className="font-display text-2xl font-bold uppercase text-emerald-300">Aktif Sampai Test</p>
              ) : data.packageExpiresAt ? (
                <>
                  <p
                    className={`font-display text-3xl font-extrabold tabular-nums ${
                      data.isExpired
                        ? 'text-red-400'
                        : data.isExpiringSoon
                          ? 'text-amber-300'
                          : 'text-white'
                    }`}
                  >
                    {data.isExpired
                      ? 'Masa Aktif Habis'
                      : `Sisa ${data.daysRemaining} Hari`}
                  </p>
                  <p className="text-xs text-neutral-300 tabular-nums">
                    Berlaku s.d.{' '}
                    {new Date(data.packageExpiresAt).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </>
              ) : (
                <p className="text-sm text-neutral-300">Belum ada masa aktif tercatat.</p>
              )}
            </div>
          </section>

          {data.eligiblePackages.length > 0 && (
            <section className="frc-card p-5 sm:p-6 space-y-4">
              <div className="border-b border-[#E4E1D8] pb-3">
                <h2 className="font-display text-2xl font-bold uppercase text-[#111315]">
                  Perpanjang / Ganti Paket Bulanan
                </h2>
                <p className="text-xs text-[#525860] mt-1">
                  Perpanjangan paket bulanan otomatis menambah 30 hari dari tanggal berakhir terakhir (atau hari ini jika sudah habis).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.eligiblePackages.map((pkg) => {
                  const active = selectedCode === pkg.code;
                  return (
                    <label
                      key={pkg.code}
                      className={`rounded-lg border p-4 cursor-pointer transition-colors space-y-1.5 ${
                        active
                          ? 'border-[#C83812] bg-[#FDF1ED]'
                          : 'border-[#CFCBC0] bg-white hover:bg-[#F6F5F1]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-sm text-[#111315]">{pkg.name}</span>
                        <input
                          type="radio"
                          name="renewal_pkg"
                          value={pkg.code}
                          checked={active}
                          onChange={() => setSelectedCode(pkg.code)}
                          className="h-4 w-4 accent-[#C83812] mt-0.5"
                        />
                      </div>
                      <p className="font-display text-2xl font-extrabold text-[#111315] tabular-nums">
                        {formatIdr(pkg.priceIdr)}
                      </p>
                      <p className="text-[11px] text-[#525860]">
                        {formatBillingSuffix(pkg.billingType) || 'Sekali bayar'} / {pkg.trainingMode}
                      </p>
                    </label>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={busy || !selectedCode}
                  onClick={() => void handleRenew()}
                  className="frc-btn-primary min-h-[46px] px-6 text-sm disabled:opacity-60"
                >
                  {busy ? 'Membuka Midtrans...' : 'Perpanjang Paket via Midtrans'}
                </button>
              </div>
            </section>
          )}

          <section className="frc-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E4E1D8] bg-[#F6F5F1]">
              <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
                Riwayat Pembayaran &amp; Invoice PDF ({data.payments.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-xs font-semibold uppercase tracking-wider text-[#525860]">
                  <tr>
                    <th className="px-4 py-3">Invoice / Order</th>
                    <th className="px-4 py-3">Paket</th>
                    <th className="px-4 py-3">Nominal</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1D8]">
                  {data.payments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-[#525860]">
                        Belum ada riwayat transaksi pembayaran.
                      </td>
                    </tr>
                  ) : (
                    data.payments.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F6F5F1]/60">
                        <td className="px-4 py-3.5 text-xs">
                          <p className="font-semibold text-[#111315] tabular-nums">
                            {p.invoiceNumber || '-'}
                          </p>
                          <p className="text-[#525860] tabular-nums">
                            {p.orderId} {p.isRenewal ? '(Perpanjangan)' : '(Baru)'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <p className="font-semibold text-[#111315]">{p.package.name}</p>
                          <p className="text-[#525860] tabular-nums">
                            {p.paidAt ? new Date(p.paidAt).toLocaleString('id-ID') : new Date(p.createdAt).toLocaleString('id-ID')}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 font-semibold tabular-nums whitespace-nowrap">
                          {formatIdr(p.grossAmount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${statusBadge(p.status)}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          {p.status === 'Paid' ? (
                            <a
                              href={`/api/v1/payments/${encodeURIComponent(p.orderId)}/invoice`}
                              className="inline-flex min-h-[38px] items-center rounded-md border border-[#111315] bg-[#111315] px-3 text-xs font-semibold text-white hover:bg-[#252A31]"
                            >
                              Unduh Invoice PDF
                            </a>
                          ) : p.status === 'Pending' ? (
                            <a
                              href={`/payment/checkout/${encodeURIComponent(p.orderId)}`}
                              className="inline-flex min-h-[38px] items-center rounded-md border border-[#C83812] bg-white px-3 text-xs font-semibold text-[#9A280A] hover:bg-[#FDF1ED]"
                            >
                              Lanjutkan Bayar
                            </a>
                          ) : (
                            <span className="text-xs text-[#525860]">-</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
