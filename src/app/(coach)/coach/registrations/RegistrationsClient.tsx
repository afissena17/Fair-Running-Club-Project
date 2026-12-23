'use client';

import { useCallback, useEffect, useState } from 'react';
import { formatCategoryLabel, formatIdr } from '@/lib/club-info';

type RegStatus = 'Pending' | 'Approved' | 'Rejected';
type MemberCategory = 'Atlet' | 'PrivateRunners' | 'Casis';

interface RegistrationRow {
  id: number;
  requestedCategory: MemberCategory;
  submittedAt: string;
  status: RegStatus;
  reviewedAt: string | null;
  rejectionReason: string | null;
  package: {
    code: string;
    name: string;
    priceIdr: number;
    billingType: string;
  } | null;
  payments: Array<{
    orderId: string;
    status: string;
    grossAmount: number;
    paidAt: string | null;
  }>;
  user: {
    id: number;
    name: string;
    email: string;
    accountStatus: string;
    profile: {
      phone: string | null;
      category: MemberCategory;
    } | null;
  };
  reviewer: {
    id: number;
    name: string;
  } | null;
}

const FILTER_TABS: Array<{ key: 'PendingAtlet' | 'AllAtlet' | 'PaidTracks' | 'All'; label: string }> = [
  { key: 'PendingAtlet', label: 'Antrean Seleksi Atlet' },
  { key: 'AllAtlet', label: 'Riwayat Atlet' },
  { key: 'PaidTracks', label: 'Private Runners & Casis' },
  { key: 'All', label: 'Semua' },
];

function statusBadge(status: RegStatus) {
  if (status === 'Approved') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (status === 'Rejected') return 'bg-red-50 text-red-700 border border-red-200';
  return 'bg-amber-50 text-amber-800 border border-amber-300';
}

