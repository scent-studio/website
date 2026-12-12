import sharp from 'sharp';

const COMPRESSIBLE = new Set(['image/jpeg', 'image/png', 'image/webp']);

/** Small card thumbnail kept for legacy docs that still store images inline. */
export async function generateThumbnail(dataUrl: string): Promise<string | null> {
  const m = /^data:(image\/[a-z+]+);base64,(.+)$/i.exec(dataUrl);
  if (!m) return null; // already a real URL: next/image handles resizing, no thumbnail needed
  try {
    const out = await sharp(Buffer.from(m[2], 'base64')).rotate().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    return `data:image/webp;base64,${out.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function compressImage(buffer: Buffer, mime: string, maxWidth = 1200, quality = 80) {
  if (!COMPRESSIBLE.has(mime)) return { buffer, mime };
  try {
    const toWebp = mime !== 'image/jpeg';
    let p = sharp(buffer).rotate().resize({ width: maxWidth, withoutEnlargement: true });
    p = toWebp ? p.webp({ quality }) : p.jpeg({ quality, mozjpeg: true });
    const out = await p.toBuffer();
    return out.length < buffer.length ? { buffer: out, mime: toWebp ? 'image/webp' : 'image/jpeg' } : { buffer, mime };
  } catch {
    return { buffer, mime };
  }
}
