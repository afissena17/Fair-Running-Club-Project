'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';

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
  status: 'Pending' | 'Approved' | 'Rejected';
  rejectionReason: string | null;
  duplicateWarnings: DuplicateWarning[];
  evidence: Array<{ id: number; fileName: string; fileSize: number }>;
  createdAt: string;
}

const ACTIVITY_TYPES = ['Easy Run', 'Long Run', 'Interval', 'Tempo Run', 'Recovery Jog', 'Race', 'Trail Run', 'Lainnya'];

function statusBadge(status: ReportRow['status']) {
  if (status === 'Approved') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (status === 'Rejected') return 'bg-red-50 text-red-700 border border-red-200';
  return 'bg-amber-50 text-amber-800 border border-amber-300';
}

export function ManualReportClient() {
  const [activityDate, setActivityDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [activityType, setActivityType] = useState('Easy Run');
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [movingTime, setMovingTime] = useState('');
  const [averagePace, setAveragePace] = useState('');
  const [averageHeartRate, setAverageHeartRate] = useState('');
  const [cadence, setCadence] = useState('');
  const [elevationGain, setElevationGain] = useState('');
  const [calories, setCalories] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [fileInputKey, setFileInputKey] = useState(0);

  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
    warnings?: DuplicateWarning[];
  } | null>(null);

  const loadMyReports = useCallback(async () => {
    setLoadingReports(true);
    try {
      const res = await fetch('/api/v1/manual-reports', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) setReports(json.data as ReportRow[]);
    } finally {
      setLoadingReports(false);
    }
  }, []);

  useEffect(() => {
    loadMyReports();
  }, [loadMyReports]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (files.length === 0) {
      setFeedback({ type: 'err', text: 'Wajib melampirkan minimal 1 berkas bukti (JPG/PNG).' });
      return;
    }

    const fd = new FormData();
    fd.set('activity_date', activityDate);
    fd.set('activity_type', activityType);
    if (distance.trim()) fd.set('distance', distance.trim());
    if (duration.trim()) fd.set('duration', duration.trim());
    if (movingTime.trim()) fd.set('moving_time', movingTime.trim());
    if (averagePace.trim()) fd.set('average_pace', averagePace.trim());
    if (averageHeartRate.trim()) fd.set('average_heart_rate', averageHeartRate.trim());
    if (cadence.trim()) fd.set('cadence', cadence.trim());
    if (elevationGain.trim()) fd.set('elevation_gain', elevationGain.trim());
    if (calories.trim()) fd.set('calories', calories.trim());
    for (const f of files) {
      fd.append('evidence', f);
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/manual-reports', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'err',
          text: json?.error?.message || 'Gagal mengirim laporan manual.',
        });
        return;
      }

      const created = json.data.report as ReportRow;
      setFeedback({
        type: 'ok',
        text: `Laporan #${created.id} terkirim dengan status Pending. Akan masuk Riwayat Aktivitas resmi setelah disetujui Coach.`,
        warnings: created.duplicateWarnings,
      });

      setDistance('');
      setDuration('');
      setMovingTime('');
      setAveragePace('');
      setAverageHeartRate('');
      setCadence('');
      setElevationGain('');
      setCalories('');
      setFiles([]);
      setFileInputKey((k) => k + 1);
      await loadMyReports();
    } catch {
      setFeedback({ type: 'err', text: 'Tidak dapat terhubung ke server.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="border-b border-[#E4E1D8] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Aktivitas &amp; Program</p>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
          Laporan Latihan Manual
        </h1>
        <p className="text-sm text-[#525860] mt-2">
          Metrik yang tidak diketahui boleh dikosongkan (disimpan sebagai <em>NULL</em>, bukan 0). Wajib melampirkan minimal 1 bukti pendukung JPG/PNG (maks. 10 MB).
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`rounded-md border px-4 py-3 text-sm space-y-2 ${
            feedback.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-red-300 bg-red-50 text-red-800'
          }`}
        >
          <p>{feedback.text}</p>
          {feedback.warnings && feedback.warnings.length > 0 && (
            <div className="rounded border border-amber-300 bg-amber-50 text-amber-950 p-3 text-xs space-y-1">
              <p className="font-bold">Peringatan Indikasi Duplikasi ({feedback.warnings.length} kandidat):</p>
              {feedback.warnings.map((w, i) => (
                <p key={i}>[{w.source}] {w.reason}</p>
              ))}
              <p className="italic">Coach akan meninjau kandidat ini sebelum menyetujui laporan Anda.</p>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 frc-card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase text-[#111315] border-b border-[#E4E1D8] pb-2">
            Data Aktivitas Latihan
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="activity_date" className="block text-sm font-semibold text-[#111315] mb-1">
                Tanggal Aktivitas *
              </label>
              <input
                id="activity_date"
                type="date"
                required
                value={activityDate}
                onChange={(e) => setActivityDate(e.target.value)}
                className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="activity_type" className="block text-sm font-semibold text-[#111315] mb-1">
                Jenis Aktivitas *
              </label>
              <select
                id="activity_type"
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] bg-white"
              >
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="distance" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Jarak (km, opsional)</label>
              <input id="distance" type="number" step="0.01" min="0.01" value={distance} onChange={(e) => setDistance(e.target.value)} placeholder="mis. 5.50" className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums" />
            </div>
            <div>
              <label htmlFor="duration" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Durasi (menit)</label>
              <input id="duration" type="number" step="1" min="1" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="mis. 35" className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums" />
            </div>
            <div>
              <label htmlFor="moving_time" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Moving Time (mnt)</label>
              <input id="moving_time" type="number" step="1" min="1" value={movingTime} onChange={(e) => setMovingTime(e.target.value)} placeholder="mis. 34" className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="average_pace" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Avg Pace (mnt/km)</label>
              <input id="average_pace" type="number" step="0.01" min="0.01" value={averagePace} onChange={(e) => setAveragePace(e.target.value)} placeholder="mis. 6.30" className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums" />
            </div>
            <div>
              <label htmlFor="average_heart_rate" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Avg HR (bpm)</label>
              <input id="average_heart_rate" type="number" step="1" min="1" value={averageHeartRate} onChange={(e) => setAverageHeartRate(e.target.value)} placeholder="mis. 148" className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums" />
            </div>
            <div>
              <label htmlFor="cadence" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Cadence (spm)</label>
              <input id="cadence" type="number" step="1" min="1" value={cadence} onChange={(e) => setCadence(e.target.value)} placeholder="mis. 172" className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="elevation_gain" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Elevation Gain (m)</label>
              <input id="elevation_gain" type="number" step="0.1" min="0" value={elevationGain} onChange={(e) => setElevationGain(e.target.value)} placeholder="mis. 42" className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums" />
            </div>
            <div>
              <label htmlFor="calories" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Calories (kcal)</label>
              <input id="calories" type="number" step="1" min="1" value={calories} onChange={(e) => setCalories(e.target.value)} placeholder="mis. 360" className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums" />
            </div>
          </div>
        </div>

        <div className="frc-card p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-bold uppercase text-[#111315] border-b border-[#E4E1D8] pb-2">
              Bukti Pendukung *
            </h2>
            <div className="rounded-md border-2 border-dashed border-[#CFCBC0] bg-[#F6F5F1] p-4 text-center space-y-2.5">
              <label htmlFor="evidence-files" className="block text-xs font-bold text-[#111315]">
                Pilih screenshot atau foto hasil latihan
              </label>
              <p className="text-[11px] text-[#525860]">
                Format JPG/PNG asli / Maks. 10 MB per berkas / Maks. 5 berkas
              </p>
              <input
                id="evidence-files"
                key={fileInputKey}
                type="file"
                accept="image/jpeg,image/png"
                multiple
                onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
                className="block w-full text-xs text-[#111315] file:mr-3 file:py-2 file:px-3 file:rounded-md file:border file:border-[#CFCBC0] file:text-xs file:font-semibold file:bg-white file:text-[#111315] hover:file:bg-[#E4E1D8]"
              />
            </div>

            {files.length > 0 && (
              <ul className="space-y-1.5 text-xs text-[#111315]">
                {files.map((f, idx) => (
                  <li key={`${f.name}-${idx}`} className="flex items-center justify-between border-b border-[#E4E1D8] py-1.5">
                    <span className="truncate font-medium">{f.name}</span>
                    <span className="text-[#525860] shrink-0 ml-2 tabular-nums">{(f.size / 1024 / 1024).toFixed(2)} MB</span>
                  </li>
                ))}
              </ul>
            )}

            <p className="text-[11px] text-[#525860] leading-relaxed">
              Berkas disimpan di penyimpanan privat di luar folder publik dan hanya dapat dibuka oleh Anda serta Coach.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="frc-btn-primary w-full min-h-[46px] text-sm disabled:opacity-60"
          >
            {submitting ? 'Mengirim Laporan...' : 'Kirim Laporan (Pending)'}
          </button>
        </div>
      </form>

      {/* Riwayat Laporan Manual Member */}
      <div className="frc-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E4E1D8] bg-[#F6F5F1] flex items-center justify-between">
          <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
            Status Laporan Manual Saya
          </h2>
          <span className="text-xs font-semibold text-[#525860] tabular-nums">{reports.length} laporan</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-xs font-semibold uppercase tracking-wider text-[#525860]">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Jenis</th>
                <th className="px-4 py-3">Jarak</th>
                <th className="px-4 py-3">Durasi</th>
                <th className="px-4 py-3">Bukti</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E1D8]">
              {loadingReports ? (
                <tr><td colSpan={7} className="px-4 py-6 text-center text-[#525860]">Memuat riwayat laporan...</td></tr>
              ) : reports.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-6 text-center text-[#525860]">Belum ada laporan manual yang dikirim.</td></tr>
              ) : (
                reports.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F6F5F1]/60">
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums text-[#525860]">{r.activityDate}</td>
                    <td className="px-4 py-3 font-semibold text-[#111315]">{r.activityType}</td>
                    <td className="px-4 py-3 tabular-nums">{r.distance !== null ? `${r.distance} km` : '-'}</td>
                    <td className="px-4 py-3 tabular-nums">{r.duration !== null ? `${r.duration} mnt` : '-'}</td>
                    <td className="px-4 py-3">
                      {r.evidence.map((ev) => (
                        <a
                          key={ev.id}
                          href={`/api/v1/evidence/${ev.id}/view`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold underline text-[#9A280A] mr-2"
                        >
                          Lihat
                        </a>
                      ))}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded ${statusBadge(r.status)}`}>
                        {r.status}
                      </span>
                      {r.duplicateWarnings.length > 0 && (
                        <span className="ml-1.5 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded border border-amber-400 bg-amber-50 text-amber-900">
                          Cek Dup.
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525860]">
                      {r.rejectionReason || (r.status === 'Pending' ? 'Menunggu validasi Coach' : 'Masuk Activity resmi')}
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
