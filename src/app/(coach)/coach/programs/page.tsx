import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import { AppShell } from '@/components/AppShell';
import { getSessionUser } from '@/lib/auth';
import { ProgramsClient } from './ProgramsClient';

export default async function CoachProgramsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (user.role !== UserRole.Coach) redirect('/member/dashboard');

  return (
    <AppShell role="Coach" userName={user.name} userEmail={user.email}>
      <ProgramsClient />
    </AppShell>
  );
}
