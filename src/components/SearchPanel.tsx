"use client";

import { useState } from "react";
import { PRODUCTS } from "@/lib/products";
import { CATEGORIES, SHOP_CATEGORIES, type Nav } from "@/lib/view";
import { Icon } from "./Icons";
import { Price } from "./ProductCard";
import { ProductImage } from "./ProductImage";

const INDEX = PRODUCTS.map((p) => ({
  p,
  name: p.name.toLowerCase(),
  text: `${p.name} ${CATEGORIES.find((c) => c.id === p.category)?.label} ${p.description}`.toLowerCase(),
}));

export function SearchPanel({ nav, onClose }: { nav: Nav; onClose: () => void }) {
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length
    ? INDEX.filter((x) => words.every((w) => x.text.includes(w.replace(/s$/, ""))))
        .sort((a, b) => Number(b.name.includes(words[0])) - Number(a.name.includes(words[0])))
        .map((x) => x.p)
    : [];

  return (
    <div className="search" role="dialog" aria-modal="true" aria-label="Search" tabIndex={-1} data-overlay>
      <div className="wrap">
        <div className="search-bar">
          <Icon name="search" />
          <input data-autofocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try pink, polka or unicorn" aria-label="Search products" autoComplete="off" enterKeyHint="search" />
          <button className="icon-btn" aria-label="Close search" onClick={onClose}><Icon name="close" /></button>
        </div>
        <p className="search-status" role="status">
          {!words.length ? "Or browse a category" : hits.length ? `${hits.length} ${hits.length === 1 ? "match" : "matches"}` : `Nothing matches “${q.trim()}”. Try a colour, or browse a category.`}
        </p>
        {hits.length > 0 ? (
          <ul className="hits">
            {hits.slice(0, 12).map((p) => (
              <li key={p.id}>
                <a {...nav.productLink(p.id)}>
                  <span className="hit-img"><ProductImage product={p} sizes="90px" alt="" /></span>
                  <span><b>{p.name}</b><Price p={p} /></span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="controls">
            {SHOP_CATEGORIES.map((c) => <a key={c.id} className="chip" {...nav.link(c.id)}>{c.label}</a>)}
          </div>
        )}
      </div>
    </div>
  );
}
