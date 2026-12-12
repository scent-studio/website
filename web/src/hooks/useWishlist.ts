'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { wishlistService } from '@/services/wishlistService';
import {
  addToLocalWishlist,
  getLocalWishlist,
  isInLocalWishlist,
  onWishlistChange,
  removeFromLocalWishlist,
  saveLocalWishlist,
  type WishlistItem,
} from '@/lib/wishlistStorage';
import type { Product } from '@/types';

/**
 * localStorage is the source of truth (works for guests and is instant). For signed-in users
 * every change is mirrored to the server so the wishlist follows them across devices.
 */
export function useWishlist() {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
    setItems(getLocalWishlist());
    return onWishlistChange(() => setItems(getLocalWishlist()));
  }, []);

  // On login: merge server wishlist into local and push local-only items up.
  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await wishlistService.getWishlist();
        const server: any[] = res.data?.products || [];
        const local = getLocalWishlist();
        const merged = [...local];
        for (const p of server) if (!merged.some((i) => i._id === p._id)) merged.push(p);
        if (!cancelled) saveLocalWishlist(merged);
        for (const l of local) if (!server.some((p) => p._id === l._id)) await wishlistService.addToWishlist(l._id).catch(() => {});
      } catch {
        /* offline: keep local */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const isInWishlist = useCallback((id: string) => items.some((i) => i._id === id), [items]);

  const toggle = useCallback(
    async (product: Product | WishlistItem) => {
      const was = isInLocalWishlist(product._id);
      if (was) removeFromLocalWishlist(product._id);
      else addToLocalWishlist(product);
      toast.success(was ? 'Removed from wishlist' : 'Added to wishlist');
      if (isAuthenticated) {
        try {
          if (was) await wishlistService.removeFromWishlist(product._id);
          else await wishlistService.addToWishlist(product._id);
        } catch {
          /* local copy stays; will re-sync on next login */
        }
      }
      return !was;
    },
    [isAuthenticated]
  );

  const clear = useCallback(async () => {
    saveLocalWishlist([]);
    if (isAuthenticated) await wishlistService.clearWishlist().catch(() => {});
  }, [isAuthenticated]);

  return { items, isInWishlist, toggle, clear };
}
