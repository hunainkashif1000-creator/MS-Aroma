import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

const notes = [
  { name: "Roqan", note: "Warm · Woody · Intimate", image: "/images/roqan-product.jpeg", tag: "01 / THE SIGNATURE" },
  { name: "Marj", note: "Soft · Floral · Luminous", image: "/images/marj.jpeg", tag: "02 / THE ROMANTIC" },
  { name: "Janan Sport", note: "Fresh · Clean · Vital", image: "/images/janan-sport.jpeg", tag: "03 / THE EVERYDAY" },
];

export default async function HomePage() {
  const settings = await getSiteSettings();
  return (
    <div>
      <section className="relative h-[100svh] min-h-[620px] max-h-[980px] overflow-hidden bg-[#090a09] text-white">
        {settings.bannerImage?.toLowerCase().endsWith(".mp4") ? <video src={settings.bannerImage} poster="/images/perfume-advertisement-banner.gif" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" /> : <img src={settings.bannerImage} alt={`${settings.siteName} fragrance advertisement`} className="absolute inset-0 h-full w-full object-cover" />}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/20 to-black/75" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1320px] flex-col justify-end px-5 pb-12 pt-40 md:px-10 md:pb-16">
          <p className="text-[10px] uppercase tracking-[.24em] text-white/75">A study in scent · Est. 2024</p>
          <h1 className="editorial-serif mt-5 max-w-4xl text-5xl leading-[.98] sm:text-6xl lg:text-8xl">{settings.heroTitle}</h1>
          <div className="mt-6 flex max-w-2xl flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><p className="max-w-md text-sm leading-7 text-white/75">{settings.heroText}</p><Link href="/shop" className="inline-flex min-h-12 w-fit items-center gap-3 border border-white/70 bg-white/10 px-5 text-[10px] uppercase tracking-[.16em] text-white backdrop-blur-md transition hover:bg-white hover:text-[#24251f]">Discover the collection <span aria-hidden="true">↗</span></Link></div>
          <div className="mt-10 flex items-center justify-between border-t border-white/25 pt-4 text-[9px] uppercase tracking-[.18em] text-white/65"><span>New fragrance · Roqan</span><span>Scroll to explore ↓</span><span className="hidden sm:inline">Smoky · Warm · Lasting</span></div>
        </div>
      </section>

      <section className="border-y border-[#e5e3dc] bg-[#f0efe9]">
        <div className="mx-auto max-w-[1320px] px-5 py-14 md:px-10 md:py-20">
          <div className="mb-8 flex items-end justify-between gap-5 md:mb-12"><div><p className="eyebrow">The fragrance wardrobe</p><h2 className="editorial-serif mt-3 text-4xl md:text-5xl">Find your note.</h2></div><Link href="/shop" className="hidden border-b border-[#777b5a] pb-1 text-[10px] uppercase tracking-[.16em] text-[#535741] sm:block">View all scents ↗</Link></div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{notes.map((item, i) => <Link href="/shop" key={item.name} className="group block"><div className="relative aspect-[4/4.6] overflow-hidden bg-[#e5e1d7]"><img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.035]" /><span className="absolute left-4 top-4 bg-[#f7f6f2]/90 px-3 py-2 text-[9px] uppercase tracking-[.16em]">{item.tag}</span></div><div className="flex items-end justify-between border-b border-[#dcdad2] py-4"><div><h3 className="editorial-serif text-2xl">{item.name}</h3><p className="mt-1 text-[11px] text-[#77786e]">{item.note}</p></div><span className="text-sm text-[#777b5a]">↗</span></div></Link>)}</div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1320px] gap-8 px-5 py-16 md:grid-cols-[1fr_1fr] md:items-center md:gap-16 md:px-10 md:py-24">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#e8e5dc]"><img src="/images/roqan-lifestyle.jpeg" alt="A fragrance for the moments between" className="h-full w-full object-cover" /></div>
        <div className="max-w-lg py-4"><p className="eyebrow">Scent, made personal</p><h2 className="editorial-serif mt-5 text-4xl leading-tight md:text-5xl">The best things stay with you.</h2><p className="mt-5 text-sm leading-7 text-[#77786e]">A fragrance is more than a finishing touch. It is a quiet signature, a memory in the making, and a small ritual that belongs entirely to you.</p><Link href="/gallery" className="mt-8 inline-flex border-b border-[#777b5a] pb-2 text-[10px] uppercase tracking-[.16em] text-[#535741]">A little about our world <span className="ml-3">↗</span></Link></div>
      </section>
    </div>
  );
}
