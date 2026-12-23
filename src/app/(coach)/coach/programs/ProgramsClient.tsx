'use client';

import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';

interface SessionRow {
  id?: number;
  dayNumber: number;
  workoutType: string;
  description: string | null;
  targetDistance: number | null;
  targetDuration: number | null;
  targetPace: number | null;
  notes?: string | null;
}

interface TemplateItem {
  id: number;
  name: string;
  description: string | null;
  programsCount: number;
  sessions: SessionRow[];
}

interface ProgramItem {
  id: number;
  name: string;
  goal: string | null;
  description: string | null;
  status: 'Draft' | 'Active' | 'Archived';
  template: { id: number; name: string } | null;
  assignmentsCount: number;
  sessions: SessionRow[];
}

interface DraftSession {
  day_number: string;
  workout_type: string;
  target_distance: string;
  target_duration: string;
  target_pace: string;
  description: string;
}

const emptySession = (day = 1): DraftSession => ({
  day_number: String(day),
  workout_type: '',
  target_distance: '',
  target_duration: '',
  target_pace: '',
  description: '',
});

export function ProgramsClient() {
  const [tab, setTab] = useState<'programs' | 'templates'>('programs');
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [progName, setProgName] = useState('');
  const [progGoal, setProgGoal] = useState('');
  const [progDesc, setProgDesc] = useState('');
  const [selectedTplId, setSelectedTplId] = useState('');
  const [progSessions, setProgSessions] = useState<DraftSession[]>([emptySession(1)]);

  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [tplSessions, setTplSessions] = useState<DraftSession[]>([emptySession(1)]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, tRes] = await Promise.all([
        fetch('/api/v1/programs', { cache: 'no-store' }),
        fetch('/api/v1/templates', { cache: 'no-store' }),
      ]);
      const pJson = await pRes.json();
      const tJson = await tRes.json();
      if (pRes.ok) setPrograms(pJson.data as ProgramItem[]);
      if (tRes.ok) setTemplates(tJson.data as TemplateItem[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function applyTemplateToForm(tplIdStr: string) {
    setSelectedTplId(tplIdStr);
    const tpl = templates.find((t) => String(t.id) === tplIdStr);
    if (!tpl) return;
    setProgSessions(
      tpl.sessions.map((s) => ({
        day_number: String(s.dayNumber),
        workout_type: s.workoutType,
        target_distance: s.targetDistance !== null ? String(s.targetDistance) : '',
        target_duration: s.targetDuration !== null ? String(s.targetDuration) : '',
        target_pace: s.targetPace !== null ? String(s.targetPace) : '',
        description: s.description ?? '',
      }))
    );
    if (!progName.trim()) setProgName(`Program dari ${tpl.name}`);
  }

  async function handleCreateProgram(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const payload = {
        name: progName.trim(),
        goal: progGoal.trim() || null,
        description: progDesc.trim() || null,
        template_id: selectedTplId ? Number(selectedTplId) : null,
        sessions: progSessions
          .filter((s) => s.workout_type.trim().length > 0)
          .map((s) => ({
            day_number: Number(s.day_number),
            workout_type: s.workout_type.trim(),
            target_distance: s.target_distance.trim() || null,
            target_duration: s.target_duration.trim() || null,
            target_pace: s.target_pace.trim() || null,
            description: s.description.trim() || null,
          })),
      };

      const res = await fetch('/api/v1/programs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal membuat program.' });
        return;
      }

      setFeedback({ type: 'ok', text: `Program "${json.data.program.name}" berhasil dibuat (Draft).` });
      setProgName('');
      setProgGoal('');
      setProgDesc('');
      setSelectedTplId('');
      setProgSessions([emptySession(1)]);
      await loadAll();
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateTemplate(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: tplName.trim(),
          description: tplDesc.trim() || null,
          sessions: tplSessions.map((s) => ({
            day_number: Number(s.day_number),
            workout_type: s.workout_type.trim(),
            target_distance: s.target_distance.trim() || null,
            target_duration: s.target_duration.trim() || null,
            target_pace: s.target_pace.trim() || null,
            description: s.description.trim() || null,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal membuat template.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Template "${json.data.template.name}" berhasil dibuat.` });
      setTplName('');
      setTplDesc('');
      setTplSessions([emptySession(1)]);
      await loadAll();
    } finally {
      setBusy(false);
    }
  }

  async function handleCustomize(programId: number) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/programs/${programId}/customize`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal menyalin program.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Salinan kustom "${json.data.program.name}" berhasil dibuat.` });
      await loadAll();
    } finally {
      setBusy(false);
    }
  }

  async function handleProgramStatus(programId: number, status: 'Active' | 'Archived') {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/programs/${programId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal mengubah status program.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Status program master diperbarui menjadi ${status}.` });
      await loadAll();
    } finally {
      setBusy(false);
    }
  }

  const renderSessionEditor = (
    sessions: DraftSession[],
    setSessions: React.Dispatch<React.SetStateAction<DraftSession[]>>
  ) => (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#111315]">Daftar Sesi Latihan *</span>
        <button
          type="button"
          onClick={() =>
            setSessions((prev) => [
              ...prev,
              emptySession(prev.length > 0 ? Number(prev[prev.length - 1].day_number) + 2 : 1),
            ])
          }
          className="min-h-[38px] text-xs font-semibold px-3 rounded-md border border-[#CFCBC0] bg-white hover:bg-[#F6F5F1]"
        >
          + Tambah Sesi
        </button>
      </div>
      <div className="space-y-2">
        {sessions.map((s, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2 items-center border-b border-[#E4E1D8] pb-2.5">
            <input
              type="number"
              min={1}
              required
              aria-label={`Hari sesi ${idx + 1}`}
              value={s.day_number}
              onChange={(e) => setSessions((prev) => prev.map((it, i) => (i === idx ? { ...it, day_number: e.target.value } : it)))}
              placeholder="Hari"
              title="Hari ke-"
              className="col-span-3 sm:col-span-2 min-h-[40px] rounded-md border border-[#CFCBC0] px-2.5 text-xs bg-white tabular-nums"
            />
            <input
              type="text"
              required
              aria-label={`Jenis latihan sesi ${idx + 1}`}
              value={s.workout_type}
              onChange={(e) => setSessions((prev) => prev.map((it, i) => (i === idx ? { ...it, workout_type: e.target.value } : it)))}
              placeholder="Jenis (Easy Run, Interval...)"
              className="col-span-9 sm:col-span-4 min-h-[40px] rounded-md border border-[#CFCBC0] px-2.5 text-xs bg-white"
            />
            <input
              type="number"
              step="0.1"
              aria-label={`Target jarak sesi ${idx + 1}`}
              value={s.target_distance}
              onChange={(e) => setSessions((prev) => prev.map((it, i) => (i === idx ? { ...it, target_distance: e.target.value } : it)))}
              placeholder="km"
              className="col-span-4 sm:col-span-2 min-h-[40px] rounded-md border border-[#CFCBC0] px-2.5 text-xs bg-white tabular-nums"
            />
            <input
              type="number"
              aria-label={`Target durasi sesi ${idx + 1}`}
              value={s.target_duration}
              onChange={(e) => setSessions((prev) => prev.map((it, i) => (i === idx ? { ...it, target_duration: e.target.value } : it)))}
              placeholder="mnt"
              className="col-span-4 sm:col-span-2 min-h-[40px] rounded-md border border-[#CFCBC0] px-2.5 text-xs bg-white tabular-nums"
            />
            <input
              type="number"
              step="0.01"
              aria-label={`Target pace sesi ${idx + 1}`}
              value={s.target_pace}
              onChange={(e) => setSessions((prev) => prev.map((it, i) => (i === idx ? { ...it, target_pace: e.target.value } : it)))}
              placeholder="pace"
              className="col-span-3 sm:col-span-1 min-h-[40px] rounded-md border border-[#CFCBC0] px-2 text-xs bg-white tabular-nums"
            />
            <button
              type="button"
              aria-label={`Hapus sesi ${idx + 1}`}
              disabled={sessions.length === 1}
              onClick={() => setSessions((prev) => prev.filter((_, i) => i !== idx))}
              className="col-span-1 min-h-[40px] text-sm font-bold text-[#525860] hover:text-red-700 disabled:opacity-30"
              title="Hapus sesi"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E1D8] pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Latihan &amp; Validasi</p>
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
            Program &amp; Template Latihan
          </h1>
          <p className="text-sm text-[#525860] mt-2">
            Status program master (<em>Draft / Active / Archived</em>) terpisah dari status assignment per-Member.
          </p>
        </div>
        <Link
          href="/coach/assignments"
          className="frc-btn-primary inline-flex min-h-[44px] items-center px-5 text-sm"
        >
          Bagikan Program
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#E4E1D8] pb-3">
        <button
          type="button"
          onClick={() => { setFeedback(null); setTab('programs'); }}
          className={`min-h-[42px] px-4 rounded-md text-sm font-semibold border transition-colors ${
            tab === 'programs' ? 'bg-[#111315] text-white border-[#111315]' : 'bg-white border-[#CFCBC0] text-[#111315] hover:bg-[#F6F5F1]'
          }`}
        >
          Program Latihan ({programs.length})
        </button>
        <button
          type="button"
          onClick={() => { setFeedback(null); setTab('templates'); }}
          className={`min-h-[42px] px-4 rounded-md text-sm font-semibold border transition-colors ${
            tab === 'templates' ? 'bg-[#111315] text-white border-[#111315]' : 'bg-white border-[#CFCBC0] text-[#111315] hover:bg-[#F6F5F1]'
          }`}
        >
          Template Program ({templates.length})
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

      {tab === 'programs' ? (
        <div className="space-y-6">
          <form onSubmit={handleCreateProgram} className="frc-card p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold uppercase text-[#111315] border-b border-[#E4E1D8] pb-2">
              Buat Program Latihan Baru (Draft)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tpl-select" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
                  Salin dari Template (Opsional)
                </label>
                <select
                  id="tpl-select"
                  value={selectedTplId}
                  onChange={(e) => applyTemplateToForm(e.target.value)}
                  className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm bg-white"
                >
                  <option value="">Buat dari awal</option>
                  {templates.map((t) => (
                    <option key={t.id} value={String(t.id)}>
                      {t.name} ({t.sessions.length} sesi)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="prog-name" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
                  Nama Program *
                </label>
                <input
                  id="prog-name"
                  type="text"
                  required
                  value={progName}
                  onChange={(e) => setProgName(e.target.value)}
                  placeholder="mis. Program 10K Januari 2027"
                  className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prog-goal" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
                  Tujuan Program
                </label>
                <input
                  id="prog-goal"
                  type="text"
                  value={progGoal}
                  onChange={(e) => setProgGoal(e.target.value)}
                  placeholder="mis. Fondasi daya tahan aerobik"
                  className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="prog-desc" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
                  Deskripsi
                </label>
                <input
                  id="prog-desc"
                  type="text"
                  value={progDesc}
                  onChange={(e) => setProgDesc(e.target.value)}
                  placeholder="Catatan umum program..."
                  className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm"
                />
              </div>
            </div>

            {renderSessionEditor(progSessions, setProgSessions)}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={busy}
                className="frc-btn-primary min-h-[44px] px-5 text-sm disabled:opacity-60"
              >
                {busy ? 'Menyimpan...' : 'Simpan Program (Draft)'}
              </button>
            </div>
          </form>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold uppercase text-[#111315]">
              Daftar Program Master
            </h2>
            {loading ? (
              <p className="text-sm text-[#525860]">Memuat program...</p>
            ) : programs.length === 0 ? (
              <p className="text-sm text-[#525860] frc-card p-6">
                Belum ada program latihan. Buat program baru atau salin dari <strong>Template Dasar 10K</strong> di atas.
              </p>
            ) : (
              programs.map((p) => (
                <div key={p.id} className="frc-card p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-2xl font-bold uppercase text-[#111315]">
                          {p.name}
                        </h3>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                            p.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : p.status === 'Archived'
                                ? 'bg-[#F6F5F1] text-[#525860] border-[#E4E1D8]'
                                : 'bg-amber-50 text-amber-800 border-amber-300'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#525860] mt-1 tabular-nums">
                        {p.goal || 'Tanpa tujuan khusus'} / {p.sessions.length} sesi / {p.assignmentsCount} assignment
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleCustomize(p.id)}
                        className="min-h-[38px] px-3 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold hover:bg-[#F6F5F1]"
                      >
                        Salin Kustom
                      </button>
                      {p.status === 'Draft' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleProgramStatus(p.id, 'Active')}
                          className="frc-btn-dark min-h-[38px] px-3 text-xs"
                        >
                          Aktifkan
                        </button>
                      )}
                      {p.status !== 'Archived' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleProgramStatus(p.id, 'Archived')}
                          className="min-h-[38px] px-3 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold hover:bg-[#F6F5F1]"
                        >
                          Arsipkan
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#F6F5F1] text-[#525860] uppercase tracking-wider border-y border-[#E4E1D8]">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Hari Ke-</th>
                          <th className="px-3 py-2 font-semibold">Jenis Latihan</th>
                          <th className="px-3 py-2 font-semibold">Target Jarak</th>
                          <th className="px-3 py-2 font-semibold">Target Durasi</th>
                          <th className="px-3 py-2 font-semibold">Target Pace</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4E1D8]">
                        {p.sessions.map((s) => (
                          <tr key={s.id}>
                            <td className="px-3 py-2 tabular-nums">Hari {s.dayNumber}</td>
                            <td className="px-3 py-2 font-semibold text-[#111315]">{s.workoutType}</td>
                            <td className="px-3 py-2 tabular-nums">{s.targetDistance !== null ? `${s.targetDistance} km` : '-'}</td>
                            <td className="px-3 py-2 tabular-nums">{s.targetDuration !== null ? `${s.targetDuration} mnt` : '-'}</td>
                            <td className="px-3 py-2 tabular-nums">{s.targetPace !== null ? `${s.targetPace} /km` : '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <form onSubmit={handleCreateTemplate} className="frc-card p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold uppercase text-[#111315] border-b border-[#E4E1D8] pb-2">
              Buat Template Program Baru
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tpl-name" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
                  Nama Template *
                </label>
                <input id="tpl-name" type="text" required value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="mis. Template Half Marathon" className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="tpl-desc" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">
                  Deskripsi
                </label>
                <input id="tpl-desc" type="text" value={tplDesc} onChange={(e) => setTplDesc(e.target.value)} placeholder="Ringkasan template..." className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm" />
              </div>
            </div>
            {renderSessionEditor(tplSessions, setTplSessions)}
            <div className="flex justify-end pt-2">
              <button type="submit" disabled={busy} className="frc-btn-primary min-h-[44px] px-5 text-sm disabled:opacity-60">
                Simpan Template
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {templates.map((t) => (
              <div key={t.id} className="frc-card p-5 space-y-2.5">
                <div className="flex flex-wrap justify-between items-start gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-bold uppercase text-[#111315]">{t.name}</h3>
                    <p className="text-xs text-[#525860] tabular-nums">
                      {t.description || '-'} / {t.sessions.length} sesi / dipakai {t.programsCount} program
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setTab('programs'); applyTemplateToForm(String(t.id)); }}
                    className="frc-btn-dark min-h-[38px] px-3.5 text-xs"
                  >
                    Gunakan Template
                  </button>
                </div>
                <ul className="text-xs text-[#2D3238] space-y-1 pt-1 border-t border-[#E4E1D8]">
                  {t.sessions.map((s) => (
                    <li key={s.id} className="pt-1 tabular-nums">
                      Hari {s.dayNumber}: <strong>{s.workoutType}</strong> ({s.targetDistance ?? '-'} km / {s.targetDuration ?? '-'} mnt)
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
