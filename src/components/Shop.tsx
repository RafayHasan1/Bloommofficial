"use client";

import { useMemo } from "react";
import { PRODUCTS, type Category, type Product } from "@/lib/products";
import { rs } from "@/lib/format";
import { ProductImage } from "./ProductImage";

export type Filter = "all" | Category;
export type Sort = "new" | "low" | "high";

type Props = {
  filter: Filter;
  sort: Sort;
  onFilter: (f: Filter) => void;
  onSort: (s: Sort) => void;
  onOpen: (id: string) => void;
};

export function Shop({ filter, sort, onFilter, onSort, onOpen }: Props) {
  const list = useMemo(() => {
    let l = PRODUCTS.filter((p) => filter === "all" || p.category === filter);
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [filter, sort]);

  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "kaftan", label: "Kaftans" },
    { id: "scrunchie", label: "Scrunchies" },
    { id: "nails", label: "Nails" },
    { id: "mehendi", label: "Mehendi stickers" },
  ];

  const sections: { id: Category; title: string; sub: string }[] = [
    { id: "kaftan", title: "Kaftans", sub: "Flowy, breathable, effortless" },
    { id: "nails", title: "Nails", sub: "Press-on sets to match your outfit" },
    { id: "mehendi", title: "Mehendi stickers", sub: "Gold henna designs, no mess" },
    { id: "scrunchie", title: "Scrunchies", sub: "Silk, satin and cotton" },
  ];

  const goTo = (f: Filter) => {
    onFilter(f);
    setTimeout(() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }), 0);
  };

  const Card = ({ p }: { p: Product }) => (
    <button className="card" aria-label={`View ${p.name}`} onClick={() => onOpen(p.id)}>
      <div className="thumb" style={{ background: `var(--${p.bg})` }}>
        {p.tag && <span className="tag">{p.tag}</span>}
        <ProductImage product={p} />
        <span className="quick">Quick view</span>
      </div>
      <h3>{p.name}</h3>
      <div className="price">
        {rs(p.price)}
        {p.was && <s>{rs(p.was)}</s>}
      </div>
      {p.free && <span className="freechip">{p.free}</span>}
      {p.colors && (
        <div className="sw">
          {p.colors.map((c) => (
            <i key={c.name} style={{ background: c.hex }} />
          ))}
        </div>
      )}
    </button>
  );

  const controls = (
    <div className="controls">
      {chips.map((c) => (
        <button key={c.id} className="chip" aria-pressed={filter === c.id} onClick={() => onFilter(c.id)}>
          {c.label}
        </button>
      ))}
      {filter !== "all" && (
        <select className="sort" aria-label="Sort products" value={sort} onChange={(e) => onSort(e.target.value as Sort)}>
          <option value="new">Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      )}
    </div>
  );

  // Home view: a short row for each category, with a link to the full section.
  if (filter === "all") {
    return (
      <section className="block" id="shop">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <h2>The Bloom shop</h2>
              <p>Pick a collection to see everything in it.</p>
            </div>
            {controls}
          </div>
          {sections.map((sec) => {
            const items = PRODUCTS.filter((p) => p.category === sec.id);
            if (items.length === 0) return null;
            return (
              <div className="catrow" key={sec.id}>
                <div className="catrow-head">
                  <div>
                    <h3>{sec.title}</h3>
                    <p>{sec.sub}</p>
                  </div>
                  <button className="viewall" onClick={() => goTo(sec.id)}>
                    View all {items.length} →
                  </button>
                </div>
                <div className="grid">
                  {items.slice(0, 3).map((p) => (
                    <Card key={p.id} p={p} />
                  ))}
                  <button className="card morecard" onClick={() => goTo(sec.id)} aria-label={`View all ${sec.title}`}>
                    <div className="thumb">
                      <span>
                        View all
                        <br />
                        {sec.title}
                        <br />→
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // Section view: everything in one category.
  const sec = sections.find((x) => x.id === filter);
  return (
    <section className="block" id="shop">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <h2>{sec?.title}</h2>
            <p>
              {list.length} {list.length === 1 ? "piece" : "pieces"}
            </p>
          </div>
          {controls}
        </div>
        <div className="grid">
          {list.length === 0 && <div className="empty">New pieces are on the way. Check back soon.</div>}
          {list.map((p) => (
            <Card key={p.id} p={p} />
          ))}
        </div>
        <button className="viewall back" onClick={() => goTo("all")}>
          ← Back to all collections
        </button>
      </div>
    </section>
  );
}
