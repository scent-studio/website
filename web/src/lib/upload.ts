import { v2 as cloudinary } from 'cloudinary';
import { ApiError } from './http';
import { compressImage } from './images';

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_BYTES = 5 * 1024 * 1024;

export const cloudinaryEnabled = () =>
  !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

function uploadBuffer(buffer: Buffer, folder: string): Promise<string> {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: 'image', quality: 'auto', fetch_format: 'auto' }, (err, res) =>
        err || !res ? reject(err ?? new Error('Upload failed')) : resolve(res.secure_url)
      )
      .end(buffer);
  });
}

/**
 * Stores an image and returns a URL for it. With Cloudinary configured this is a real CDN URL
 * (the recommended production setup). Without it, falls back to an inline data URL so local
 * development works without credentials; the /media route + next/image still keep it fast.
 */
export async function storeImage(file: File, opts: { folder: string; maxWidth: number; quality: number }): Promise<string> {
  if (!ALLOWED.has(file.type)) throw ApiError.badRequest('Only JPEG, PNG, WebP, GIF images allowed');
  if (file.size > MAX_BYTES) throw ApiError.badRequest('Image must be 5MB or smaller');
  const raw = Buffer.from(await file.arrayBuffer());
  const { buffer, mime } = await compressImage(raw, file.type, opts.maxWidth, opts.quality);
  if (cloudinaryEnabled()) return uploadBuffer(buffer, `scent-studio/${opts.folder}`);
  return `data:${mime};base64,${buffer.toString('base64')}`;
}
