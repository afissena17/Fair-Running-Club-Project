'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ProgressTrendChart, type WeeklyTrendPoint } from '@/components/ProgressTrendChart';
import { formatCategoryShort } from '@/lib/club-info';

interface MemberOption {
  id: number;
  name: string;
  email: string;
  category: string;
}

interface MonitoringData {
  member: { id: number; name: string; email: string; accountStatus: string; category: string | null };
  metrics: {
    activityCount: number;
    totalDistanceKm: number;
    totalDurationMin: number;
    flaggedCount: number;
    totalSchedules: number;
    completedSchedules: number;
    missedSchedules: number;
    skippedSchedules: number;
    compliancePercent: number;
  };
  weeklyTrends: WeeklyTrendPoint[];
  activities: Array<{
    id: number;
    activityDate: string;
    activityType: string;
    source: string;
    distance: number | null;
    duration: number | null;
    averagePace: number | null;
    reviewFlag: string;
    flagReason: string | null;
  }>;
  assignments: Array<{
    id: number;
    status: string;
    startDate: string;
    endDate: string | null;
    programId: number;
    programName: string;
  }>;
  evaluations: Array<{
    id: number;
    evaluationDate: string;
    summary: string;
    notes: string;
    coachName: string;
    programName: string | null;
  }>;
}

