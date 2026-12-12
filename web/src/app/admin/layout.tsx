import { Suspense } from 'react';
import { redirect, notFound } from 'next/navigation';
import { getServerUser } from '@/lib/auth';
import AdminLayout from '@/components/admin/AdminLayout';

export const metadata = { title: { default: 'Admin', template: '%s | Admin' }, robots: { index: false, follow: false } };

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const user = await getServerUser();
  if (!user) redirect('/login?next=/admin');
  if (user.role !== 'admin') notFound();
  return (
    <Suspense>
      <AdminLayout>{children}</AdminLayout>
    </Suspense>
  );
}
