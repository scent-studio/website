import type { Metadata } from 'next';
import ShippingPolicyPage from '@/views/ShippingPolicyPage';

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Delivery times, charges and coverage across Pakistan.",
  alternates: { canonical: "/shipping-policy" },
};

export default function Page() {
  return <ShippingPolicyPage />;
}
