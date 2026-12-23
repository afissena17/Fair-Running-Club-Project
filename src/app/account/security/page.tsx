import { redirect } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { ChangePasswordCard } from '@/components/ChangePasswordCard';
import { getSessionUser } from '@/lib/auth';

export default async function AccountSecurityPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  return (
    <AppShell role={user.role} userName={user.name} userEmail={user.email} category={user.category}>
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="border-b border-[#E4E1D8] pb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Akun</p>
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
            Keamanan Akun
          </h1>
          <p className="text-sm text-[#525860] mt-2">
            Kelola password masuk akun <strong>{user.email}</strong>.
          </p>
        </div>
        <ChangePasswordCard />
      </div>
    </AppShell>
  );
}
