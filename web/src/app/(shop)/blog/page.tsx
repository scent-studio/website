import type { Metadata } from 'next';
import { Calendar, Tag, User, ArrowRight } from 'lucide-react';
import { Link } from '@/lib/router';
import PageHeader from '@/components/layout/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import SmartImage from '@/components/ui/SmartImage';
import UrlPagination from '@/components/ui/UrlPagination';
import { getBlogs } from '@/lib/data/content';
import { formatDate, truncate } from '@/lib/utils';
import type { SearchParams } from '@/lib/shopQuery';

export const metadata: Metadata = { title: 'Journal', description: 'Stories, guides, and insights from the world of luxury fragrances.', alternates: { canonical: '/blog' } };

export default async function BlogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const page = Math.max(parseInt(String(sp.page || '1'), 10) || 1, 1);
  const { items: blogs, total, limit } = await getBlogs(page, 9);
  return (
    <div>
      <PageHeader title="Journal" subtitle="Stories, guides, and insights from the world of luxury fragrances" breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Blog' }]} />
      <section className="py-16 bg-luxury-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {blogs.length === 0 ? (
            <EmptyState title="No articles yet" description="Check back soon for new content." />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {blogs.map((blog) => (
                  <article key={blog._id}>
                    <Link to={`/blog/${blog.slug}`} className="group block">
                      <div className="relative overflow-hidden aspect-[16/10] border border-luxury-border bg-luxury-warm">
                        <SmartImage src={blog.image || '/logo.png'} alt={blog.title} width={800} height={500} sizes="(max-width: 768px) 100vw, 33vw" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      </div>
                      <div className="mt-5">
                        <div className="flex items-center gap-4 text-xs text-luxury-steel mb-3">
                          <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(blog.publishedAt || blog.createdAt)}</span>
                          {blog.author && <span className="flex items-center gap-1"><User size={12} /> {typeof blog.author === 'object' ? blog.author?.name : blog.author}</span>}
                        </div>
                        <h2 className="text-lg font-serif text-luxury-charcoal group-hover:text-luxury-gold-dark transition-colors mb-2">{blog.title}</h2>
                        <p className="text-sm text-luxury-steel leading-relaxed">{truncate(blog.excerpt || '', 120)}</p>
                        {blog.tags?.length > 0 && (
                          <div className="flex items-center gap-2 mt-3">
                            {blog.tags.slice(0, 3).map((tag: string) => (
                              <span key={tag} className="flex items-center gap-1 text-[10px] text-luxury-gold-dark bg-luxury-gold/10 px-2 py-0.5"><Tag size={10} /> {tag}</span>
                            ))}
                          </div>
                        )}
                        <span className="inline-flex items-center gap-1 text-sm text-luxury-gold-dark mt-4 group-hover:gap-2 transition-all">Read More <ArrowRight size={14} /></span>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
              <UrlPagination page={page} totalPages={Math.ceil(total / limit)} className="mt-12" />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
