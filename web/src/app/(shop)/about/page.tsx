import type { Metadata } from 'next';
import AboutPage from '@/views/AboutPage';

export const metadata: Metadata = {
  title: "About Us",
  description: "The story behind Scent Studio and our premium-inspired fragrances.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return <AboutPage />;
}
