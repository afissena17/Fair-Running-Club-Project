import { redirect } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { getSessionUser } from '@/lib/auth';
import { NotificationsClient } from './NotificationsClient';

export default async function NotificationsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  return (
    <AppShell role={user.role} userName={user.name} userEmail={user.email} category={user.category}>
      <NotificationsClient role={user.role} />
    </AppShell>
  );
}
