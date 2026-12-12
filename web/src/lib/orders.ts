import Product from '@/models/Product';
import Coupon from '@/models/Coupon';
import { ApiError } from './http';
import { calcShipping, calcTax, couponDiscount, getProductUnitPrice } from './pricing';

export async function restoreStock(orderItems: any[]) {
  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    if (!product) continue;
    const size = product.sizes.find((s: any) => s.size === item.size);
    if (size) size.stock += item.quantity;
    product.stock = (product.stock || 0) + item.quantity;
    product.totalSales = Math.max(0, (product.totalSales || 0) - item.quantity);
    await product.save();
  }
}

/** Validate a coupon against a subtotal and compute the discount. Throws ApiError on any problem. */
export async function evaluateCoupon(code: string, subtotal: number) {
  const coupon: any = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  if (!coupon) throw ApiError.notFound('Coupon not found');
  if (!coupon.isActive) throw ApiError.badRequest('This coupon is no longer active');
  if (coupon.isExpired) throw ApiError.badRequest('This coupon has expired');
  if (coupon.isMaxedOut) throw ApiError.badRequest('This coupon has reached its usage limit');
  if (coupon.minOrder > 0 && subtotal < coupon.minOrder) {
    throw ApiError.badRequest(`Minimum order amount of Rs. ${coupon.minOrder} required`);
  }
  return { coupon, discountAmount: couponDiscount(coupon, subtotal) };
}

/**
 * Authoritative pricing: re-reads every product from the database. Nothing the browser sent
 * (prices, totals, discount) is trusted.
 */
export async function priceOrder(items: { product: string; size: string; quantity: number }[], couponCode?: string) {
  const lines: any[] = [];
  const toUpdate: { product: any; sizeInfo: any; quantity: number }[] = [];

  for (const item of items) {
    const product: any = await Product.findById(item.product);
    if (!product || product.isVisible === false) throw ApiError.notFound(`Product ${item.product} not found`);
    const sizeInfo = product.sizes.find((s: any) => s.size === item.size);
    if (!sizeInfo) throw ApiError.badRequest(`Size ${item.size} not available for ${product.name}`);
    if (sizeInfo.stock < item.quantity) throw ApiError.badRequest(`Insufficient stock for ${product.name} (${item.size})`);

    const price = getProductUnitPrice(product.toObject(), item.size);
    const thumb = typeof product.thumbnail === 'string' && !product.thumbnail.startsWith('data:') ? product.thumbnail : '';
    const first = product.images?.[0];
    const image = thumb || (first && !first.startsWith('data:') ? first : `/media/product/${product._id}/thumb`);
    lines.push({ product: product._id, name: product.name, image, size: item.size, quantity: item.quantity, price });
    toUpdate.push({ product, sizeInfo, quantity: item.quantity });
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  let discount = 0;
  let couponDoc: any = null;
  if (couponCode) {
    const r = await evaluateCoupon(couponCode, subtotal);
    couponDoc = r.coupon;
    discount = r.discountAmount;
  }
  const shippingCost = calcShipping(subtotal);
  const tax = calcTax(subtotal);
  const total = Math.max(0, subtotal + shippingCost + tax - discount);
  return { lines, toUpdate, subtotal, shippingCost, tax, discount, total, couponDoc };
}
