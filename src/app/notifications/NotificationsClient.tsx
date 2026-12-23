'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

interface NotifRow {
  id: number;
  type: string;
  title: string;
  message: string;
  relatedEntityType: string | null;
  relatedEntityId: number | null;
  isRead: boolean;
  createdAt: string;
}

function getEntityLink(type: string | null, role: 'Coach' | 'Member'): string | null {
  if (!type) return null;
  if (type === 'activity') return role === 'Coach' ? '/coach/reports' : '/member/activities';
  if (type === 'manual_report') return role === 'Coach' ? '/coach/reports' : '/member/reports/new';
  if (type === 'program_assignment') return role === 'Coach' ? '/coach/assignments' : '/member/schedule';
  if (type === 'evaluation') return role === 'Coach' ? '/coach/monitoring' : '/member/dashboard';
  if (type === 'registration') return role === 'Coach' ? '/coach/registrations' : '/member/dashboard';
  return null;
}

export function NotificationsClient({ role }: { role: 'Coach' | 'Member' }) {
  const [items, setItems] = useState<NotifRow[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadNotifs = useCallback(async () => {
    setLoading(true);
    try {
      const qs = unreadOnly ? '?unreadOnly=true' : '';
      const res = await fetch(`/api/v1/notifications${qs}`, { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) {
        setItems(json.data as NotifRow[]);
        setUnreadCount(json.meta?.unread_count ?? 0);
      }
    } finally {
      setLoading(false);
    }
  }, [unreadOnly]);

  useEffect(() => {
    loadNotifs();
  }, [loadNotifs]);

  async function markRead(id: number) {
    setBusy(true);
    try {
      await fetch(`/api/v1/notifications/${id}/read`, { method: 'PATCH' });
      await loadNotifs();
    } finally {
      setBusy(false);
    }
  }

  async function markAllRead() {
    setBusy(true);
    try {
      await fetch('/api/v1/notifications/read-all', { method: 'PATCH' });
      await loadNotifs();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E1D8] pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Informasi Akun</p>
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
            Pusat Notifikasi
          </h1>
          <p className="text-sm text-[#525860] mt-2 tabular-nums">
            Notifikasi dalam aplikasi (<em>in-app</em>) milik akun Anda ({unreadCount} belum dibaca).
          </p>
        </div>
        <button
          type="button"
          disabled={busy || unreadCount === 0}
          onClick={markAllRead}
          className="min-h-[44px] px-4 rounded-md border border-[#CFCBC0] bg-white text-sm font-semibold text-[#111315] hover:bg-[#F6F5F1] disabled:opacity-50"
        >
          Tandai Semua Dibaca
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setUnreadOnly(false)}
          className={`min-h-[40px] px-4 rounded-md text-sm font-semibold border transition-colors ${
            !unreadOnly ? 'bg-[#111315] text-white border-[#111315]' : 'bg-white text-[#111315] border-[#CFCBC0] hover:bg-[#F6F5F1]'
          }`}
        >
          Semua
        </button>
        <button
          type="button"
          onClick={() => setUnreadOnly(true)}
          className={`min-h-[40px] px-4 rounded-md text-sm font-semibold border transition-colors tabular-nums ${
            unreadOnly ? 'bg-[#111315] text-white border-[#111315]' : 'bg-white text-[#111315] border-[#CFCBC0] hover:bg-[#F6F5F1]'
          }`}
        >
          Belum Dibaca ({unreadCount})
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="text-sm text-[#525860]">Memuat notifikasi...</p>
        ) : items.length === 0 ? (
          <div className="frc-card p-6 text-sm text-[#525860]">
            Tidak ada notifikasi {unreadOnly ? 'yang belum dibaca' : 'saat ini'}.
          </div>
        ) : (
          items.map((n) => {
            const href = getEntityLink(n.relatedEntityType, role);
            return (
              <div
                key={n.id}
                className={`rounded-xl border p-4 sm:p-5 space-y-2.5 ${
                  n.isRead
                    ? 'bg-white border-[#E4E1D8]'
                    : 'bg-[#FDF1ED] border-[#E8B8A9] border-l-4 border-l-[#C83812]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className={`text-sm ${n.isRead ? 'font-semibold text-[#111315]' : 'font-bold text-[#111315]'}`}>
                    {n.title}
                  </p>
                  <span className="text-xs text-[#525860] shrink-0 tabular-nums">
                    {new Date(n.createdAt).toLocaleString('id-ID')}
                  </span>
                </div>
                <p className="text-xs text-[#2D3238] leading-relaxed">{n.message}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {href && (
                    <Link
                      href={href}
                      className="inline-flex min-h-[38px] items-center px-3 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold text-[#111315] hover:bg-[#F6F5F1]"
                    >
                      Lihat Terkait
                    </Link>
                  )}
                  {!n.isRead && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => markRead(n.id)}
                      className="frc-btn-primary min-h-[38px] px-3 text-xs"
                    >
                      Tandai Dibaca
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
