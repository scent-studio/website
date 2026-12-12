import type { Metadata } from 'next';
import TermsPage from '@/views/TermsPage';

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for shopping at Scent Studio.",
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return <TermsPage />;
}