export function RegistrationsClient() {
  const [tab, setTab] = useState<'PendingAtlet' | 'AllAtlet' | 'PaidTracks' | 'All'>('PendingAtlet');
  const [rows, setRows] = useState<RegistrationRow[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadData = useCallback(async (activeTab: typeof tab) => {
    setLoading(true);
    try {
      let url = '/api/v1/registrations';
      if (activeTab === 'PendingAtlet') url = '/api/v1/registrations?status=Pending&category=Atlet';
      else if (activeTab === 'AllAtlet') url = '/api/v1/registrations?category=Atlet';

      const res = await fetch(url, { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memuat daftar pendaftaran.' });
        return;
      }
      let list = json.data as RegistrationRow[];
      if (activeTab === 'PaidTracks') {
        list = list.filter((r) => r.requestedCategory === 'PrivateRunners' || r.requestedCategory === 'Casis');
      }
      setRows(list);
      setSelectedId((prev) => (prev && list.some((r) => r.id === prev) ? prev : list[0]?.id ?? null));
    } catch {
      setFeedback({ type: 'err', text: 'Tidak dapat terhubung ke server.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(tab);
  }, [tab, loadData]);

  const selected = rows.find((r) => r.id === selectedId) ?? null;

  async function handleApproveAtlet() {
    if (!selected) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/registrations/${selected.id}/approve`, {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal menerima pengajuan Atlet.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Pengajuan ${selected.user.name} diterima sebagai Atlet.` });
      setRejectionReason('');
      await loadData(tab);
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRejectAtlet() {
    if (!selected) return;
    if (rejectionReason.trim().length < 3) {
      setFeedback({ type: 'err', text: 'Alasan penolakan wajib diisi minimal 3 karakter.' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/registrations/${selected.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejection_reason: rejectionReason.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal menolak pengajuan Atlet.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Pengajuan Atlet ${selected.user.name} ditolak.` });
      setRejectionReason('');
      await loadData(tab);
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="border-b border-[#E4E1D8] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Keanggotaan</p>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
          Seleksi Atlet &amp; Pendaftaran
        </h1>
        <p className="text-sm text-[#525860] mt-2">
          Coach hanya menyeleksi (diterima atau ditolak) pendaftar jalur{' '}
          <strong className="text-[#111315]">Atlet</strong>. Pendaftar{' '}
          <strong className="text-[#111315]">Private Runners</strong> dan{' '}
          <strong className="text-[#111315]">Casis</strong> aktif otomatis setelah pembayaran
          Midtrans berhasil.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setFeedback(null);
              setTab(t.key);
            }}
            className={`min-h-[40px] px-4 rounded-md text-sm font-semibold border transition-colors ${
              tab === t.key
                ? 'bg-[#111315] text-white border-[#111315]'
                : 'bg-white text-[#111315] border-[#CFCBC0] hover:bg-[#F6F5F1]'
            }`}
          >
            {t.label}
          </button>
        ))}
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

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* List */}
        <div className="lg:col-span-2 frc-card overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E4E1D8] bg-[#F6F5F1] flex items-center justify-between">
            <h2 className="font-display text-lg font-bold uppercase text-[#111315]">
              Daftar Pengajuan
            </h2>
            <span className="text-xs font-semibold text-[#525860] tabular-nums">{rows.length} data</span>
          </div>

          {loading ? (
            <p className="p-5 text-sm text-[#525860]">Memuat data pendaftaran...</p>
          ) : rows.length === 0 ? (
            <p className="p-5 text-sm text-[#525860]">Tidak ada pengajuan pada tab ini.</p>
          ) : (
            <ul className="divide-y divide-[#E4E1D8]">
              {rows.map((r) => {
                const active = r.id === selectedId;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(r.id);
                        setRejectionReason('');
                        setFeedback(null);
                      }}
                      className={`w-full text-left px-4 py-3.5 transition-colors border-l-4 ${
                        active
                          ? 'bg-[#FDF1ED] border-[#C83812]'
                          : 'border-transparent hover:bg-[#F6F5F1]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#111315] truncate">{r.user.name}</p>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded shrink-0 ${statusBadge(r.status)}`}>
                          {r.status}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#9A280A] mt-0.5">
                        {formatCategoryLabel(r.requestedCategory)}
                        {r.package ? ` / ${r.package.name}` : ''}
                      </p>
                      <p className="text-[11px] text-[#525860] mt-1 tabular-nums">
                        #REG-{r.id} / {new Date(r.submittedAt).toLocaleDateString('id-ID')}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Detail */}
        <div className="lg:col-span-3 frc-card p-5 sm:p-6">
          {!selected ? (
            <p className="text-sm text-[#525860]">Pilih pendaftar dari daftar untuk melihat detail pengajuan.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#E4E1D8] pb-4">
                <div>
                  <h2 className="font-display text-3xl font-extrabold uppercase text-[#111315] leading-none">
                    {selected.user.name}
                  </h2>
                  <p className="text-xs font-semibold text-[#525860] mt-1 tabular-nums">
                    #REG-{selected.id} / {formatCategoryLabel(selected.requestedCategory)}
                  </p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded ${statusBadge(selected.status)}`}>
                  {selected.status}
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="border-b border-[#E4E1D8] pb-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#525860]">Email</dt>
                  <dd className="font-semibold text-[#111315] mt-0.5 break-all">{selected.user.email}</dd>
                </div>
                <div className="border-b border-[#E4E1D8] pb-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#525860]">Nomor Telepon</dt>
                  <dd className="font-semibold text-[#111315] mt-0.5 tabular-nums">{selected.user.profile?.phone || '-'}</dd>
                </div>
                <div className="border-b border-[#E4E1D8] pb-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#525860]">Tanggal Pengajuan</dt>
                  <dd className="font-semibold text-[#111315] mt-0.5 tabular-nums">
                    {new Date(selected.submittedAt).toLocaleString('id-ID')}
                  </dd>
                </div>
                <div className="border-b border-[#E4E1D8] pb-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#525860]">Status Akun</dt>
                  <dd className="font-semibold text-[#111315] mt-0.5">{selected.user.accountStatus}</dd>
                </div>
              </dl>

              {selected.requestedCategory !== 'Atlet' ? (
                <div className="rounded-md border border-[#E4E1D8] bg-[#F6F5F1] p-4 text-sm text-[#2D3238] space-y-2">
                  <p className="font-bold text-[#111315]">
                    Jalur Berbayar (Aktivasi Otomatis via Midtrans)
                  </p>
                  {selected.package && (
                    <p className="text-xs">
                      Paket: <strong>{selected.package.name}</strong> ({formatIdr(selected.package.priceIdr)})
                    </p>
                  )}
                  {selected.payments[0] ? (
                    <p className="text-xs tabular-nums">
                      Order: <strong>{selected.payments[0].orderId}</strong> / Status pembayaran:{' '}
                      <strong>{selected.payments[0].status}</strong>
                    </p>
                  ) : (
                    <p className="text-xs text-[#525860]">Belum ada transaksi pembayaran tercatat.</p>
                  )}
                  <p className="text-xs text-[#525860]">
                    Coach tidak perlu menekan Terima/Tolak pada jalur Private Runners atau Casis.
                  </p>
                </div>
              ) : selected.status === 'Pending' ? (
                <div className="space-y-4 pt-2 border-t border-[#E4E1D8]">
                  <div>
                    <label htmlFor="reason" className="block text-sm font-semibold text-[#111315] mb-1.5">
                      Alasan Penolakan (wajib jika menolak Atlet)
                    </label>
                    <textarea
                      id="reason"
                      rows={3}
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Tuliskan alasan singkat bila pengajuan Atlet ditolak..."
                      className="w-full rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315]"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5 justify-end">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleRejectAtlet}
                      className="min-h-[44px] px-4 py-2 rounded-md text-sm font-semibold border border-[#CFCBC0] bg-white text-[#111315] hover:bg-[#F6F5F1] disabled:opacity-60"
                    >
                      Tolak Pengajuan
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleApproveAtlet}
                      className="frc-btn-primary min-h-[44px] px-5 py-2 text-sm disabled:opacity-60"
                    >
                      {submitting ? 'Memproses...' : 'Terima Sebagai Atlet'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-md border border-[#E4E1D8] bg-[#F6F5F1] p-4 text-sm text-[#2D3238] space-y-1">
                  <p>
                    Diproses oleh: <strong>{selected.reviewer?.name || 'Coach'}</strong> pada{' '}
                    <span className="tabular-nums">
                      {selected.reviewedAt ? new Date(selected.reviewedAt).toLocaleString('id-ID') : '-'}
                    </span>
                  </p>
                  {selected.status === 'Rejected' && (
                    <p>
                      Alasan penolakan: <strong>{selected.rejectionReason || '-'}</strong>
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
