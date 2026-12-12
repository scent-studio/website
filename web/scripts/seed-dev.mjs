// Dev-only sample data so the storefront/admin can be exercised locally.
// Usage: MONGODB_URI=mongodb://127.0.0.1:27018/scent node scripts/seed-dev.mjs
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Set MONGODB_URI');
await mongoose.connect(uri);
const db = mongoose.connection.db;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const now = new Date();
await Promise.all(['users', 'products', 'categories', 'brands', 'banners', 'orders', 'coupons', 'collections', 'blogs'].map((c) => db.collection(c).deleteMany({})));

const hash = await bcrypt.hash('Test@1234', 10);
await db.collection('users').insertMany([
  { name: 'Admin', email: 'admin@example.com', password: hash, role: 'admin', isVerified: true, addresses: [], createdAt: now, updatedAt: now },
  { name: 'Test Customer', email: 'customer@example.com', password: hash, role: 'user', isVerified: true, addresses: [], createdAt: now, updatedAt: now },
]);

const cats = ['Floral', 'Woody', 'Oriental', 'Fresh'].map((name, i) => ({ name, slug: slug(name), description: `${name} fragrances`, image: ['/uploads/categories/harmonia.png', '/uploads/categories/noir-intense.png', '/uploads/categories/oudh-blanc.png', '/uploads/categories/lamour-eclat.png'][i], isActive: true, order: i, createdAt: now, updatedAt: now }));
const catRes = await db.collection('categories').insertMany(cats);
const catIds = Object.values(catRes.insertedIds);

const brandRes = await db.collection('brands').insertMany([{ name: 'Scent Studio', slug: 'scent-studio', description: 'House brand', isActive: true, createdAt: now, updatedAt: now }]);
const brandId = brandRes.insertedIds[0];

await db.collection('banners').insertMany([1, 2, 3].map((n) => ({ title: `Hero ${n}`, image: `/uploads/hero-banners/banner-${n}.jpeg`, link: '/shop', type: 'hero', isActive: true, order: n, createdAt: now, updatedAt: now })));

const names = ['Noir Intense', 'Oudh Blanc', 'Harmonia', "L'Amour Eclat", 'Amber Nights', 'Velvet Rose', 'Citrus Bloom', 'Sandal Dreams', 'Midnight Musk', 'Ocean Drift', 'Saffron Gold', 'Vanilla Smoke'];
const genders = ['male', 'unisex', 'female'];
const images = ['noir-intense', 'oudh-blanc', 'harmonia', 'lamour-eclat'].map((n) => `/uploads/categories/${n}.png`);
const products = names.map((name, i) => {
  const price = 2500 + (i % 5) * 700;
  const discount = i % 3 === 0 ? 15 : 0;
  const sizes = [
    { size: '30ml', price: price - 800, stock: 20, sku: `SKU-${i}-30` },
    { size: '50ml', price, stock: 15, sku: `SKU-${i}-50` },
    { size: '100ml', price: price + 1200, stock: 10, sku: `SKU-${i}-100` },
  ];
  return {
    name, slug: slug(name), description: `${name} is a long-lasting fragrance with a distinctive character. Top, heart and base notes blend into a signature scent.`,
    shortDescription: `${name} - signature scent`, category: catIds[i % 4], brand: brandId, price, discount,
    discountedPrice: Math.round(price * (1 - discount / 100)), images: [images[i % 4], images[(i + 1) % 4]], sizes,
    gender: genders[i % 3], topNotes: ['Bergamot'], middleNotes: ['Rose'], baseNotes: ['Amber'], tags: i % 4 === 0 ? ['bundle'] : [],
    isNewArrival: i < 6, isBestSeller: i % 2 === 0, isFeatured: i % 4 === 0, isVisible: true, rating: 4.5, numReviews: 0, totalSales: i * 3,
    stock: 45, createdAt: new Date(now - i * 86400000), updatedAt: now,
  };
});
await db.collection('products').insertMany(products);
await db.collection('blogs').insertOne({ title: 'How to pick a fragrance', slug: 'how-to-pick-a-fragrance', excerpt: 'A quick guide.', content: '<p>Start with notes you like.</p><script>alert(1)</script>', image: '/uploads/hero-banners/banner-1.jpeg', author: 'Scent Studio', tags: ['guide'], isPublished: true, publishedAt: now, createdAt: now, updatedAt: now });
console.log('seeded');
await mongoose.disconnect();
