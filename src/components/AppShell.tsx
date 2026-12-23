'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Bell,
  Calendar,
  ClipboardCheck,
  CreditCard,
  FilePlus2,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  UserCircle,
  Users,
  Watch,
  X,
} from 'lucide-react';
import { formatCategoryShort } from '@/lib/club-info';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

interface AppShellProps {
  role: 'Coach' | 'Member';
  userName: string;
  userEmail: string;
  category?: string | null;
  children: React.ReactNode;
}

function BrandMark() {
  return (
    <span
      className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#1B1E23] border border-[#2B3038] overflow-hidden"
      aria-hidden="true"
    >
      <span className="absolute -left-1 top-0 h-full w-1.5 bg-[#C83812] -skew-x-12" />
      <span className="font-display text-sm font-extrabold tracking-wide text-white pl-0.5">
        FRC
      </span>
    </span>
  );
}

export function AppShell({ role, userName, userEmail, category, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const categoryLabel = category ? formatCategoryShort(category) : null;

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const coachGroups: NavGroup[] = [
    {
      title: 'Ringkasan',
      items: [
        { label: 'Dashboard', href: '/coach/dashboard', icon: <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Monitoring & Evaluasi', href: '/coach/monitoring', icon: <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" /> },
      ],
    },
    {
      title: 'Keanggotaan',
      items: [
        { label: 'Seleksi Atlet', href: '/coach/registrations', icon: <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Kelola Member', href: '/coach/members', icon: <Users className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Pembayaran Midtrans', href: '/coach/payments', icon: <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" /> },
      ],
    },
    {
      title: 'Latihan & Validasi',
      items: [
        { label: 'Validasi Laporan', href: '/coach/reports', icon: <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Program & Template', href: '/coach/programs', icon: <ListChecks className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Pembagian Program', href: '/coach/assignments', icon: <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Notifikasi', href: '/notifications', icon: <Bell className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Keamanan Akun', href: '/account/security', icon: <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" /> },
      ],
    },
  ];

  const memberGroups: NavGroup[] = [
    {
      title: 'Ringkasan',
      items: [
        { label: 'Dashboard', href: '/member/dashboard', icon: <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Notifikasi', href: '/notifications', icon: <Bell className="h-4 w-4 shrink-0" aria-hidden="true" /> },
      ],
    },
    {
      title: 'Aktivitas & Program',
      items: [
        { label: 'Laporan Manual', href: '/member/reports/new', icon: <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Riwayat Aktivitas', href: '/member/activities', icon: <Activity className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Program & Jadwal', href: '/member/schedule', icon: <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" /> },
      ],
    },
    {
      title: 'Perangkat & Akun',
      items: [
        { label: 'Paket & Invoice', href: '/member/billing', icon: <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Integrasi Sportwatch', href: '/member/sportwatch', icon: <Watch className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Profil Saya', href: '/member/profile', icon: <UserCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> },
        { label: 'Keamanan Akun', href: '/account/security', icon: <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" /> },
      ],
    },
  ];

  const groups = role === 'Coach' ? coachGroups : memberGroups;

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#111315] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-[#111315] text-white border-b border-[#2B3038] px-4 py-2.5">
        <Link href={role === 'Coach' ? '/coach/dashboard' : '/member/dashboard'} className="flex items-center gap-2.5 min-w-0">
          <BrandMark />
          <div className="min-w-0 leading-tight">
            <p className="font-display text-base font-bold tracking-wide uppercase truncate">
              Fair Running Club
            </p>
            <p className="text-[11px] text-neutral-300 truncate">
              {role}
              {categoryLabel ? ` / ${categoryLabel}` : ''}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#2B3038] bg-[#1B1E23] px-3 text-xs font-semibold text-white hover:bg-[#252A31] active:translate-y-px"
        >
          {open ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Tutup</span>
            </>
          ) : (
            <>
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </>
          )}
        </button>
      </header>

      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="Navigasi utama"
        className={`fixed lg:sticky top-0 inset-y-0 left-0 z-50 h-screen w-64 shrink-0 bg-[#111315] text-neutral-100 border-r border-[#2B3038] flex flex-col transform transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 border-b border-[#2B3038]">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 group"
          >
            <BrandMark />
            <div className="leading-tight min-w-0">
              <p className="font-display text-lg font-extrabold tracking-wide uppercase text-white group-hover:text-[#F6F5F1]">
                Fair Running Club
              </p>
              <p className="text-[11px] text-neutral-400">Padang / @fairrunning</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {groups.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-3 pb-1 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                {group.title}
              </p>
              {group.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex min-h-[42px] items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#1B1E23] text-white'
                        : 'text-neutral-300 hover:bg-[#1B1E23]/70 hover:text-white'
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-[#C83812]"
                        aria-hidden="true"
                      />
                    )}
                    <span className={active ? 'text-[#FF7A59]' : 'text-neutral-400'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}

          <div className="pt-2 border-t border-[#2B3038]">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex min-h-[40px] items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-neutral-400 hover:bg-[#1B1E23]/70 hover:text-white transition-colors"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Lihat Beranda Publik</span>
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-[#2B3038] bg-[#15181C] space-y-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{userName}</p>
            <p className="text-xs text-neutral-400 truncate">{userEmail}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-[#252A31] text-neutral-100 border border-[#353B45]">
                {role}
              </span>
              {categoryLabel && (
                <span
                  className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded ${
                    category === 'Atlet'
                      ? 'bg-[#C83812] text-white'
                      : category === 'Casis'
                        ? 'bg-amber-400 text-[#111315]'
                        : 'bg-[#F6F5F1] text-[#111315]'
                  }`}
                >
                  {categoryLabel}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-semibold border border-[#353B45] bg-[#1B1E23] text-neutral-100 hover:bg-[#252A31] disabled:opacity-60 transition-colors"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{loggingOut ? 'Keluar...' : 'Keluar Akun'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
        {children}
      </main>
    </div>
  );
}
