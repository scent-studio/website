import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Home, ChevronRight, Calendar, User, Tag, ArrowLeft } from 'lucide-react';
import { Link } from '@/lib/router';
import SmartImage from '@/components/ui/SmartImage';
import { getBlogBySlug } from '@/lib/data/content';
import { cleanHtml } from '@/lib/sanitize';
import { formatDate } from '@/lib/utils';
import { SITE_NAME, SITE_URL } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const blog = await getBlogBySlug((await params).slug);
  if (!blog) return { title: 'Article not found' };
  return {
    title: `${blog.title} - Journal`,
    description: blog.excerpt,
    alternates: { canonical: `/blog/${blog.slug}` },
    openGraph: { type: 'article', title: blog.title, description: blog.excerpt, images: blog.image ? [blog.image] : undefined },
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const blog = await getBlogBySlug((await params).slug);
  if (!blog) notFound();
  const author = typeof blog.author === 'object' ? blog.author?.name : blog.author;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt,
    author: { '@type': 'Person', name: author || SITE_NAME },
    publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` } },
    image: blog.image ? [blog.image.startsWith('http') ? blog.image : `${SITE_URL}${blog.image}`] : undefined,
  };

  return (
    <div className="bg-luxury-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-1.5 text-sm mb-8" aria-label="Breadcrumb">
          <Link to="/" className="text-luxury-steel hover:text-luxury-gold transition-colors" aria-label="Home"><Home size={14} /></Link>
          <ChevronRight size={12} className="text-luxury-steel/50" />
          <Link to="/blog" className="text-luxury-steel hover:text-luxury-gold transition-colors">Journal</Link>
          <ChevronRight size={12} className="text-luxury-steel/50" />
          <span className="text-luxury-gold-dark">{blog.title}</span>
        </nav>
        <article>
          <div className="aspect-[16/9] overflow-hidden border border-luxury-border mb-8 bg-luxury-warm">
            <SmartImage src={blog.image || '/logo.png'} alt={blog.title} width={1200} height={675} sizes="(max-width: 768px) 100vw, 768px" priority className="w-full h-full object-cover" />
          </div>
          <div className="flex items-center gap-4 text-xs text-luxury-steel mb-4">
            <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(blog.publishedAt || blog.createdAt)}</span>
            {author && <span className="flex items-center gap-1"><User size={12} /> {author}</span>}
          </div>
          <h1 className="text-3xl md:text-4xl font-display text-luxury-charcoal tracking-wider mb-6">{blog.title}</h1>
          {blog.tags?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {blog.tags.map((tag: string) => (
                <span key={tag} className="flex items-center gap-1 text-xs text-luxury-gold-dark bg-luxury-gold/10 px-3 py-1"><Tag size={10} /> {tag}</span>
              ))}
            </div>
          )}
          <div className="prose max-w-none text-luxury-steel leading-relaxed" dangerouslySetInnerHTML={{ __html: cleanHtml(blog.content || blog.excerpt || '') }} />
          <div className="mt-12 pt-8 border-t border-luxury-border">
            <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-luxury-gold-dark hover:text-luxury-gold transition-colors"><ArrowLeft size={14} /> Back to Journal</Link>
          </div>
        </article>
      </div>
    </div>
  );
}
