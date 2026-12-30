import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getSiteSettings } from "@/lib/site-settings";
import { getDb, serialize } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await getSiteSettings();
  let featured = [];
  try { featured = serialize(await (await getDb()).collection("products").find({ active: { $ne: false }, stock: { $gt: 0 } }).sort({ createdAt: -1 }).limit(4).toArray()); } catch {}
  const bannerMedia = settings.bannerImage || "/videos/perfume-launch.mp4";
  const isVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(bannerMedia);
  return <div>
    <section className="relative min-h-[720px] h-[100svh] max-h-[980px] overflow-hidden bg-[#191a16] text-white">
      {isVideo ? <video src={bannerMedia} poster="/images/perfume-advertisement-banner.gif" aria-label={`${settings.siteName} fragrance campaign`} className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" /> : <img src={bannerMedia} alt={`${settings.siteName} fragrance collection`} className="absolute inset-0 h-full w-full object-cover"/>}
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,11,9,.76),rgba(10,11,9,.26)_64%,rgba(10,11,9,.14)),linear-gradient(0deg,rgba(10,11,9,.58),transparent_62%)]"/>
      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-5 pb-10 pt-40 sm:px-8 md:pb-14">
        <div className="glass-panel-dark glass-shine mb-7 max-w-[720px] p-5 sm:p-8 md:p-10"><p className="text-[9px] uppercase tracking-[.24em] text-white/75">{settings.heroEyebrow || "A study in scent · Est. 2024"}</p><h1 className="editorial-serif mt-5 max-w-2xl text-5xl leading-[.98] sm:text-6xl lg:text-[5.25rem]">{settings.heroTitle}</h1><div className="mt-5 flex max-w-2xl flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><p className="max-w-md text-sm leading-7 text-white/75">{settings.heroText}</p><Link href={settings.heroButtonLink || "/shop"} className="inline-flex min-h-12 w-fit shrink-0 items-center gap-3 border border-white/70 bg-white/10 px-5 text-[9px] uppercase tracking-[.16em] text-white backdrop-blur-md transition hover:bg-white hover:text-[#24251f]">{settings.heroButtonText || "Discover the collection"} <span aria-hidden="true">&#8599;</span></Link></div></div>
        <div className="flex items-center justify-between border-t border-white/25 pt-4 text-[8px] uppercase tracking-[.17em] text-white/65"><span>New fragrance Â· Roqan</span><Link href="/shop?sort=popular" className="hover:text-white">Explore the most loved â†—</Link><span className="hidden sm:inline">Smoky Â· Warm Â· Lasting</span></div>
      </div>
    </section>

    <section className="home-featured-section relative border-y border-white/65 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,.9),transparent_45%),linear-gradient(160deg,#f5f4ed,#eae9e0)]">
      <div className="mx-auto max-w-[1440px] px-4 py-14 md:px-8 md:py-20"><div className="mb-8 flex items-end justify-between gap-5 md:mb-11"><div><p className="eyebrow">A considered collection</p><h2 className="editorial-serif mt-3 text-4xl md:text-5xl">Find your note.</h2></div><Link href="/shop" className="hidden border-b border-[#777b5a] pb-1 text-[9px] uppercase tracking-[.16em] text-[#535741] sm:block">View all scents â†—</Link></div>
        {featured.length ? <div className="catalogue-grid gap-5" style={{ "--catalogue-columns": Math.max(2, Math.min(5, Number(settings.productColumns) || 4)) }}>{featured.map((product, index) => <ProductCard key={product._id} product={product} index={index}/>)}</div> : <div className="glass-panel p-8 text-center"><p className="editorial-serif text-2xl">A new edit is on its way.</p><p className="mt-2 text-sm text-[#77786e]">Visit the store for the latest fragrances.</p><Link href="/shop" className="editorial-button editorial-button-outline mt-5">Explore the store</Link></div>}</div>
    </section>

    <section className="mx-auto max-w-[1440px] px-4 py-14 md:px-8 md:py-20"><div className="glass-panel glass-shine grid overflow-hidden md:grid-cols-[1.05fr_.95fr]"><div className="relative min-h-72"><img src="/images/roqan-lifestyle.jpeg" alt="Roqan fragrance in a quiet, warm setting" className="absolute inset-0 h-full w-full object-cover"/><div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#eeeDE5]/20"/></div><div className="flex flex-col justify-center bg-[radial-gradient(ellipse_at_100%_0%,rgba(255,255,255,.75),transparent_45%),rgba(239,238,230,.72)] px-6 py-10 sm:px-10 md:px-14"><p className="eyebrow">Scent, made personal</p><h2 className="editorial-serif mt-4 text-4xl leading-tight md:text-5xl">The best things stay with you.</h2><p className="mt-4 max-w-md text-sm leading-7 text-[#77786e]">A fragrance is more than a finishing touch. It is a quiet signature, a memory in the making, and a small ritual that belongs entirely to you.</p><Link href="/gallery" className="mt-7 self-start border-b border-[#777b5a] pb-2 text-[9px] uppercase tracking-[.15em] text-[#535741]">A little about our world <span className="ml-3">â†—</span></Link></div></div></section>
    <section className="mx-4 mb-16 border-y border-[#dcdad2] py-7 md:mx-8"><div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-12 gap-y-5 text-center sm:justify-between"><div><p className="eyebrow">01 Â· Considered notes</p><p className="editorial-serif mt-1 text-xl">Made to be remembered</p></div><div><p className="eyebrow">02 Â· Thoughtful delivery</p><p className="editorial-serif mt-1 text-xl">A little luxury, delivered</p></div><div><p className="eyebrow">03 Â· Personal service</p><p className="editorial-serif mt-1 text-xl">Here for every question</p></div></div></section>
  </div>;
}
