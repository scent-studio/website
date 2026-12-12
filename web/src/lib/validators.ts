import { z } from 'zod';

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain uppercase, lowercase, and number');
const email = z.string().trim().toLowerCase().email('Please provide a valid email');
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  password,
  phone: z.string().trim().optional(),
});
export const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required') });
export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().optional(),
  avatar: z.string().optional(),
  addresses: z
    .array(
      z.object({
        name: z.string(),
        phone: z.string(),
        street: z.string(),
        city: z.string(),
        state: z.string(),
        zip: z.string().optional().default('N/A'),
        country: z.string().default('Pakistan'),
        isDefault: z.boolean().optional(),
      })
    )
    .optional(),
});
export const updatePasswordSchema = z.object({ currentPassword: z.string().min(1), newPassword: password });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ password });

const address = z.object({
  name: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  street: z.string().trim().min(1),
  city: z.string().trim().min(1),
  state: z.string().trim().min(1),
  zip: z.string().trim().optional().transform((v) => v || 'N/A'),
  country: z.string().trim().min(1),
});

/**
 * Prices/totals from the browser are intentionally NOT accepted: the server recomputes
 * everything from the database (see lib/pricing.ts), so a tampered client can't pay Rs. 1.
 */
export const createOrderSchema = z.object({
  orderItems: z
    .array(z.object({ product: objectId, size: z.string().min(1), quantity: z.number().int().min(1).max(50) }))
    .min(1, 'Order must have at least one item'),
  shippingAddress: address,
  billingAddress: address,
  paymentMethod: z.enum(['credit_card', 'debit_card', 'paypal', 'stripe', 'bank_transfer', 'cash_on_delivery']),
  coupon: z.string().optional(),
  guestInfo: z.object({ name: z.string().trim().optional(), email: z.string().trim().email().optional().or(z.literal('')), phone: z.string().trim().optional() }).optional(),
});

export const updateStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'packed', 'shipped', 'delivering', 'delivered', 'cancelled', 'refunded']),
  note: z.string().trim().optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  phone: z.string().trim().optional().or(z.literal('')),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(10, 'Message must be between 10 and 5000 characters').max(5000),
});
export const replyContactSchema = z.object({ reply: z.string().trim().min(1, 'Reply is required') });

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(1).max(200),
  comment: z.string().trim().min(1).max(2000),
  images: z.array(z.string()).max(5).optional(),
});
export const reviewUpdateSchema = reviewSchema.partial();

export const couponSchema = z.object({
  code: z.string().trim().min(3).max(20).regex(/^[a-z0-9]+$/i, 'Code must contain only letters and numbers'),
  type: z.enum(['percentage', 'fixed']),
  value: z.number().min(0),
  minOrder: z.number().min(0).optional(),
  maxDiscount: z.number().min(0).optional(),
  usageLimit: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
  expiresAt: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Expiry date must be a valid date'),
});
export const couponUpdateSchema = couponSchema.partial();
export const validateCouponSchema = z.object({ code: z.string().trim().min(1), subtotal: z.number().min(0).optional() });

const sizeSchema = z.object({ size: z.string().min(1), price: z.number().min(0), stock: z.number().int().min(0), sku: z.string().min(1) });
export const productSchema = z
  .object({
    name: z.string().trim().min(2).max(200),
    description: z.string().trim().min(1).max(5000),
    shortDescription: z.string().trim().max(500).optional(),
    category: objectId,
    brand: objectId.nullable().optional().or(z.literal('')),
    price: z.number().min(0),
    discount: z.number().min(0).max(100).optional(),
    discountedPrice: z.number().min(0).optional(),
    gender: z.enum(['male', 'female', 'unisex']),
    stock: z.number().int().min(0).optional(),
    sizes: z.array(sizeSchema).optional(),
    images: z.array(z.string()).max(10).optional(),
  })
  .passthrough();
export const productUpdateSchema = productSchema.partial().passthrough();

export const nameDescSchema = (extra: z.ZodRawShape = {}) =>
  z.object({ name: z.string().trim().min(2).max(100), description: z.string().trim().min(1).max(2000), ...extra }).passthrough();
