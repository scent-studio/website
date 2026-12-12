'use client';

import { useSearchParams } from '@/lib/router';
import Pagination from './Pagination';

/** Pagination whose state is the `?page=` URL param, so every page of results is crawlable/shareable. */
export default function UrlPagination({ page, totalPages, className }: { page: number; totalPages: number; className?: string }) {
  const [params, setParams] = useSearchParams();
  if (totalPages <= 1) return null;
  return (
    <Pagination
      currentPage={page}
      totalPages={totalPages}
      className={className}
      onPageChange={(p) => {
        const next = new URLSearchParams(params);
        next.set('page', String(p));
        setParams(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />
  );
}
