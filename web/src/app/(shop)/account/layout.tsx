import { redirect } from 'next/navigation';
import { getServerUser } from '@/lib/auth';
import UserDashboardLayout from '@/views/user/UserDashboardLayout';

export const metadata = { robots: { index: false, follow: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getServerUser();
  if (!user) redirect('/login?next=/account');
  return <UserDashboardLayout>{children}</UserDashboardLayout>;
}
