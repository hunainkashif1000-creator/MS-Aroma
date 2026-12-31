"use client";

import Link from "next/link";
import { useRef } from "react";
import { formatMoney, useStorefront } from "@/components/Storefront";

export default function ProductCard({ product, index = 0 }) {
  const cardRef = useRef(null); const { add, currency, bagName } = useStorefront();
  function tilt(event) {
    if (!cardRef.current || event.pointerType !== "mouse") return;
    const rect = cardRef.current.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width - .5; const y = (event.clientY - rect.top) / rect.height - .5;
    cardRef.current.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-3px)`;
  }
  function reset() { if (cardRef.current) cardRef.current.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg) translateY(0)"; }
  return <article ref={cardRef} onPointerMove={tilt} onPointerLeave={reset} className="product-tilt glass-panel glass-shine group overflow-hidden p-2 transition-[transform,box-shadow] duration-300 hover:shadow-[0_24px_58px_rgba(45,43,33,.15)]" style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}>
    <Link href={`/product/${product._id}`} className="relative block aspect-[4/4.8] overflow-hidden bg-[#ebe8df]">
      <img src={product.image || "/images/fragrance-launch-banner.jpeg"} alt={product.name} loading={index > 3 ? "lazy" : "eager"} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.045]" />
      <span className="absolute left-3 top-3 border border-white/60 bg-[#f7f6f2]/80 px-3 py-2 text-[8px] uppercase tracking-[.16em] text-[#535741] backdrop-blur-lg">{product.category || "The collection"}</span>
      {product.stock <= 3 && <span className="absolute bottom-3 left-3 bg-[#24251f]/75 px-3 py-1.5 text-[8px] uppercase tracking-[.14em] text-white backdrop-blur-md">Almost gone</span>}
    </Link>
    <div className="px-2 pb-2 pt-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><Link href={`/product/${product._id}`} className="editorial-serif block truncate text-[1.35rem] leading-tight">{product.name}</Link><p className="mt-1 line-clamp-2 min-h-8 text-[11px] leading-4 text-[#77786e]">{product.description || "A considered fragrance, crafted to stay with you."}</p></div><span className="whitespace-nowrap pt-1 text-[11px]">{formatMoney(product.price, currency)}</span></div>
      <div className="mt-4 flex items-center gap-2"><Link href={`/product/${product._id}`} className="flex-1 border-b border-[#d9d7ce] py-2 text-[9px] uppercase tracking-[.13em] text-[#77786e] transition hover:text-[#24251f]">Discover scent <span className="float-right text-[#777b5a]">↗</span></Link><button disabled={!product.stock} onClick={() => add(product)} aria-label={`Add ${product.name} to ${bagName}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#d5d3c9] bg-white/45 text-lg transition hover:border-[#777b5a] hover:bg-[#777b5a] hover:text-white disabled:opacity-40">+</button></div>
    </div>
  </article>;
}