export function MonitoringClient() {
  const [members, setMembers] = useState<MemberOption[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [data, setData] = useState<MonitoringData | null>(null);
  const [loading, setLoading] = useState(true);

  const [evalSummary, setEvalSummary] = useState('');
  const [evalNotes, setEvalNotes] = useState('');
  const [evalProgramId, setEvalProgramId] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/v1/members', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) {
        const list = json.data as MemberOption[];
        setMembers(list);
        if (list[0]) setSelectedMemberId(String(list[0].id));
      }
      setLoading(false);
    })();
  }, []);

  const loadMonitoring = useCallback(async () => {
    if (!selectedMemberId) return;
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (from) sp.set('from', from);
      if (to) sp.set('to', to);
      const qs = sp.toString() ? `?${sp.toString()}` : '';
      const res = await fetch(`/api/v1/monitoring/members/${selectedMemberId}${qs}`, { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) setData(json.data as MonitoringData);
      else setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memuat monitoring.' });
    } finally {
      setLoading(false);
    }
  }, [selectedMemberId, from, to]);

  useEffect(() => {
    loadMonitoring();
  }, [loadMonitoring]);

  async function handleSaveEvaluation(e: FormEvent) {
    e.preventDefault();
    if (!selectedMemberId) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_id: Number(selectedMemberId),
          program_id: evalProgramId ? Number(evalProgramId) : null,
          summary: evalSummary.trim(),
          notes: evalNotes.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal menyimpan evaluasi.' });
        return;
      }
      setFeedback({ type: 'ok', text: 'Catatan evaluasi disimpan dan notifikasi dikirim ke Member.' });
      setEvalSummary('');
      setEvalNotes('');
      setEvalProgramId('');
      await loadMonitoring();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E1D8] pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Ringkasan &amp; Analisis</p>
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
            Monitoring &amp; Evaluasi Member
          </h1>
          <p className="text-sm text-[#525860] mt-2">
            Ringkasan progres dihitung <strong className="text-[#111315]">eksklusif</strong> dari catatan <em>Activity</em> resmi (laporan Pending/Rejected tidak ikut dihitung).
          </p>
        </div>
        {data && (
          <div className="flex flex-wrap gap-2 print:hidden">
            <a
              href={`/api/v1/exports/monitoring/${data.member.id}${from || to ? `?${new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) }).toString()}` : ''}`}
              className="inline-flex min-h-[40px] items-center rounded-md border border-[#111315] bg-white px-4 text-xs font-semibold text-[#111315] hover:bg-[#F6F5F1]"
            >
              Ekspor Rekap CSV
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center rounded-md border border-[#CFCBC0] bg-[#111315] px-4 text-xs font-semibold text-white hover:bg-[#252A31]"
            >
              Cetak Rekap
            </button>
          </div>
        )}
      </div>

      <div className="frc-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div className="sm:col-span-2">
          <label htmlFor="mon-member" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
            Pilih Member
          </label>
          <select id="mon-member" value={selectedMemberId} onChange={(e) => setSelectedMemberId(e.target.value)} className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm bg-white">
            {members.map((m) => (
              <option key={m.id} value={String(m.id)}>
                {m.name} ({formatCategoryShort(m.category)})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="mon-from" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
            Dari Tanggal
          </label>
          <input id="mon-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm tabular-nums" />
        </div>
        <div>
          <label htmlFor="mon-to" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
            Sampai Tanggal
          </label>
          <input id="mon-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm tabular-nums" />
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`rounded-md border px-4 py-3 text-sm ${feedback.type === 'ok'
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : 'border-red-300 bg-red-50 text-red-800'
            }`}
        >
          {feedback.text}
        </div>
      )}

      {loading || !data ? (
        <p className="text-sm text-[#525860]">{loading ? 'Memuat data monitoring...' : 'Pilih Member untuk menampilkan progres.'}</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#111315] text-white rounded-xl p-5 border-t-4 border-[#C83812]">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-300">Total Jarak Resmi</p>
              <p className="font-display text-5xl font-extrabold tabular-nums mt-2 leading-none">
                {data.metrics.totalDistanceKm} <span className="text-2xl text-[#FF9E85]">km</span>
              </p>
              <p className="text-xs text-neutral-300 mt-2 tabular-nums">{data.metrics.activityCount} aktivitas resmi</p>
            </div>
            <div className="frc-card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#525860]">Kepatuhan Jadwal</p>
              <p className="font-display text-5xl font-extrabold text-[#111315] tabular-nums mt-2 leading-none">
                {data.metrics.compliancePercent}%
              </p>
              <p className="text-xs text-[#525860] mt-2 tabular-nums">{data.metrics.completedSchedules}/{data.metrics.totalSchedules} sesi selesai</p>
            </div>
            <div className="frc-card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#525860]">Total Durasi Resmi</p>
              <p className="font-display text-5xl font-extrabold text-[#111315] tabular-nums mt-2 leading-none">
                {data.metrics.totalDurationMin} <span className="text-2xl text-[#525860]">mnt</span>
              </p>
              <p className="text-xs text-[#525860] mt-2">Akumulasi aktivitas tercatat</p>
            </div>
            <div className="frc-card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#525860]">Aktivitas Flagged</p>
              <p className="font-display text-5xl font-extrabold text-[#111315] tabular-nums mt-2 leading-none">
                {data.metrics.flaggedCount}
              </p>
              <p className="text-xs text-[#525860] mt-2">Data tetap tersimpan utuh</p>
            </div>
          </div>

          <ProgressTrendChart data={data.weeklyTrends} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 frc-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E4E1D8] bg-[#F6F5F1]">
                <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
                  Aktivitas Resmi: {data.member.name}
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-[#525860] uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Tanggal</th>
                      <th className="px-4 py-2.5 font-semibold">Jenis</th>
                      <th className="px-4 py-2.5 font-semibold">Sumber</th>
                      <th className="px-4 py-2.5 font-semibold">Jarak</th>
                      <th className="px-4 py-2.5 font-semibold">Flag</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E1D8]">
                    {data.activities.length === 0 ? (
                      <tr><td colSpan={5} className="px-4 py-6 text-center text-[#525860]">Belum ada aktivitas resmi pada periode ini.</td></tr>
                    ) : (
                      data.activities.map((a) => (
                        <tr key={a.id} className="hover:bg-[#F6F5F1]/60">
                          <td className="px-4 py-3 whitespace-nowrap tabular-nums text-[#525860]">{a.activityDate}</td>
                          <td className="px-4 py-3 font-semibold text-[#111315]">{a.activityType}</td>
                          <td className="px-4 py-3">{a.source}</td>
                          <td className="px-4 py-3 tabular-nums">{a.distance !== null ? `${a.distance} km` : '-'}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold border ${a.reviewFlag === 'Flagged' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-[#F6F5F1] text-[#111315] border-[#E4E1D8]'}`}>
                              {a.reviewFlag}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <form onSubmit={handleSaveEvaluation} className="frc-card p-5 space-y-3.5">
              <h2 className="font-display text-xl font-bold uppercase text-[#111315] border-b border-[#E4E1D8] pb-2">
                Tambah Catatan Evaluasi
              </h2>
              <div>
                <label htmlFor="eval-program" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
                  Program Terkait (Opsional)
                </label>
                <select id="eval-program" value={evalProgramId} onChange={(e) => setEvalProgramId(e.target.value)} className="w-full min-h-[40px] rounded-md border border-[#CFCBC0] px-3 py-2 text-xs bg-white">
                  <option value="">Evaluasi umum periode</option>
                  {data.assignments.map((a) => (
                    <option key={a.id} value={String(a.programId)}>
                      {a.programName} ({a.status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="eval-summary" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
                  Ringkasan *
                </label>
                <input id="eval-summary" type="text" required value={evalSummary} onChange={(e) => setEvalSummary(e.target.value)} placeholder="mis. Konsistensi meningkat" className="w-full min-h-[42px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="eval-notes" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
                  Catatan Evaluasi *
                </label>
                <textarea id="eval-notes" rows={4} required value={evalNotes} onChange={(e) => setEvalNotes(e.target.value)} placeholder="Saran latihan & pemulihan untuk Member..." className="w-full rounded-md border border-[#CFCBC0] px-3 py-2 text-sm" />
              </div>
              <button type="submit" disabled={busy} className="frc-btn-primary w-full min-h-[44px] text-sm disabled:opacity-60">
                {busy ? 'Menyimpan...' : 'Simpan Evaluasi & Kirim Notifikasi'}
              </button>
            </form>
          </div>

          <div className="frc-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E4E1D8] bg-[#F6F5F1]">
              <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
                Riwayat Evaluasi Member ({data.evaluations.length})
              </h2>
            </div>
            <div className="divide-y divide-[#E4E1D8] text-sm">
              {data.evaluations.length === 0 ? (
                <p className="p-5 text-[#525860] text-xs">Belum ada catatan evaluasi untuk Member ini.</p>
              ) : (
                data.evaluations.map((e) => (
                  <div key={e.id} className="p-5 space-y-1">
                    <div className="flex flex-wrap justify-between gap-2 text-xs text-[#525860]">
                      <span>{e.coachName}{e.programName ? ` / ${e.programName}` : ''}</span>
                      <span className="tabular-nums">{e.evaluationDate}</span>
                    </div>
                    <p className="font-bold text-[#111315]">{e.summary}</p>
                    <p className="text-xs text-[#3F454D] leading-relaxed">{e.notes}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
