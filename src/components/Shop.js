"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";

function matchesCategory(product, filter) {
  if (Array.isArray(product.shopCategoryIds)) return product.shopCategoryIds.includes(filter.id);
  const category = String(product.category || "").toLowerCase();
  const words = category.split(/[^a-z0-9]+/).filter(Boolean);
  const keywords = String(filter.match || "").toLowerCase().split(",").map((item) => item.trim()).filter(Boolean);
  if (!keywords.length) return category === String(filter.label || "").toLowerCase();
  return keywords.some((keyword) => keyword.includes(" ") ? category.includes(keyword) : words.includes(keyword));
}

export default function Shop({ initialSiteName = "M.S. Aroma", category = "", query = "", sort = "" }) {
  const [products, setProducts] = useState([]); const [currency, setCurrency] = useState("PKR"); const [siteName, setSiteName] = useState(initialSiteName); const [columns, setColumns] = useState(4); const [shopCategories, setShopCategories] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { fetch("/api/products").then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then((data) => { setProducts(data.products || []); setCurrency(data.currency || "PKR"); setSiteName(data.siteName || initialSiteName); setColumns(Math.max(2, Math.min(5, Number(data.productColumns) || 4))); setShopCategories(data.shopCategories || []); }).catch(() => setError("The collection could not be loaded. Please try again.")).finally(() => setLoading(false)); }, [initialSiteName]);
  const normalizedCategory = category.toLowerCase();
  const activeCategory = shopCategories.find((item) => item.slug === normalizedCategory && item.enabled !== false);
  const active = activeCategory?.label || "All fragrances";
  const filtered = useMemo(() => {
    let result = products.filter((product) => (!activeCategory || matchesCategory(product, activeCategory)) && `${product.name} ${product.description || ""} ${product.category || ""}`.toLowerCase().includes(query.toLowerCase()));
    if (sort === "popular") result = [...result].sort((a, b) => (b.unitsSold || 0) - (a.unitsSold || 0));
    return result;
  }, [products, activeCategory, query, sort]);
  const title = query ? `Results for â€œ${query}â€` : sort === "popular" ? "Most loved scents" : active === "All fragrances" ? "The collection" : active;
  return <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-9 md:px-8 md:pt-14">
    <section className="relative mb-8 overflow-hidden border border-white/75 bg-[radial-gradient(ellipse_at_84%_18%,rgba(194,187,153,.32),transparent_35%),linear-gradient(130deg,rgba(255,255,255,.82),rgba(241,239,230,.56))] px-6 py-9 shadow-[0_22px_60px_rgba(45,43,33,.06)] sm:px-10 md:mb-12 md:px-14 md:py-12"><div className="relative z-10 max-w-2xl"><p className="eyebrow">{siteName} Â· The fragrance wardrobe</p><h1 className="editorial-serif mt-3 text-5xl leading-[.98] md:text-7xl">{title}</h1><p className="mt-4 max-w-lg text-sm leading-6 text-[#77786e]">Considered scents for every version of you. Find the one that feels like yours.</p></div><div aria-hidden="true" className="absolute -right-14 -top-20 h-72 w-72 rounded-full border border-white/70 bg-white/10 shadow-[inset_0_0_45px_rgba(255,255,255,.65)] backdrop-blur-xl md:right-16 md:top-1/2 md:-translate-y-1/2"><div className="absolute inset-8 rounded-full border border-white/65"/><div className="absolute inset-[4.5rem] rounded-full bg-[radial-gradient(circle_at_35%_25%,rgba(255,255,255,.9),rgba(119,123,90,.14)_42%,rgba(40,39,31,.2))] shadow-[0_15px_30px_rgba(45,43,33,.12)]"/></div></section>
    <div className="horizontal-scroll mb-8 flex gap-2 overflow-x-auto pb-2"><Link href="/shop" className={`whitespace-nowrap border px-4 py-2.5 text-[9px] uppercase tracking-[.14em] transition ${!activeCategory ? "border-[#24251f] bg-[#24251f] text-white shadow-sm" : "border-white/80 bg-white/35 text-[#77786e] backdrop-blur-md hover:border-[#777b5a] hover:text-[#535741]"}`}>All fragrances</Link>{shopCategories.filter((item) => item.enabled !== false).map((item) => <Link key={item.id} href={`/shop?category=${encodeURIComponent(item.slug)}`} className={`whitespace-nowrap border px-4 py-2.5 text-[9px] uppercase tracking-[.14em] transition ${activeCategory?.id === item.id ? "border-[#24251f] bg-[#24251f] text-white shadow-sm" : "border-white/80 bg-white/35 text-[#77786e] backdrop-blur-md hover:border-[#777b5a] hover:text-[#535741]"}`}>{item.label}</Link>)}<Link href="/shop?sort=popular" className={`whitespace-nowrap border px-4 py-2.5 text-[9px] uppercase tracking-[.14em] transition ${sort === "popular" ? "border-[#24251f] bg-[#24251f] text-white" : "border-white/80 bg-white/35 text-[#77786e] hover:border-[#777b5a]"}`}>Top selling</Link></div>
    <div className="mb-5 flex items-center justify-between border-b border-[#e5e3dc] pb-3"><p className="eyebrow">{loading ? "Preparing your edit" : `${filtered.length} fragrances`}</p><p className="hidden text-[9px] uppercase tracking-[.14em] text-[#929187] sm:block">Complimentary delivery over PKR 5,000</p></div>
    {error && <p role="alert" className="glass-panel p-5 text-sm text-[#8d4f45]">{error}</p>}
    {loading ? <div className="grid gap-5 sm:grid-cols-2" style={{ "--catalogue-columns": columns }}>{[0,1,2,3].map((item) => <div key={item} className="glass-panel aspect-[4/5.8] animate-pulse bg-white/30" />)}</div> : filtered.length ? <div className="catalogue-grid gap-5" style={{ "--catalogue-columns": columns }}>{filtered.map((product, index) => <ProductCard key={product._id} product={product} index={index} />)}</div> : !error && <div className="glass-panel px-6 py-16 text-center"><p className="editorial-serif text-3xl">This edit is still taking shape.</p><p className="mt-3 text-sm text-[#77786e]">Try another fragrance or explore the full collection.</p><Link href="/shop" className="editorial-button editorial-button-outline mt-6">View all scents</Link></div>}
    <section className="glass-panel glass-shine relative mt-16 grid overflow-hidden bg-[#e7e5da]/75 md:grid-cols-[1fr_1fr]"><div className="relative min-h-64 overflow-hidden"><img src="/images/roqan-lifestyle.jpeg" alt="A quiet moment with Roqan fragrance" className="absolute inset-0 h-full w-full object-cover"/><div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"/></div><div className="relative flex flex-col justify-center px-6 py-9 sm:px-10 md:px-12"><p className="eyebrow">A signature that stays</p><h2 className="editorial-serif mt-3 text-4xl leading-tight md:text-5xl">A little ritual.<br/>A lasting impression.</h2><p className="mt-4 max-w-sm text-sm leading-6 text-[#77786e]">Make a moment your own with a fragrance chosen for the way you want to feel.</p><Link href="/gallery" className="mt-6 self-start border-b border-[#777b5a] pb-2 text-[9px] uppercase tracking-[.15em]">Discover our world â†—</Link></div></section>
  </div>;
}
