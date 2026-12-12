import type { Metadata } from 'next';
import ContactPage from '@/views/ContactPage';

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Scent Studio for orders, questions and support.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return <ContactPage />;
}
