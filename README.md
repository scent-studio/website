# Scent Studio

Next.js 16 storefront + admin (App Router, MongoDB/Mongoose, Tailwind). App lives in `web/`.

## Run locally
```
cd web
cp .env.example .env.local   # fill MONGODB_URI, JWT secrets, optional Cloudinary/SMTP
npm install
npm run dev
```
Dev sample data: `MONGODB_URI=... node scripts/seed-dev.mjs` (admin@example.com / customer@example.com, password in the script).

## Deploy (Vercel)
Set the project **Root Directory** to `web`, add the env vars from `.env.example`, deploy.

## Images
Old data stored images as base64 inside MongoDB. They are now served via `/media/...` (re-encoded to WebP, immutably cached,
optimised by `next/image`). To move them to Cloudinary permanently: set the Cloudinary env vars and run
`node scripts/migrate-images-to-cloudinary.mjs --dry`, then without `--dry`. New uploads go to Cloudinary automatically.

## Notes
- Prices, shipping, tax and coupon discounts are computed server-side at checkout.
- Auth is an httpOnly cookie; `/admin` and `/account` are guarded on the server.
- Admin new-order alerts poll `/api/orders/latest` (no websocket needed on serverless).
- `backend/`, `frontend/`, `api/` are the previous Vite/Express app, kept for reference until cut-over.
