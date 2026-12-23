'use client';

import { useCallback, useEffect, useState } from 'react';

interface DuplicateWarning {
  kind: 'activity' | 'manual_report';
  id: number;
  source: string;
  status?: string;
  reason: string;
}

interface ReportRow {
  id: number;
  activityDate: string;
  activityType: string;
  distance: number | null;
  duration: number | null;
  movingTime: number | null;
  averagePace: number | null;
  averageHeartRate: number | null;
  cadence: number | null;
  elevationGain: number | null;
  calories: number | null;
  status: 'Pending' | 'Approved' | 'Rejected';
  rejectionReason: string | null;
  duplicateWarnings: DuplicateWarning[];
  user?: { id: number; name: string; email: string; profile?: { category: string } | null };
  evidence: Array<{ id: number; fileName: string; fileSize: number; mimeType: string }>;
  createdAt: string;
}

interface ActivityRow {
  id: number;
  source: 'Garmin' | 'COROS' | 'Manual';
  activityDate: string;
  activityType: string;
  distance: number | null;
  duration: number | null;
  reviewFlag: 'Imported' | 'Flagged' | 'ManualApproved';
  flagReason: string | null;
  user?: { id: number; name: string; email: string; profile?: { category: string } | null };
}

function reportBadge(status: ReportRow['status']) {
  if (status === 'Approved') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (status === 'Rejected') return 'bg-red-50 text-red-700 border border-red-200';
  return 'bg-amber-50 text-amber-800 border border-amber-300';
}

