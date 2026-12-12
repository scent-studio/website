import Image, { type ImageProps } from 'next/image';

type Props = Omit<ImageProps, 'width' | 'height' | 'src' | 'alt'> & {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

/**
 * Drop-in replacement for <img>: served through next/image (AVIF/WebP, responsive srcset,
 * lazy by default, CDN-cached). Sizing still comes from `className`; width/height only give
 * the browser an aspect ratio so nothing shifts while loading.
 */
export default function SmartImage({ src, alt, width = 800, height = 1000, sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw', ...rest }: Props) {
  // Inline previews (blob:/data:) can't go through the optimiser.
  const unoptimized = src.startsWith('blob:') || src.startsWith('data:');
  return <Image src={src} alt={alt} width={width} height={height} sizes={sizes} unoptimized={unoptimized} {...rest} />;
}
