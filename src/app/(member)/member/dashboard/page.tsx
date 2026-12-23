import Link from 'next/link';
import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import { AppShell } from '@/components/AppShell';
import { ProgressTrendChart } from '@/components/ProgressTrendChart';
import { getSessionUser } from '@/lib/auth';
import { formatBillingSuffix, formatCategoryLabel, formatIdr } from '@/lib/club-info';
import { getMemberDashboardSummary } from '@/modules/monitoring/service';

export default async function MemberDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (user.role !== UserRole.Member) redirect('/coach/dashboard');

  const summary = await getMemberDashboardSummary(user.id);

  const cards = [
    {
      label: 'Program Aktif',
      value: summary.counts.activeAssignments,
      note: 'Lihat jadwal latihan',
      href: '/member/schedule',
      accent: false,
    },
    {
      label: 'Aktivitas Resmi',
      value: summary.counts.activityCount,
      note: 'Lihat riwayat & lapor',
      href: '/member/activities',
      accent: false,
    },
    {
      label: 'Sportwatch',
      value: summary.connection ? summary.connection.status : 'Terputus',
      note: summary.connection ? `Terhubung: ${summary.connection.provider}` : 'Hubungkan Garmin / Strava / File',
      href: '/member/sportwatch',
      accent: false,
    },
    {
      label: 'Notifikasi Baru',
      value: summary.counts.unreadNotifications,
      note: 'Buka pusat notifikasi',
      href: '/notifications',
      accent: summary.counts.unreadNotifications > 0,
    },
  ];

  return (
    <AppShell role="Member" userName={user.name} userEmail={user.email} category={user.category}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E1D8] pb-5">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">
              Portal Latihan Member
            </p>
            <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
              Dashboard Member
            </h1>
            <p className="text-sm text-[#525860] mt-2">
              Halo, <strong className="text-[#111315]">{user.name}</strong> (
              <strong className="text-[#111315]">{formatCategoryLabel(user.category)}</strong>).
              {summary.activePackage && (
                <>
                  {' '}Paket: <strong className="text-[#111315]">{summary.activePackage.name}</strong> (
                  {formatIdr(summary.activePackage.priceIdr)}
                  {formatBillingSuffix(summary.activePackage.billingType)}).
                </>
              )}
            </p>
          </div>
          <Link
            href="/member/reports/new"
            className="frc-btn-primary inline-flex min-h-[44px] shrink-0 items-center justify-center px-5 text-sm whitespace-nowrap"
          >
            + Kirim Laporan Manual
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className={`rounded-xl border p-5 transition-colors flex flex-col justify-between gap-3 ${
                card.accent
                  ? 'bg-[#111315] text-white border-[#111315] hover:border-[#C83812]'
                  : 'bg-white text-[#111315] border-[#E4E1D8] hover:border-[#111315]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`text-xs font-bold uppercase tracking-wider ${
                    card.accent ? 'text-neutral-300' : 'text-[#525860]'
                  }`}
                >
                  {card.label}
                </p>
                {card.accent && (
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#C83812]" aria-hidden="true" />
                )}
              </div>
              <p className="font-display text-4xl sm:text-5xl font-extrabold tabular-nums leading-none">
                {card.value}
              </p>
              <p
                className={`text-xs font-medium ${
                  card.accent ? 'text-[#FF9E85]' : 'text-[#525860]'
                }`}
              >
                {card.note}
              </p>
            </Link>
          ))}
        </div>

        {summary.activePackage && summary.activePackage.billingType === 'Monthly' && (
          <div className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
            summary.daysRemaining !== null && summary.daysRemaining <= 5
              ? 'border-amber-400 bg-amber-50 text-amber-950'
              : 'border-[#E4E1D8] bg-white text-[#111315]'
          }`}>
            <div className="text-sm">
              <p className="font-bold">
                Masa Aktif {summary.activePackage.name}:{' '}
                {summary.packageExpiresAt
                  ? summary.daysRemaining !== null && summary.daysRemaining <= 0
                    ? 'Sudah Berakhir'
                    : `Tersisa ${summary.daysRemaining} hari`
                  : 'Belum tercatat'}
              </p>
              {summary.packageExpiresAt && (
                <p className="text-xs opacity-80 tabular-nums">
                  Berlaku hingga{' '}
                  {new Date(summary.packageExpiresAt).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              )}
            </div>
            <Link
              href="/member/billing"
              className="frc-btn-dark inline-flex min-h-[40px] items-center px-4 text-xs"
            >
              Kelola / Perpanjang Paket
            </Link>
          </div>
        )}

        <ProgressTrendChart data={summary.weeklyTrends} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Jadwal Terdekat */}
          <section className="frc-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E4E1D8] flex justify-between items-center gap-2">
              <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
                Jadwal Sesi Terdekat
              </h2>
              <Link
                href="/member/schedule"
                className="text-xs font-semibold text-[#9A280A] underline underline-offset-2 shrink-0"
              >
                Lihat semua
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-[#525860] uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Tanggal</th>
                    <th className="px-4 py-2.5 font-semibold">Program</th>
                    <th className="px-4 py-2.5 font-semibold">Sesi</th>
                    <th className="px-4 py-2.5 font-semibold">Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1D8]">
                  {summary.upcomingSchedules.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-[#525860]">
                        Belum ada sesi terjadwal. Hubungi Coach bila Anda belum menerima program.
                      </td>
                    </tr>
                  ) : (
                    summary.upcomingSchedules.map((s) => (
                      <tr key={s.id} className="hover:bg-[#F6F5F1]/60">
                        <td className="px-4 py-3 whitespace-nowrap tabular-nums text-[#525860]">
                          {s.scheduledDate}
                        </td>
                        <td className="px-4 py-3 text-[#111315]">{s.programName}</td>
                        <td className="px-4 py-3 font-semibold text-[#111315]">{s.workoutType}</td>
                        <td className="px-4 py-3 tabular-nums text-[#111315]">
                          {s.targetDistance !== null ? `${s.targetDistance} km` : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Evaluasi Coach Terbaru */}
          <section className="frc-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E4E1D8]">
              <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
                Catatan Evaluasi Coach Terbaru
              </h2>
            </div>
            <div className="divide-y divide-[#E4E1D8] text-sm">
              {summary.recentEvaluations.length === 0 ? (
                <p className="p-6 text-[#525860] text-sm">
                  Belum ada catatan evaluasi dari Coach.
                </p>
              ) : (
                summary.recentEvaluations.map((e) => (
                  <div key={e.id} className="p-5 space-y-1">
                    <div className="flex flex-wrap justify-between gap-2 text-xs text-[#525860]">
                      <span>
                        {e.coachName}
                        {e.programName ? ` / ${e.programName}` : ''}
                      </span>
                      <span className="tabular-nums">{e.evaluationDate}</span>
                    </div>
                    <p className="font-bold text-[#111315]">{e.summary}</p>
                    <p className="text-xs text-[#3F454D] leading-relaxed">{e.notes}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