export function CoachReportsClient() {
  const [tab, setTab] = useState<'reports' | 'activities'>('reports');

  const [reportFilter, setReportFilter] = useState<'Pending' | 'Approved' | 'Rejected' | 'All'>('Pending');
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [loadingReports, setLoadingReports] = useState(true);

  const [activities, setActivities] = useState<ActivityRow[]>([]);
  const [sourceFilter, setSourceFilter] = useState('');
  const [flagFilter, setFlagFilter] = useState('');
  const [flaggingId, setFlaggingId] = useState<number | null>(null);
  const [flagReason, setFlagReason] = useState('');
  const [loadingActivities, setLoadingActivities] = useState(false);

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadReports = useCallback(async (st: typeof reportFilter) => {
    setLoadingReports(true);
    try {
      const qs = st === 'All' ? '' : `?status=${st}`;
      const res = await fetch(`/api/v1/manual-reports${qs}`, { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memuat laporan manual.' });
        return;
      }
      const list = json.data as ReportRow[];
      setReports(list);
      setSelectedReportId((prev) => (prev && list.some((r) => r.id === prev) ? prev : list[0]?.id ?? null));
    } finally {
      setLoadingReports(false);
    }
  }, []);

  const loadActivities = useCallback(async () => {
    setLoadingActivities(true);
    try {
      const sp = new URLSearchParams();
      if (sourceFilter) sp.set('source', sourceFilter);
      if (flagFilter) sp.set('flag', flagFilter);
      const qs = sp.toString() ? `?${sp.toString()}` : '';
      const res = await fetch(`/api/v1/activities${qs}`, { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) setActivities(json.data as ActivityRow[]);
    } finally {
      setLoadingActivities(false);
    }
  }, [sourceFilter, flagFilter]);

  useEffect(() => {
    if (tab === 'reports') loadReports(reportFilter);
    else loadActivities();
  }, [tab, reportFilter, loadReports, loadActivities]);

  const selected = reports.find((r) => r.id === selectedReportId) ?? null;

  async function handleApprove() {
    if (!selected) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/manual-reports/${selected.id}/approve`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal menyetujui laporan.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Laporan #${selected.id} disetujui dan masuk Activity resmi (#${json.data.activityId}).` });
      await loadReports(reportFilter);
    } finally {
      setBusy(false);
    }
  }

  async function handleReject() {
    if (!selected) return;
    if (rejectReason.trim().length < 3) {
      setFeedback({ type: 'err', text: 'Alasan penolakan wajib diisi minimal 3 karakter.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/manual-reports/${selected.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejection_reason: rejectReason.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal menolak laporan.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Laporan #${selected.id} ditolak.` });
      setRejectReason('');
      await loadReports(reportFilter);
    } finally {
      setBusy(false);
    }
  }

  async function handleFlagSubmit(activityId: number) {
    if (flagReason.trim().length < 3) {
      setFeedback({ type: 'err', text: 'Alasan penandaan (flag) wajib minimal 3 karakter.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/activities/${activityId}/flag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flag_reason: flagReason.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal menandai aktivitas.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Aktivitas #${activityId} berhasil ditandai (Flagged) tanpa menghapus data.` });
      setFlaggingId(null);
      setFlagReason('');
      await loadActivities();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="border-b border-[#E4E1D8] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Latihan &amp; Validasi</p>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
          Validasi Laporan &amp; Aktivitas Resmi
        </h1>
        <p className="text-sm text-[#525860] mt-2">
          Periksa bukti privat, indikasi duplikasi, dan validasi laporan manual Member, atau tandai (<em>Flag</em>) aktivitas resmi bermasalah tanpa menghapus riwayat.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#E4E1D8] pb-3">
        <button
          type="button"
          onClick={() => { setFeedback(null); setTab('reports'); }}
          className={`min-h-[42px] px-4 rounded-md text-sm font-semibold border transition-colors ${
            tab === 'reports' ? 'bg-[#111315] text-white border-[#111315]' : 'bg-white border-[#CFCBC0] text-[#111315] hover:bg-[#F6F5F1]'
          }`}
        >
          Validasi Laporan Manual
        </button>
        <button
          type="button"
          onClick={() => { setFeedback(null); setTab('activities'); }}
          className={`min-h-[42px] px-4 rounded-md text-sm font-semibold border transition-colors ${
            tab === 'activities' ? 'bg-[#111315] text-white border-[#111315]' : 'bg-white border-[#CFCBC0] text-[#111315] hover:bg-[#F6F5F1]'
          }`}
        >
          Aktivitas Resmi &amp; Flag
        </button>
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

      {tab === 'reports' ? (
        <>
          <div className="flex flex-wrap gap-2">
            {(['Pending', 'Approved', 'Rejected', 'All'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => { setFeedback(null); setReportFilter(st); }}
                className={`min-h-[38px] px-3.5 rounded-md text-xs font-semibold border transition-colors ${
                  reportFilter === st
                    ? 'bg-[#C83812] text-white border-[#C83812]'
                    : 'bg-white text-[#111315] border-[#CFCBC0] hover:bg-[#F6F5F1]'
                }`}
              >
                {st === 'All' ? 'Semua' : st}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <div className="lg:col-span-2 frc-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E4E1D8] bg-[#F6F5F1] flex justify-between items-center">
                <span className="font-display text-lg font-bold uppercase text-[#111315]">Antrean Laporan</span>
                <span className="text-xs font-semibold text-[#525860] tabular-nums">{reports.length} data</span>
              </div>
              {loadingReports ? (
                <p className="p-5 text-sm text-[#525860]">Memuat antrean laporan...</p>
              ) : reports.length === 0 ? (
                <p className="p-5 text-sm text-[#525860]">Tidak ada laporan pada filter ini.</p>
              ) : (
                <ul className="divide-y divide-[#E4E1D8]">
                  {reports.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => { setSelectedReportId(r.id); setRejectReason(''); setFeedback(null); }}
                        className={`w-full text-left px-4 py-3.5 border-l-4 transition-colors ${
                          r.id === selectedReportId ? 'bg-[#FDF1ED] border-[#C83812]' : 'border-transparent hover:bg-[#F6F5F1]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#111315] truncate">{r.user?.name || `Member #${r.user?.id}`}</span>
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded shrink-0 ${reportBadge(r.status)}`}>
                            {r.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#525860] mt-0.5 tabular-nums">
                          {r.activityDate} / {r.activityType} / {r.distance !== null ? `${r.distance} km` : '-'}
                        </p>
                        {r.duplicateWarnings.length > 0 && (
                          <span className="inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-400 bg-amber-50 text-amber-900">
                            Indikasi Duplikat ({r.duplicateWarnings.length})
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-3 frc-card p-5 sm:p-6 space-y-5">
              {!selected ? (
                <p className="text-sm text-[#525860]">Pilih laporan dari antrean untuk melihat detail &amp; bukti pendukung.</p>
              ) : (
                <>
                  <div className="flex justify-between items-start gap-3 border-b border-[#E4E1D8] pb-4">
                    <div>
                      <h2 className="font-display text-3xl font-extrabold uppercase text-[#111315] leading-none">
                        {selected.user?.name} <span className="text-[#9A280A]">#{selected.id}</span>
                      </h2>
                      <p className="text-xs text-[#525860] mt-1">
                        {selected.user?.email} / Kategori: {selected.user?.profile?.category ?? '-'}
                      </p>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded ${reportBadge(selected.status)}`}>
                      {selected.status}
                    </span>
                  </div>

                  {selected.duplicateWarnings.length > 0 && (
                    <div className="rounded-md border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 space-y-1">
                      <p className="font-bold">Panel Kandidat Duplikasi ({selected.duplicateWarnings.length}):</p>
                      {selected.duplicateWarnings.map((w, i) => (
                        <p key={i}>
                          [{w.kind === 'activity' ? `Activity #${w.id}` : `Laporan #${w.id}`} / {w.source}] {w.reason}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-y border-[#E4E1D8] py-4">
                    {[
                      ['Tanggal', selected.activityDate],
                      ['Jenis', selected.activityType],
                      ['Jarak', selected.distance !== null ? `${selected.distance} km` : '-'],
                      ['Durasi', selected.duration !== null ? `${selected.duration} mnt` : '-'],
                      ['Moving', selected.movingTime !== null ? `${selected.movingTime} mnt` : '-'],
                      ['Pace', selected.averagePace !== null ? `${selected.averagePace} /km` : '-'],
                      ['Avg HR', selected.averageHeartRate !== null ? `${selected.averageHeartRate} bpm` : '-'],
                      ['Cadence', selected.cadence !== null ? `${selected.cadence} spm` : '-'],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <p className="uppercase tracking-wider text-[#525860] text-[10px] font-semibold">{k}</p>
                        <p className="font-bold text-[#111315] mt-0.5 text-sm tabular-nums">{v}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-sm font-bold text-[#111315]">
                      Pratinjau Bukti Privat ({selected.evidence.length} berkas)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selected.evidence.map((ev) => (
                        <a
                          key={ev.id}
                          href={`/api/v1/evidence/${ev.id}/view`}
                          target="_blank"
                          rel="noreferrer"
                          className="block rounded-md border border-[#E4E1D8] overflow-hidden hover:border-[#111315] transition-colors"
                        >
                          <img
                            src={`/api/v1/evidence/${ev.id}/view`}
                            alt={`Bukti latihan ${ev.fileName}`}
                            width={400}
                            height={176}
                            className="w-full h-44 object-contain bg-[#F6F5F1]"
                          />
                          <div className="px-3 py-2 text-[11px] font-medium text-[#525860] truncate bg-white border-t border-[#E4E1D8]">
                            {ev.fileName}
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>

                  {selected.status === 'Pending' ? (
                    <div className="space-y-3 pt-4 border-t border-[#E4E1D8]">
                      <div>
                        <label htmlFor="rejectReason" className="block text-xs font-semibold text-[#111315] mb-1.5">
                          Alasan Penolakan (wajib jika menolak)
                        </label>
                        <textarea
                          id="rejectReason"
                          rows={2}
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Contoh: bukti tidak jelas atau duplikat dengan aktivitas Garmin..."
                          className="w-full rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315]"
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2.5 justify-end">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleReject}
                          className="min-h-[44px] px-4 py-2 rounded-md text-sm font-semibold border border-[#CFCBC0] bg-white text-[#111315] hover:bg-[#F6F5F1] disabled:opacity-60"
                        >
                          Tolak Laporan
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleApprove}
                          className="frc-btn-primary min-h-[44px] px-5 py-2 text-sm disabled:opacity-60"
                        >
                          {busy ? 'Memproses...' : 'Setujui & Buat Activity Resmi'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-md border border-[#E4E1D8] bg-[#F6F5F1] p-3.5 text-xs text-[#2D3238]">
                      {selected.status === 'Approved'
                        ? 'Laporan ini sudah disetujui dan telah membentuk Activity resmi.'
                        : `Ditolak dengan alasan: ${selected.rejectionReason || '-'}`}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="frc-card p-4 flex flex-wrap gap-3">
            <div>
              <label htmlFor="act-source-filter" className="sr-only">Filter sumber</label>
              <select id="act-source-filter" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="min-h-[42px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm bg-white text-[#111315]">
                <option value="">Semua Sumber</option>
                <option value="Garmin">Garmin</option>
                <option value="COROS">COROS</option>
                <option value="Manual">Manual</option>
              </select>
            </div>
            <div>
              <label htmlFor="act-flag-filter" className="sr-only">Filter flag</label>
              <select id="act-flag-filter" value={flagFilter} onChange={(e) => setFlagFilter(e.target.value)} className="min-h-[42px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm bg-white text-[#111315]">
                <option value="">Semua Flag</option>
                <option value="Imported">Imported</option>
                <option value="ManualApproved">ManualApproved</option>
                <option value="Flagged">Flagged</option>
              </select>
            </div>
          </div>

          <div className="frc-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-xs font-semibold uppercase tracking-wider text-[#525860]">
                  <tr>
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Jenis</th>
                    <th className="px-4 py-3">Sumber</th>
                    <th className="px-4 py-3">Jarak</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1D8]">
                  {loadingActivities ? (
                    <tr><td colSpan={7} className="px-4 py-8 text-center text-[#525860]">Memuat aktivitas...</td></tr>
                  ) : activities.length === 0 ? (
                    <tr><td colSpan={7} className="px-4 py-8 text-center text-[#525860]">Belum ada aktivitas resmi pada filter ini.</td></tr>
                  ) : (
                    activities.map((a) => (
                      <tr key={a.id} className="hover:bg-[#F6F5F1]/60">
                        <td className="px-4 py-3 font-semibold text-[#111315]">{a.user?.name || '-'}</td>
                        <td className="px-4 py-3 whitespace-nowrap tabular-nums text-[#525860]">{a.activityDate}</td>
                        <td className="px-4 py-3 text-[#111315]">{a.activityType}</td>
                        <td className="px-4 py-3 text-[#111315]">{a.source}</td>
                        <td className="px-4 py-3 tabular-nums">{a.distance !== null ? `${a.distance} km` : '-'}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded border ${
                              a.reviewFlag === 'Flagged'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : a.reviewFlag === 'ManualApproved'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-[#F6F5F1] text-[#111315] border-[#E4E1D8]'
                            }`}
                          >
                            {a.reviewFlag}
                          </span>
                          {a.flagReason && <p className="text-[11px] text-red-700 mt-1">{a.flagReason}</p>}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {flaggingId === a.id ? (
                            <div className="flex flex-col sm:flex-row gap-1.5 justify-end">
                              <input
                                type="text"
                                aria-label="Alasan flag"
                                value={flagReason}
                                onChange={(e) => setFlagReason(e.target.value)}
                                placeholder="Alasan flag..."
                                className="min-h-[36px] rounded-md border border-[#CFCBC0] px-2.5 py-1 text-xs"
                              />
                              <button type="button" disabled={busy} onClick={() => handleFlagSubmit(a.id)} className="frc-btn-primary min-h-[36px] px-3 text-xs">Simpan</button>
                              <button type="button" onClick={() => { setFlaggingId(null); setFlagReason(''); }} className="min-h-[36px] px-2.5 rounded-md border border-[#CFCBC0] text-xs font-semibold">Batal</button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => { setFlaggingId(a.id); setFlagReason(a.flagReason || ''); }}
                              className="min-h-[38px] px-3 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold text-[#111315] hover:bg-[#F6F5F1]"
                            >
                              {a.reviewFlag === 'Flagged' ? 'Ubah Flag' : 'Tandai Flag'}
                            </button>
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
      )}
    </div>
  );
}
