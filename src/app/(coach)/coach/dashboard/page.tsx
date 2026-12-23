import Link from 'next/link';
import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import { AppShell } from '@/components/AppShell';
import { getSessionUser } from '@/lib/auth';
import { getCoachDashboardSummary } from '@/modules/monitoring/service';

export default async function CoachDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (user.role !== UserRole.Coach) redirect('/member/dashboard');

  const summary = await getCoachDashboardSummary();

  const cards = [
    {
      label: 'Anggota Aktif',
      value: summary.counts.activeMembers,
      note: `${summary.counts.activeAtlet} Atlet / ${summary.counts.activePrivateRunners} PR / ${summary.counts.activeCasis} Casis`,
      href: '/coach/members',
      accent: false,
    },
    {
      label: 'Seleksi Atlet Pending',
      value: summary.counts.pendingAtletRegistrations,
      note: 'Tinjau pengajuan Atlet',
      href: '/coach/registrations',
      accent: summary.counts.pendingAtletRegistrations > 0,
    },
    {
      label: 'Transaksi Midtrans Lunas',
      value: summary.counts.paidTransactionsCount,
      note: 'Lihat riwayat pembayaran',
      href: '/coach/payments',
      accent: false,
    },
    {
      label: 'Laporan Manual Pending',
      value: summary.counts.pendingReports,
      note: 'Validasi bukti & duplikasi',
      href: '/coach/reports',
      accent: summary.counts.pendingReports > 0,
    },
  ];

  return (
    <AppShell role="Coach" userName={user.name} userEmail={user.email}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E1D8] pb-5">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">
              Panel Operasional Pelatih
            </p>
            <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
              Dashboard Coach
            </h1>
            <p className="text-sm text-[#525860] mt-2">
              Selamat datang, <strong className="text-[#111315]">{user.name}</strong>. Pantau
              seleksi Atlet, transaksi Midtrans, validasi laporan, dan aktivitas resmi klub.
            </p>
          </div>
          <Link
            href="/coach/monitoring"
            className="frc-btn-primary inline-flex min-h-[44px] shrink-0 items-center justify-center px-5 text-sm whitespace-nowrap"
          >
            Buka Monitoring &amp; Evaluasi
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
              <p className="font-display text-5xl font-extrabold tabular-nums leading-none">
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Antrean Seleksi Atlet & Validasi */}
          <section className="frc-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E4E1D8] flex justify-between items-center gap-2">
              <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
                Seleksi Atlet &amp; Validasi Laporan
              </h2>
              <Link
                href="/coach/registrations"
                className="text-xs font-semibold text-[#9A280A] underline underline-offset-2 shrink-0"
              >
                Lihat semua
              </Link>
            </div>
            <div className="divide-y divide-[#E4E1D8] text-sm">
              {summary.recentPendingRegs.length === 0 &&
              summary.recentPendingReports.length === 0 ? (
                <p className="p-6 text-[#525860] text-sm">
                  Tidak ada pengajuan Atlet atau laporan manual yang menunggu tinjauan.
                </p>
              ) : (
                <>
                  {summary.recentPendingRegs.map((r) => (
                    <div
                      key={`reg-${r.id}`}
                      className="px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#111315] truncate">{r.name}</p>
                        <p className="text-xs text-[#525860] mt-0.5 tabular-nums">
                          Seleksi Atlet Pending / {r.submittedAt}
                        </p>
                      </div>
                      <Link
                        href="/coach/registrations"
                        className="inline-flex min-h-[38px] items-center px-3 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold text-[#111315] hover:bg-[#F6F5F1] shrink-0"
                      >
                        Seleksi
                      </Link>
                    </div>
                  ))}
                  {summary.recentPendingReports.map((r) => (
                    <div
                      key={`rep-${r.id}`}
                      className="px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#111315] truncate">
                          {r.memberName}: {r.activityType}
                        </p>
                        <p className="text-xs text-[#525860] mt-0.5 tabular-nums">
                          Laporan Manual Pending / {r.activityDate}
                          {r.distance !== null ? ` / ${r.distance} km` : ''}
                          {r.hasDuplicateWarning ? ' / Cek Duplikat' : ''}
                        </p>
                      </div>
                      <Link
                        href="/coach/reports"
                        className="inline-flex min-h-[38px] items-center px-3 rounded-md border border-[#CFCBC0] bg-white text-xs font-semibold text-[#111315] hover:bg-[#F6F5F1] shrink-0"
                      >
                        Validasi
                      </Link>
                    </div>
                  ))}
                </>
              )}
            </div>
          </section>

          {/* Aktivitas Terbaru */}
          <section className="frc-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E4E1D8] flex justify-between items-center gap-2">
              <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
                Aktivitas Resmi Terbaru
              </h2>
              <Link
                href="/coach/reports"
                className="text-xs font-semibold text-[#9A280A] underline underline-offset-2 shrink-0"
              >
                Kelola Flag
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-[#525860] uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Member</th>
                    <th className="px-4 py-2.5 font-semibold">Tanggal</th>
                    <th className="px-4 py-2.5 font-semibold">Sumber</th>
                    <th className="px-4 py-2.5 font-semibold">Jarak</th>
                    <th className="px-4 py-2.5 font-semibold">Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1D8]">
                  {summary.recentActivities.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-[#525860]">
                        Belum ada aktivitas resmi tercatat.
                      </td>
                    </tr>
                  ) : (
                    summary.recentActivities.map((a) => (
                      <tr key={a.id} className="hover:bg-[#F6F5F1]/60">
                        <td className="px-4 py-3 font-semibold text-[#111315]">{a.memberName}</td>
                        <td className="px-4 py-3 whitespace-nowrap tabular-nums text-[#525860]">
                          {a.activityDate}
                        </td>
                        <td className="px-4 py-3 text-[#111315]">{a.source}</td>
                        <td className="px-4 py-3 tabular-nums text-[#111315]">
                          {a.distance !== null ? `${a.distance} km` : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                              a.reviewFlag === 'Flagged'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : a.reviewFlag === 'ManualApproved'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-[#F6F5F1] text-[#111315] border border-[#E4E1D8]'
                            }`}
                          >
                            {a.reviewFlag}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
