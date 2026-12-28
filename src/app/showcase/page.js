"use client";
import Link from "next/link";
import { useState } from "react";
import { galleryImages } from "@/data/images";

export default function ShowcasePage() {
  const [index, setIndex] = useState(0);
  const item = galleryImages[index];
  const move = (direction) => setIndex((current) => (current + direction + galleryImages.length) % galleryImages.length);
  return <div className="mx-auto max-w-[1320px] px-5 pb-12 pt-12 md:px-10 md:pt-16">
    <div className="mb-8 flex items-end justify-between gap-4 border-b border-[#e5e3dc] pb-7"><div><p className="eyebrow">A closer look</p><h1 className="editorial-serif mt-3 text-5xl md:text-6xl">Featured stories</h1></div><Link href="/shop" className="hidden border-b border-[#777b5a] pb-1 text-[10px] uppercase tracking-[.16em] sm:block">Shop the collection ↗</Link></div>
    <section className="grid overflow-hidden bg-[#efeee8] md:grid-cols-[1.12fr_.88fr]">
      <div className="relative min-h-[420px] bg-[#e6e3da] md:min-h-[650px]"><img key={item.src} src={item.src} alt={item.title} className="absolute inset-0 h-full w-full object-cover" /><span className="absolute left-5 top-5 bg-[#f7f6f2]/90 px-3 py-2 text-[9px] uppercase tracking-[.16em]">{item.series}</span></div>
      <div className="flex flex-col justify-between p-6 md:p-12 lg:p-16"><div><p className="eyebrow">A scent story · {String(index + 1).padStart(2, "0")}</p><h2 className="editorial-serif mt-5 text-5xl md:text-6xl">{item.title}</h2><p className="mt-4 text-sm text-[#77786e]">{item.note}</p><div className="mt-10 h-px bg-[#dedcd4]" /><p className="mt-8 max-w-sm text-sm leading-7 text-[#77786e]">Some fragrances announce their arrival. Others become part of the moment. Discover a scent with its own quiet point of view.</p><Link href="/shop" className="editorial-button mt-8">Discover the scent <span>↗</span></Link></div>
        <div className="mt-12 flex items-center justify-between border-t border-[#dedcd4] pt-5"><span className="text-[10px] uppercase tracking-[.16em] text-[#929187]">{String(index + 1).padStart(2, "0")} / {String(galleryImages.length).padStart(2, "0")}</span><div className="flex gap-2"><button type="button" onClick={() => move(-1)} aria-label="Previous story" className="grid h-11 w-11 place-items-center border border-[#d8d6ce] transition hover:bg-[#24251f] hover:text-white">←</button><button type="button" onClick={() => move(1)} aria-label="Next story" className="grid h-11 w-11 place-items-center border border-[#d8d6ce] transition hover:bg-[#24251f] hover:text-white">→</button></div></div>
      </div>
    </section>
  </div>;
}
