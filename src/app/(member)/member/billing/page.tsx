import { redirect } from 'next/navigation';
import { UserRole } from '@prisma/client';
import { AppShell } from '@/components/AppShell';
import { getSessionUser } from '@/lib/auth';
import { BillingClient } from './BillingClient';

export default async function MemberBillingPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (user.role !== UserRole.Member) redirect('/coach/dashboard');

  return (
    <AppShell role="Member" userName={user.name} userEmail={user.email} category={user.category}>
      <BillingClient />
    </AppShell>
  );
}
