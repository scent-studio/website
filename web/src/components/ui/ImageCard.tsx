import { Link } from '@/lib/router';
import SmartImage from './SmartImage';

/** Full-bleed image tile with a title overlay (categories, collections). Server-renderable. */
export default function ImageCard({ href, image, title, description, aspect = 'aspect-[4/5]', sizes }: { href: string; image?: string; title: string; description?: string; aspect?: string; sizes?: string }) {
  return (
    <Link to={href} className={`group block relative overflow-hidden ${aspect} bg-luxury-warm`}>
      <SmartImage
        src={image || '/logo.png'}
        alt={title}
        width={900}
        height={1100}
        sizes={sizes || '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <h3 className="text-xl font-display text-white tracking-wider">{title}</h3>
        {description && <p className="text-sm text-white/75 mt-1 line-clamp-2">{description}</p>}
      </div>
    </Link>
  );
}
