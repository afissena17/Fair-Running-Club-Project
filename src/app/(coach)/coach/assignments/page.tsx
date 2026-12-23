import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import { AppShell } from '@/components/AppShell';
import { getSessionUser } from '@/lib/auth';
import { AssignmentsClient } from './AssignmentsClient';

export default async function CoachAssignmentsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (user.role !== UserRole.Coach) redirect('/member/dashboard');

  return (
    <AppShell role="Coach" userName={user.name} userEmail={user.email}>
      <AssignmentsClient />
    </AppShell>
  );
}
