'use client';

import { useCallback, useEffect, useState } from 'react';
import { formatIdr } from '@/lib/club-info';

type MemberCategory = 'Atlet' | 'PrivateRunners' | 'Casis';
type AccountStatus = 'Active' | 'Inactive';

interface MemberRow {
  id: number;
  name: string;
  email: string;
  accountStatus: AccountStatus;
  category: MemberCategory;
  packageExpiresAt?: string | null;
  package: { code: string; name: string; priceIdr: number; billingType: string } | null;
  latestPaymentStatus: string | null;
  phone: string | null;
  gender: string | null;
  createdAt: string;
}

export function MembersClient() {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [q, setQ] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | MemberCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | AccountStatus>('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== 'All') params.set('category', categoryFilter);
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (q.trim()) params.set('q', q.trim());

      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await fetch(`/api/v1/members${qs}`, { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memuat daftar Member.' });
        return;
      }
      setMembers(json.data as MemberRow[]);
    } catch {
      setFeedback({ type: 'err', text: 'Tidak dapat terhubung ke server.' });
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, statusFilter, q]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  async function handleCategoryChange(memberId: number, category: MemberCategory) {
    setBusyId(memberId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/members/${memberId}/category`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memperbarui kategori.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Kategori diperbarui.` });
      await loadMembers();
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusToggle(member: MemberRow) {
    const nextStatus: AccountStatus = member.accountStatus === 'Active' ? 'Inactive' : 'Active';
    setBusyId(member.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/members/${member.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memperbarui status akun.' });
        return;
      }
      setFeedback({
        type: 'ok',
        text: `Akun ${member.name} sekarang berstatus ${nextStatus}.`,
      });
      await loadMembers();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="border-b border-[#E4E1D8] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Keanggotaan</p>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
          Kelola Member
        </h1>
        <p className="text-sm text-[#525860] mt-2">
          Daftar anggota aktif/nonaktif beserta jalur (<strong className="text-[#111315]">Atlet</strong>,{' '}
          <strong className="text-[#111315]">Private Runners</strong>,{' '}
          <strong className="text-[#111315]">Casis</strong>) dan paket latihan terdaftar.
        </p>
      </div>

      <div className="frc-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="member-search" className="sr-only">Cari Member</label>
          <input
            id="member-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama atau email Member..."
            className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] placeholder:text-[#737982]"
          />
        </div>
        <div>
          <label htmlFor="member-cat-filter" className="sr-only">Filter kategori</label>
          <select
            id="member-cat-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | MemberCategory)}
            className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] bg-white"
          >
            <option value="All">Semua Jalur</option>
            <option value="Atlet">Atlet</option>
            <option value="PrivateRunners">Private Runners</option>
            <option value="Casis">Casis (Calon Siswa)</option>
          </select>
        </div>
        <div>
          <label htmlFor="member-status-filter" className="sr-only">Filter status</label>
          <select
            id="member-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | AccountStatus)}
            className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] bg-white"
          >
            <option value="All">Semua Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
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

      <div className="frc-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-xs font-semibold uppercase tracking-wider text-[#525860]">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Jalur</th>
                <th className="px-4 py-3">Paket Aktif</th>
                <th className="px-4 py-3">Status Akun</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E1D8]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#525860]">
                    Memuat daftar Member...
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#525860]">
                    Tidak ada Member yang sesuai filter pencarian.
                  </td>
                </tr>
              ) : (
                members.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F6F5F1]/60">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#111315]">{m.name}</p>
                      <p className="text-xs text-[#525860]">{m.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Jalur ${m.name}`}
                        disabled={busyId === m.id}
                        value={m.category}
                        onChange={(e) => handleCategoryChange(m.id, e.target.value as MemberCategory)}
                        className="min-h-[38px] rounded-md border border-[#CFCBC0] px-2.5 py-1 text-xs font-semibold bg-white text-[#111315] disabled:opacity-60"
                      >
                        <option value="Atlet">Atlet</option>
                        <option value="PrivateRunners">Private Runners</option>
                        <option value="Casis">Casis</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {m.package ? (
                        <div className="space-y-0.5">
                          <p className="font-semibold text-[#111315]">{m.package.name}</p>
                          <p className="text-[#525860] tabular-nums">
                            {formatIdr(m.package.priceIdr)}
                            {m.latestPaymentStatus ? ` / ${m.latestPaymentStatus}` : ''}
                          </p>
                          {m.packageExpiresAt && (() => {
                            const days = Math.ceil((new Date(m.packageExpiresAt).getTime() - Date.now()) / 86400000);
                            const label = days <= 0
                              ? 'Kedaluwarsa'
                              : `Aktif s.d. ${new Date(m.packageExpiresAt).toLocaleDateString('id-ID')}`;
                            return (
                              <span
                                className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold border ${
                                  days <= 0
                                    ? 'bg-red-50 text-red-700 border-red-200'
                                    : days <= 5
                                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}
                              >
                                {label}
                              </span>
                            );
                          })()}
                        </div>
                      ) : (
                        <span className="text-[#525860]">Seleksi Klub</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded border ${
                          m.accountStatus === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {m.accountStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => handleStatusToggle(m)}
                        className="min-h-[38px] px-3 py-1 rounded-md text-xs font-semibold border border-[#CFCBC0] bg-white text-[#111315] hover:bg-[#F6F5F1] disabled:opacity-60"
                      >
                        {m.accountStatus === 'Active' ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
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
