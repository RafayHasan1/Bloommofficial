import type { Product } from "@/lib/products";
import { ScrunchieArt } from "./Art";

export function ProductImage({ product, colorIdx = 0, src }: { product: Product; colorIdx?: number; src?: string }) {
  const url = src ?? product.images[0];
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={product.name} loading="lazy" />;
  }
  return <ScrunchieArt color={product.colors?.[colorIdx]?.hex ?? "#B79AD6"} />;
}
