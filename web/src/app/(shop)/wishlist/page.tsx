import type { Metadata } from 'next';
import WishlistPage from '@/views/WishlistPage';

export const metadata: Metadata = {
  title: "Your Wishlist",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <WishlistPage />;
}
