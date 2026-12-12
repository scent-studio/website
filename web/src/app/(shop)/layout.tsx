import { Suspense } from 'react';
import Layout from '@/components/layout/Layout';

// Client components read the URL (useSearchParams) for active links, filters, etc. The boundary lets
// the rest of every page stay statically rendered.
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <Layout>{children}</Layout>
    </Suspense>
  );
}
