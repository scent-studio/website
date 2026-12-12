import type { Metadata } from 'next';
import FAQPage from '@/views/FAQPage';

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about orders, shipping and our fragrances.",
  alternates: { canonical: "/faq" },
};

export default function Page() {
  return <FAQPage />;
}
