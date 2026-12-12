'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  addToLocalCart,
  clearLocalCart,
  getCartItemCount,
  getCartSubtotal,
  getLocalCart,
  onCartChange,
  removeFromLocalCart,
  updateLocalCartQuantity,
} from '@/lib/cartStorage';
import type { LocalCartItem, Product } from '@/types';

/** The cart lives in localStorage (guest + signed-in alike); the server re-prices at checkout. */
export function useCart() {
  const [items, setItems] = useState<LocalCartItem[]>([]);

  useEffect(() => {
    setItems(getLocalCart());
    return onCartChange(() => setItems(getLocalCart()));
  }, []);

  const addToCart = useCallback((product: Product, quantity = 1, size = '') => addToLocalCart(product, quantity, size), []);
  const updateQuantity = useCallback((productId: string, size: string, quantity: number) => updateLocalCartQuantity(productId, size, quantity), []);
  const removeFromCart = useCallback((productId: string, size?: string) => removeFromLocalCart(productId, size), []);
  const clearCart = useCallback(() => clearLocalCart(), []);

  return {
    items,
    totalQuantity: getCartItemCount(items),
    totalPrice: getCartSubtotal(items),
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };
}
