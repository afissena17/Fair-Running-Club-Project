'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';

interface ProgramItem {
  id: number;
  name: string;
  status: string;
  sessions: Array<{ id: number; dayNumber: number; workoutType: string; targetDistance: number | null }>;
}

interface MemberItem {
  id: number;
  name: string;
  email: string;
  category: string;
  accountStatus: string;
}

interface AssignmentRow {
  id: number;
  status: 'Active' | 'Paused' | 'Completed' | 'Cancelled';
  startDate: string;
  endDate: string | null;
  pausedAt: string | null;
  program: { id: number; name: string; status: string };
  member: { id: number; name: string; email: string; profile: { category: string } | null };
  progress: { total: number; completed: number; percent: number };
}

function addDaysIso(startIso: string, delta: number): string {
  const d = new Date(`${startIso}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

function assignmentBadge(status: AssignmentRow['status']) {
  if (status === 'Active') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (status === 'Paused') return 'bg-amber-50 text-amber-800 border border-amber-300';
  if (status === 'Cancelled') return 'bg-red-50 text-red-700 border-red-200';
  return 'bg-[#F6F5F1] text-[#111315] border border-[#E4E1D8]';
}

export function AssignmentsClient() {
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, mRes, aRes] = await Promise.all([
        fetch('/api/v1/programs', { cache: 'no-store' }),
        fetch('/api/v1/members?status=Active', { cache: 'no-store' }),
        fetch('/api/v1/assignments', { cache: 'no-store' }),
      ]);
      const pJson = await pRes.json();
      const mJson = await mRes.json();
      const aJson = await aRes.json();
      if (pRes.ok) {
        const usable = (pJson.data as ProgramItem[]).filter((p) => p.status !== 'Archived');
        setPrograms(usable);
        setSelectedProgramId((prev) => prev || (usable[0] ? String(usable[0].id) : ''));
      }
      if (mRes.ok) setMembers(mJson.data as MemberItem[]);
      if (aRes.ok) setAssignments(aJson.data as AssignmentRow[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const selectedProgram = programs.find((p) => String(p.id) === selectedProgramId) ?? null;

  function toggleMember(id: number) {
    setSelectedMembers((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleAssign(e: FormEvent) {
    e.preventDefault();
    if (!selectedProgram) return;
    if (selectedMembers.length === 0) {
      setFeedback({ type: 'err', text: 'Pilih minimal 1 Member aktif.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/programs/${selectedProgram.id}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ member_ids: selectedMembers, start_date: startDate }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal membagikan program.' });
        return;
      }
      setFeedback({ type: 'ok', text: json.data.message });
      setSelectedMembers([]);
      await loadAll();
    } finally {
      setBusy(false);
    }
  }

  async function handleStatus(id: number, status: AssignmentRow['status'], shiftSchedule = true) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/assignments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, shift_schedule: shiftSchedule }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memperbarui status assignment.' });
        return;
      }
      setFeedback({ type: 'ok', text: json.data.message });
      await loadAll();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="border-b border-[#E4E1D8] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Latihan &amp; Validasi</p>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
          Pembagian Program &amp; Status Assignment
        </h1>
        <p className="text-sm text-[#525860] mt-2">
          Jadwal terbentuk otomatis dengan rumus <code>start_date + (day_number - 1) hari</code>. Saat <em>Paused</em> dilanjutkan (<em>Resume</em>), jadwal tersisa dapat digeser otomatis sesuai durasi jeda.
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <form onSubmit={handleAssign} className="frc-card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase text-[#111315] border-b border-[#E4E1D8] pb-2">
            Bagikan Program ke Member Aktif
          </h2>
          <div>
            <label htmlFor="assign-program" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
              Pilih Program *
            </label>
            <select id="assign-program" value={selectedProgramId} onChange={(e) => setSelectedProgramId(e.target.value)} className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm bg-white">
              {programs.length === 0 && <option value="">Belum ada program tersedia</option>}
              {programs.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.name} ({p.status} / {p.sessions.length} sesi)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="assign-start-date" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
              Tanggal Mulai (start_date) *
            </label>
            <input id="assign-start-date" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm tabular-nums" />
          </div>
          <div>
            <p className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
              Pilih Member Aktif (Multi-select) *
            </p>
            <div className="border border-[#E4E1D8] rounded-md divide-y divide-[#E4E1D8] max-h-48 overflow-y-auto">
              {members.length === 0 ? (
                <p className="p-3 text-xs text-[#525860]">Tidak ada Member aktif.</p>
              ) : (
                members.map((m) => (
                  <label key={m.id} className="flex min-h-[44px] items-center gap-2.5 px-3 py-2 text-sm hover:bg-[#F6F5F1]">
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(m.id)}
                      onChange={() => toggleMember(m.id)}
                      className="h-4 w-4 rounded border-[#CFCBC0]"
                    />
                    <span className="font-medium text-[#111315]">{m.name}</span>
                    <span className="text-xs font-semibold text-[#525860] ml-auto">{m.category}</span>
                  </label>
                ))
              )}
            </div>
          </div>
          <button
            type="submit"
            disabled={busy || !selectedProgram}
            className="frc-btn-primary w-full min-h-[46px] text-sm disabled:opacity-60"
          >
            {busy ? 'Membagikan...' : 'Bagikan & Generate Jadwal Otomatis'}
          </button>
        </form>

        <div className="frc-card p-5 sm:p-6 space-y-3">
          <h2 className="font-display text-2xl font-bold uppercase text-[#111315] border-b border-[#E4E1D8] pb-2">
            Pratinjau Jadwal Otomatis
          </h2>
          {!selectedProgram ? (
            <p className="text-sm text-[#525860]">Buat program terlebih dahulu di menu Program &amp; Template.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F6F5F1] text-[#525860] uppercase tracking-wider border-y border-[#E4E1D8]">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Hari Ke-</th>
                    <th className="px-3 py-2 font-semibold">Sesi Latihan</th>
                    <th className="px-3 py-2 font-semibold">Tanggal Jadwal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1D8]">
                  {selectedProgram.sessions.map((s) => (
                    <tr key={s.id}>
                      <td className="px-3 py-2.5 tabular-nums">Hari {s.dayNumber}</td>
                      <td className="px-3 py-2.5 font-semibold text-[#111315]">{s.workoutType}</td>
                      <td className="px-3 py-2.5 tabular-nums text-[#525860]">{startDate ? addDaysIso(startDate, s.dayNumber - 1) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="frc-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E4E1D8] bg-[#F6F5F1] flex justify-between items-center">
          <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
            Daftar Assignment Per-Member
          </h2>
          <span className="text-xs font-semibold text-[#525860] tabular-nums">{assignments.length} assignment</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-xs font-semibold uppercase tracking-wider text-[#525860]">
              <tr>
                <th className="px-4 py-3">Program</th>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Periode</th>
                <th className="px-4 py-3">Progres</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Kontrol Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E1D8]">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-[#525860]">Memuat assignment...</td></tr>
              ) : assignments.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-[#525860]">Belum ada program yang dibagikan.</td></tr>
              ) : (
                assignments.map((a) => (
                  <tr key={a.id} className="hover:bg-[#F6F5F1]/60">
                    <td className="px-4 py-3.5 font-semibold text-[#111315]">{a.program.name}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#111315]">{a.member.name}</p>
                      <p className="text-xs text-[#525860]">{a.member.profile?.category ?? '-'}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs tabular-nums whitespace-nowrap text-[#525860]">
                      {a.startDate} s.d. {a.endDate || '-'}
                    </td>
                    <td className="px-4 py-3.5 text-xs tabular-nums font-semibold">
                      {a.progress.completed}/{a.progress.total} ({a.progress.percent}%)
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded ${assignmentBadge(a.status)}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {a.status === 'Active' && (
                          <>
                            <button type="button" disabled={busy} onClick={() => handleStatus(a.id, 'Paused')} className="min-h-[36px] px-2.5 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold hover:bg-[#F6F5F1]">Pause</button>
                            <button type="button" disabled={busy} onClick={() => handleStatus(a.id, 'Completed')} className="min-h-[36px] px-2.5 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold hover:bg-[#F6F5F1]">Selesai</button>
                            <button type="button" disabled={busy} onClick={() => handleStatus(a.id, 'Cancelled')} className="min-h-[36px] px-2.5 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold hover:bg-[#F6F5F1]">Batal</button>
                          </>
                        )}
                        {a.status === 'Paused' && (
                          <>
                            <button type="button" disabled={busy} onClick={() => handleStatus(a.id, 'Active', true)} className="frc-btn-primary min-h-[36px] px-3 text-xs">Resume (+Geser)</button>
                            <button type="button" disabled={busy} onClick={() => handleStatus(a.id, 'Active', false)} className="min-h-[36px] px-2.5 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold hover:bg-[#F6F5F1]">Resume (Tetap)</button>
                            <button type="button" disabled={busy} onClick={() => handleStatus(a.id, 'Cancelled')} className="min-h-[36px] px-2.5 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold hover:bg-[#F6F5F1]">Batal</button>
                          </>
                        )}
                        {(a.status === 'Completed' || a.status === 'Cancelled') && (
                          <span className="text-xs font-medium text-[#525860]">Final</span>
                        )}
                      </div>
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
