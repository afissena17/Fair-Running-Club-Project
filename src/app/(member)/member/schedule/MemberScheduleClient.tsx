'use client';

import { useCallback, useEffect, useState } from 'react';
import { CLUB_ROUTINE_SCHEDULE } from '@/lib/club-info';

interface AssignmentItem {
  id: number;
  status: 'Active' | 'Paused' | 'Completed' | 'Cancelled';
  startDate: string;
  endDate: string | null;
  program: { id: number; name: string; goal: string | null };
  progress: { total: number; completed: number; percent: number };
}

interface ScheduleItem {
  id: number;
  assignmentId: number;
  scheduledDate: string;
  status: 'Scheduled' | 'Completed' | 'Missed' | 'Skipped';
  notes: string | null;
  programName: string;
  assignmentStatus: string;
  session: {
    dayNumber: number;
    workoutType: string;
    description: string | null;
    targetDistance: number | null;
    targetDuration: number | null;
    targetPace: number | null;
    notes: string | null;
  };
}

function scheduleBadge(status: ScheduleItem['status']) {
  if (status === 'Completed') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (status === 'Missed') return 'bg-red-50 text-red-700 border border-red-200';
  if (status === 'Skipped') return 'bg-amber-50 text-amber-800 border border-amber-300';
  return 'bg-[#F6F5F1] text-[#111315] border border-[#E4E1D8]';
}

export function MemberScheduleClient() {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, sRes] = await Promise.all([
        fetch('/api/v1/assignments', { cache: 'no-store' }),
        fetch('/api/v1/schedules', { cache: 'no-store' }),
      ]);
      const aJson = await aRes.json();
      const sJson = await sRes.json();
      if (aRes.ok) {
        const list = aJson.data as AssignmentItem[];
        setAssignments(list);
        setSelectedAssignmentId((prev) => (prev && list.some((x) => x.id === prev) ? prev : list[0]?.id ?? null));
      }
      if (sRes.ok) setSchedules(sJson.data as ScheduleItem[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function updateStatus(scheduleId: number, status: ScheduleItem['status']) {
    setBusyId(scheduleId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/schedules/${scheduleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memperbarui status sesi.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Status sesi diperbarui menjadi ${status}.` });
      await loadData();
    } finally {
      setBusyId(null);
    }
  }

  const filteredSchedules = selectedAssignmentId
    ? schedules.filter((s) => s.assignmentId === selectedAssignmentId)
    : schedules;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="border-b border-[#E4E1D8] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Aktivitas &amp; Program</p>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
          Program &amp; Jadwal Latihan Saya
        </h1>
        <p className="text-sm text-[#525860] mt-2">
          Pantau jadwal latihan rutin klub serta target tiap sesi program yang ditetapkan Coach.
        </p>
      </div>

      {/* Jadwal Rutin Klub */}
      <section className="bg-[#111315] text-white rounded-xl p-5 border-t-4 border-[#C83812]">
        <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A59] mb-3">
          Jadwal Rutin Tatap Muka Fair Running Club
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {CLUB_ROUTINE_SCHEDULE.map((item) => (
            <div key={item.id} className="border-l-2 border-[#2B3038] pl-3 space-y-0.5">
              <p className="font-display text-lg font-bold uppercase text-white">{item.day}</p>
              <p className="font-semibold text-neutral-200">{item.location}</p>
              <p className="text-neutral-300 tabular-nums">{item.time}</p>
            </div>
          ))}
        </div>
      </section>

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

      {loading ? (
        <p className="text-sm text-[#525860]">Memuat jadwal latihan...</p>
      ) : assignments.length === 0 ? (
        <div className="frc-card p-6 text-sm text-[#525860]">
          Belum ada program latihan personal yang dibagikan kepada Anda. Silakan ikuti jadwal rutin klub di atas atau hubungi Coach.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignments.map((a) => {
              const active = a.id === selectedAssignmentId;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedAssignmentId(a.id)}
                  className={`text-left rounded-xl p-5 space-y-3 transition-colors border ${
                    active
                      ? 'bg-[#111315] text-white border-[#111315] border-t-4 border-t-[#C83812]'
                      : 'bg-white text-[#111315] border-[#E4E1D8] hover:border-[#111315]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-2xl font-extrabold uppercase leading-none">
                        {a.program.name}
                      </p>
                      <p className={`text-xs mt-1 tabular-nums ${active ? 'text-neutral-300' : 'text-[#525860]'}`}>
                        {a.startDate} s.d. {a.endDate || '-'}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded shrink-0 ${
                        active
                          ? 'bg-[#C83812] text-white'
                          : 'bg-[#F6F5F1] text-[#111315] border border-[#E4E1D8]'
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                  <div>
                    <div className={`flex justify-between text-xs mb-1.5 ${active ? 'text-neutral-300' : 'text-[#525860]'}`}>
                      <span>Progres Sesi</span>
                      <span className="font-semibold tabular-nums">
                        {a.progress.completed}/{a.progress.total} ({a.progress.percent}%)
                      </span>
                    </div>
                    <div className={`h-2 rounded-sm overflow-hidden ${active ? 'bg-[#2B3038]' : 'bg-[#E4E1D8]'}`}>
                      <div
                        className="h-full bg-[#C83812] transition-all"
                        style={{ width: `${a.progress.percent}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="frc-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E4E1D8] bg-[#F6F5F1] flex justify-between items-center">
              <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
                Daftar Sesi Jadwal
              </h2>
              <span className="text-xs font-semibold text-[#525860] tabular-nums">
                {filteredSchedules.length} sesi
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-xs font-semibold uppercase tracking-wider text-[#525860]">
                  <tr>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Hari Ke-</th>
                    <th className="px-4 py-3">Jenis Latihan</th>
                    <th className="px-4 py-3">Target</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Tandai Sesi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1D8]">
                  {filteredSchedules.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F6F5F1]/60">
                      <td className="px-4 py-3.5 whitespace-nowrap tabular-nums text-xs text-[#525860]">{s.scheduledDate}</td>
                      <td className="px-4 py-3.5 tabular-nums">Hari {s.session.dayNumber}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#111315]">{s.session.workoutType}</p>
                        {s.session.description && <p className="text-xs text-[#525860]">{s.session.description}</p>}
                      </td>
                      <td className="px-4 py-3.5 text-xs tabular-nums text-[#525860]">
                        {s.session.targetDistance !== null ? `${s.session.targetDistance} km` : '-'} /{' '}
                        {s.session.targetDuration !== null ? `${s.session.targetDuration} mnt` : '-'} /{' '}
                        {s.session.targetPace !== null ? `pace ${s.session.targetPace}` : '-'}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded ${scheduleBadge(s.status)}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {s.status !== 'Completed' && (
                            <button type="button" disabled={busyId === s.id} onClick={() => updateStatus(s.id, 'Completed')} className="frc-btn-primary min-h-[36px] px-3 text-xs">Selesai</button>
                          )}
                          {s.status === 'Scheduled' && (
                            <button type="button" disabled={busyId === s.id} onClick={() => updateStatus(s.id, 'Skipped')} className="min-h-[36px] px-2.5 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold hover:bg-[#F6F5F1]">Lewati</button>
                          )}
                          {s.status !== 'Scheduled' && (
                            <button type="button" disabled={busyId === s.id} onClick={() => updateStatus(s.id, 'Scheduled')} className="min-h-[36px] px-2.5 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold hover:bg-[#F6F5F1]">Ulangi</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
