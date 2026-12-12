'use client';
/**
 * Thin react-router-compatible API on top of next/navigation so the ported components
 * (Link `to=`, useNavigate, useParams, useSearchParams, useLocation) keep working unchanged.
 */
import NextLink from 'next/link';
import { useParams as useNextParams, usePathname, useRouter, useSearchParams as useNextSearchParams } from 'next/navigation';
import { forwardRef, useCallback, useMemo } from 'react';
import type { AnchorHTMLAttributes, ReactNode } from 'react';

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string;
  replace?: boolean;
  prefetch?: boolean;
  children?: ReactNode;
};

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, ...rest }, ref) {
  return <NextLink ref={ref} href={to} {...rest} />;
});

export const NavLink = forwardRef<
  HTMLAnchorElement,
  Omit<LinkProps, 'className'> & { className?: string | ((s: { isActive: boolean }) => string); end?: boolean }
>(function NavLink({ to, className, end, ...rest }, ref) {
  const pathname = usePathname();
  const isActive = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
  return <NextLink ref={ref} href={to} className={typeof className === 'function' ? className({ isActive }) : className} {...rest} />;
});

export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (to: string | number, opts?: { replace?: boolean }) => {
      if (typeof to === 'number') return to < 0 ? router.back() : router.forward();
      return opts?.replace ? router.replace(to) : router.push(to);
    },
    [router]
  );
}

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>() {
  return (useNextParams() ?? {}) as unknown as T;
}

export function useLocation() {
  const pathname = usePathname();
  const sp = useNextSearchParams();
  return useMemo(() => ({ pathname, search: sp?.toString() ? `?${sp.toString()}` : '', hash: '', state: null as any }), [pathname, sp]);
}

export function useSearchParams(): [URLSearchParams, (next: URLSearchParams | Record<string, string>, opts?: { replace?: boolean }) => void] {
  const sp = useNextSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const params = useMemo(() => new URLSearchParams(sp?.toString() ?? ''), [sp]);
  const set = useCallback(
    (next: URLSearchParams | Record<string, string>, opts?: { replace?: boolean }) => {
      const q = (next instanceof URLSearchParams ? next : new URLSearchParams(next)).toString();
      const url = q ? `${pathname}?${q}` : pathname;
      if (opts?.replace) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [router, pathname]
  );
  return [params, set];
}
