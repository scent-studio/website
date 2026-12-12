import { findProductSize } from './utils';

/** Shared by the browser (cart display) and the server (authoritative order totals). PKR. */
export const SHIPPING = { freeThreshold: 3000, flatRate: 200, taxRate: 0 } as const;

export const calcShipping = (subtotal: number) => (subtotal >= SHIPPING.freeThreshold ? 0 : SHIPPING.flatRate);
export const calcTax = (subtotal: number) => Math.round(subtotal * SHIPPING.taxRate);

type PriceableProduct = {
  price?: number;
  discount?: number;
  discountedPrice?: number;
  sizes?: { size?: string; price?: number }[];
};

export function getProductUnitPrice(product: PriceableProduct, size?: string): number {
  if (size && product.sizes?.length) {
    const match = findProductSize(product.sizes, size);
    if (match && match.price != null && Number(match.price) > 0) {
      const sizePrice = Number(match.price);
      if (
        product.discount &&
        product.discount > 0 &&
        product.discountedPrice &&
        (product.sizes.length <= 1 || Math.abs(sizePrice - Number(product.price || 0)) < 1)
      ) {
        return Number(product.discountedPrice);
      }
      return sizePrice;
    }
  }
  if (product.discount && product.discount > 0 && product.discountedPrice) return Number(product.discountedPrice) || 0;
  return Number(product.price) || 0;
}

export function couponDiscount(
  coupon: { type: 'percentage' | 'fixed'; value: number; maxDiscount?: number },
  subtotal: number
): number {
  let d = coupon.type === 'percentage' ? (subtotal * coupon.value) / 100 : coupon.value;
  if (coupon.type === 'percentage' && coupon.maxDiscount && coupon.maxDiscount > 0) d = Math.min(d, coupon.maxDiscount);
  return Math.min(Math.round(d), subtotal);
}
