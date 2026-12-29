import Image from "next/image";
import type { Product } from "@/lib/products";
import { ScrunchieArt } from "./Art";

type Props = {
  product: Product;
  colorIdx?: number;
  src?: string;
  /** How wide the picture is on screen, so phones download a small file. */
  sizes: string;
  alt?: string;
  priority?: boolean;
  className?: string;
};

// Fills its parent, which must be position: relative.
export function ProductImage({ product, colorIdx = 0, src, sizes, alt, priority, className }: Props) {
  const url = src ?? product.images[0];
  if (url) return <Image src={url} alt={alt ?? product.name} fill sizes={sizes} preload={priority} loading={priority ? undefined : "lazy"} className={className} />;
  return <ScrunchieArt color={product.colors?.[colorIdx]?.hex ?? "#B79AD6"} />;
}
