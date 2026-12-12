// One-off: move base64 data-URL images stored in MongoDB to Cloudinary and replace them with URLs.
// Usage: MONGODB_URI=... CLOUDINARY_CLOUD_NAME=... CLOUDINARY_API_KEY=... CLOUDINARY_API_SECRET=... \
//        node scripts/migrate-images-to-cloudinary.mjs [--dry]
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';

const dry = process.argv.includes('--dry');
cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;

// collection -> fields holding one image (string) or many (array)
const targets = {
  products: ['images'], banners: ['image', 'mobileImage'], categories: ['image'], collections: ['image'],
  brands: ['logo', 'image'], blogs: ['image'], reviews: ['images'], users: ['avatar'],
};
const isData = (v) => typeof v === 'string' && v.startsWith('data:image');
let moved = 0;
const upload = async (v, folder) => {
  moved++;
  if (dry) return v;
  const r = await cloudinary.uploader.upload(v, { folder: `scentstudio/${folder}`, quality: 'auto', fetch_format: 'auto' });
  return r.secure_url;
};

for (const [col, fields] of Object.entries(targets)) {
  const cursor = db.collection(col).find({});
  for await (const doc of cursor) {
    const set = {};
    for (const f of fields) {
      const v = doc[f];
      if (Array.isArray(v) && v.some(isData)) set[f] = await Promise.all(v.map((x) => (isData(x) ? upload(x, col) : x)));
      else if (isData(v)) set[f] = await upload(v, col);
    }
    if (Object.keys(set).length && !dry) await db.collection(col).updateOne({ _id: doc._id }, { $set: set });
    if (Object.keys(set).length) console.log(`${col} ${doc._id}: ${Object.keys(set).join(', ')}`);
  }
}
console.log(`${dry ? 'would move' : 'moved'} ${moved} images`);
await mongoose.disconnect();
