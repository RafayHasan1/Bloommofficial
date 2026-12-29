"use client";

import { useState } from "react";
import { PRODUCTS } from "@/lib/products";
import { CATEGORIES, SHOP_CATEGORIES, type Nav, type Page } from "@/lib/view";
import { ProductCard } from "./ProductCard";

type Sort = "new" | "low" | "high";

export function Listing({ page, nav }: { page: Exclude<Page, "home">; nav: Nav }) {
  const [sort, setSort] = useState<Sort>("new");
  const cat = CATEGORIES.find((c) => c.id === page);
  const list = PRODUCTS.filter((p) => page === "all" || p.category === page);
  if (sort !== "new") list.sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));

  return (
    <section className="wrap listing">
      <div className="listing-head">
        <h1>{cat?.label ?? "Shop all"}</h1>
        <p>{cat?.sub ?? "Every kaftan, nail set and mehendi sticker in the shop."}</p>
      </div>
      <div className="listing-tools">
        <nav className="controls" aria-label="Categories">
          <a className="chip" aria-current={page === "all" ? "page" : undefined} {...nav.link("all")}>All</a>
          {SHOP_CATEGORIES.map((c) => (
            <a key={c.id} className="chip" aria-current={page === c.id ? "page" : undefined} {...nav.link(c.id)}>{c.short}</a>
          ))}
        </nav>
        <span className="count">{list.length} {list.length === 1 ? "piece" : "pieces"}</span>
        <select className="sort" aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="new">Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      <div className="grid">
        {list.map((p) => <ProductCard key={p.id} p={p} nav={nav} heading="h2" />)}
      </div>
    </section>
  );
}
