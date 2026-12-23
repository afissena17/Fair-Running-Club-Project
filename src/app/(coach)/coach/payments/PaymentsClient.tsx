'use client';

import { useCallback, useEffect, useState } from 'react';
import { formatCategoryShort, formatIdr } from '@/lib/club-info';

type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Expired' | 'Cancelled';

interface PaymentRow {
  id: number;
  orderId: string;
  invoiceNumber: string | null;
  isRenewal: boolean;
  grossAmount: number;
  status: PaymentStatus;
  provider: string;
  isSimulation: boolean;
  paymentType: string | null;
  midtransStatus: string | null;
  paidAt: string | null;
  createdAt: string;
  user: { id: number; name: string; email: string; accountStatus: string };
  package: { code: string; category: string; name: string; priceIdr: number; billingType: string };
}

function statusStyle(status: PaymentStatus) {
  if (status === 'Paid') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (status === 'Pending') return 'bg-amber-50 text-amber-800 border border-amber-300';
  return 'bg-red-50 text-red-700 border border-red-200';
}

export function PaymentsClient() {
  const [filter, setFilter] = useState<'All' | PaymentStatus>('All');
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPayments = useCallback(async (st: typeof filter) => {
    setLoading(true);
    setError('');
    try {
      const qs = st === 'All' ? '' : `?status=${st}`;
      const res = await fetch(`/api/v1/payments${qs}`, { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || 'Gagal memuat riwayat pembayaran.');
        return;
      }
      setRows(json.data as PaymentRow[]);
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments(filter);
  }, [filter, loadPayments]);

  const totalPaid = rows
    .filter((r) => r.status === 'Paid')
    .reduce((sum, r) => sum + r.grossAmount, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E1D8] pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Keanggotaan &amp; Transaksi</p>
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
            Pembayaran Midtrans
          </h1>
          <p className="text-sm text-[#525860] mt-2">
            Rekap transaksi paket <strong className="text-[#111315]">Private Runners</strong> dan{' '}
            <strong className="text-[#111315]">Casis</strong>. Akun otomatis aktif saat status{' '}
            <strong className="text-[#111315]">Paid</strong>.
          </p>
        </div>
        <div className="bg-[#111315] text-white rounded-xl px-5 py-3 border-t-4 border-[#C83812] shrink-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-300">
            Total Lunas (Tampil)
          </p>
          <p className="font-display text-3xl font-extrabold tabular-nums mt-0.5">
            {formatIdr(totalPaid)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(['All', 'Paid', 'Pending', 'Expired', 'Cancelled', 'Failed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`min-h-[40px] px-3.5 rounded-md text-xs font-semibold border transition-colors ${
                filter === st
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-white text-[#111315] border-[#CFCBC0] hover:bg-[#F6F5F1]'
              }`}
            >
              {st === 'All' ? 'Semua' : st}
            </button>
          ))}
        </div>
        <a
          href={`/api/v1/exports/payments${filter !== 'All' ? `?status=${filter}` : ''}`}
          className="inline-flex min-h-[40px] items-center rounded-md border border-[#111315] bg-white px-4 text-xs font-semibold text-[#111315] hover:bg-[#F6F5F1]"
        >
          Ekspor Rekap CSV
        </a>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="frc-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-xs font-semibold uppercase tracking-wider text-[#525860]">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Jalur / Paket</th>
                <th className="px-4 py-3">Nominal</th>
                <th className="px-4 py-3">Metode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Waktu Lunas</th>
                <th className="px-4 py-3 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E1D8]">
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-[#525860]">Memuat transaksi...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-[#525860]">Belum ada transaksi pada filter ini.</td></tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F6F5F1]/60">
                    <td className="px-4 py-3.5 text-xs font-semibold tabular-nums whitespace-nowrap">
                      <p>{r.orderId}</p>
                      {r.invoiceNumber && (
                        <p className="text-[11px] font-normal text-[#525860]">{r.invoiceNumber}</p>
                      )}
                      {r.isRenewal && (
                        <span className="mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold bg-[#FDF1ED] text-[#9A280A] border border-[#F0C2B5]">
                          Perpanjangan
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#111315]">{r.user.name}</p>
                      <p className="text-xs text-[#525860]">{r.user.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-[#111315]">{formatCategoryShort(r.package.category)}</p>
                      <p className="text-[#525860]">{r.package.name}</p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums whitespace-nowrap">
                      {formatIdr(r.grossAmount)}
                    </td>
                    <td className="px-4 py-3.5 text-xs uppercase text-[#525860]">
                      {r.paymentType || '-'}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${statusStyle(r.status)}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs tabular-nums whitespace-nowrap text-[#525860]">
                      {r.paidAt ? new Date(r.paidAt).toLocaleString('id-ID') : '-'}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {r.status === 'Paid' ? (
                        <a
                          href={`/api/v1/payments/${encodeURIComponent(r.orderId)}/invoice`}
                          className="inline-flex min-h-[34px] items-center rounded border border-[#CFCBC0] bg-white px-2.5 text-[11px] font-semibold text-[#111315] hover:bg-[#F6F5F1]"
                        >
                          PDF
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
      </div>
    </div>
  );
}
