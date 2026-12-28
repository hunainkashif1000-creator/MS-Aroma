"use client";
import { useState } from "react";
import { galleryImages } from "@/data/images";
import TiltGlassCard from "@/components/TiltGlassCard";

const tabs = ["All stories", "The signatures", "Soft florals", "Fresh rituals"];

export default function GalleryPage() {
  const [activeTab, setActiveTab] = useState("All stories");
  const [selected, setSelected] = useState(null);
  const filtered = activeTab === "All stories" ? galleryImages : galleryImages.filter((img) => img.series === activeTab);
  return <div className="mx-auto max-w-[1320px] px-5 pb-12 pt-12 md:px-10 md:pt-16">
    <section className="grid gap-8 border-b border-[#e5e3dc] pb-10 md:grid-cols-[1fr_auto] md:items-end md:pb-14"><div><p className="eyebrow">Notes from the atelier</p><h1 className="editorial-serif mt-3 text-5xl md:text-7xl">The journal</h1><p className="mt-4 max-w-lg text-sm leading-6 text-[#77786e]">A closer look at the scents, rituals, and small details that make a fragrance your own.</p></div><p className="text-[10px] uppercase tracking-[.16em] text-[#929187]">A visual study · Vol. 01</p></section>
    <div className="my-7 flex gap-2 overflow-x-auto pb-2">{tabs.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`whitespace-nowrap border px-4 py-2 text-[9px] uppercase tracking-[.14em] transition ${activeTab === tab ? "border-[#24251f] bg-[#24251f] text-white" : "border-[#dedcd4] text-[#77786e] hover:border-[#777b5a] hover:text-[#535741]"}`}>{tab}</button>)}</div>
    <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((img) => <TiltGlassCard key={img.id} image={img} onClick={() => setSelected(img)} />)}</div>
    {selected && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#24251f]/75 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}><div className="relative grid max-h-[90vh] max-w-5xl overflow-hidden bg-[#f7f6f2] md:grid-cols-[1.1fr_.9fr]" onClick={(e) => e.stopPropagation()}><img src={selected.src} alt={selected.title} className="max-h-[65vh] w-full object-cover md:max-h-[80vh]" /><div className="flex flex-col justify-end p-6 md:p-10"><p className="eyebrow">{selected.series}</p><h2 className="editorial-serif mt-3 text-4xl">{selected.title}</h2><p className="mt-3 text-sm text-[#77786e]">{selected.note}</p><button onClick={() => setSelected(null)} className="mt-8 self-start border-b border-[#777b5a] pb-1 text-[10px] uppercase tracking-[.16em]">Close story ×</button></div></div></div>}
  </div>;
}
