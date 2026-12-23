import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import { AppShell } from '@/components/AppShell';
import { getSessionUser } from '@/lib/auth';
import { PaymentsClient } from './PaymentsClient';

export default async function CoachPaymentsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (user.role !== UserRole.Coach) redirect('/member/dashboard');

  return (
    <AppShell role="Coach" userName={user.name} userEmail={user.email}>
      <PaymentsClient />
    </AppShell>
  );
}
