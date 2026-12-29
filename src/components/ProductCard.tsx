import type { Product } from "@/lib/products";
import { rs } from "@/lib/format";
import type { Nav } from "@/lib/view";
import { Icon } from "./Icons";
import { ProductImage } from "./ProductImage";

export function Price({ p }: { p: Product }) {
  return (
    <span className="price">
      {rs(p.price)}
      {p.was && (
        <>
          {" "}
          <s aria-label={`Was ${rs(p.was)}`}>{rs(p.was)}</s>
        </>
      )}
    </span>
  );
}

type Props = { p: Product; nav: Nav; sizes?: string; lead?: boolean; heading?: "h2" | "h3" };

export function ProductCard({ p, nav, sizes = "(max-width: 760px) 50vw, 25vw", lead, heading: H = "h3" }: Props) {
  // A second photo appears on hover. The mehendi one is an instruction sheet, so it stays on the product page.
  const second = p.category === "mehendi" ? undefined : p.images[1];
  return (
    <article className={`card ${p.category}${lead ? " lead" : ""}`}>
      <a className="card-link" {...nav.productLink(p.id)}>
        <div className="thumb">
          <ProductImage product={p} sizes={sizes} />
          {second && <ProductImage product={p} src={second} sizes={sizes} alt="" className="second" />}
          {p.tag && <span className="tag">{p.tag}</span>}
        </div>
        <div className="card-text">
          <H>{p.name}</H>
          <Price p={p} />
        </div>
      </a>
      <button className="add" aria-label={`Add ${p.name} to cart`} onClick={() => nav.quickAdd(p.id)}>
        <Icon name="plus" size={20} />
      </button>
    </article>
  );
}
