import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import { AppShell } from '@/components/AppShell';
import { getSessionUser } from '@/lib/auth';
import { MemberProfileClient } from './MemberProfileClient';

export default async function MemberProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (user.role !== UserRole.Member) redirect('/coach/dashboard');

  return (
    <AppShell role="Member" userName={user.name} userEmail={user.email} category={user.category}>
      <MemberProfileClient />
    </AppShell>
  );
}
