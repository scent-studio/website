import type { Metadata } from 'next';
import ReturnPolicyPage from '@/views/ReturnPolicyPage';

export const metadata: Metadata = {
  title: "Return & Exchange Policy",
  description: "Our return and exchange terms.",
  alternates: { canonical: "/return-policy" },
};

export default function Page() {
  return <ReturnPolicyPage />;
}
