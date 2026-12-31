"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStorefront } from "@/components/Storefront";

const primaryLinks = [{ label: "Home", href: "/" }, { label: "All scents", href: "/shop" }, { label: "Journal", href: "/gallery" }];

export default function SiteHeader({ siteName, settings = {} }) {
  const pathname = usePathname(); const router = useRouter();
  const { count, cartLoaded, openCart } = useStorefront();
  const [bagName, setBagName] = useState(settings.bagName || "bag");
  const [menuOpen, setMenuOpen] = useState(false); const [searchOpen, setSearchOpen] = useState(false); const [query, setQuery] = useState("");
  const [bagAdded, setBagAdded] = useState(false); const previousCart = useRef({ count, cartLoaded }); const bagTimer = useRef(null);
  useEffect(() => {
    const previous = previousCart.current;
    previousCart.current = { count, cartLoaded };
    if (!cartLoaded || !previous.cartLoaded || count <= previous.count) return;
    setBagAdded(true);
    clearTimeout(bagTimer.current);
    bagTimer.current = setTimeout(() => setBagAdded(false), 2600);
  }, [count, cartLoaded]);
  useEffect(() => () => clearTimeout(bagTimer.current), []);
  useEffect(() => {
    const updateBagName = (event) => { if (typeof event.detail?.bagName === "string") setBagName(event.detail.bagName || "bag"); };
    window.addEventListener("site-settings-updated", updateBagName);
    return () => window.removeEventListener("site-settings-updated", updateBagName);
  }, []);
  const home = pathname === "/";
  const links = [...primaryLinks.slice(0, 2), ...(settings.shopCategories || []).filter((item) => item.enabled !== false).map((item) => ({ label: item.label, href: `/shop?category=${encodeURIComponent(item.slug)}` })), primaryLinks[2]];
  function search(event) { event.preventDefault(); router.push(`/shop?q=${encodeURIComponent(query)}`); setSearchOpen(false); setMenuOpen(false); }
  return <header className={home ? "absolute inset-x-0 top-0 z-50 text-white" : "sticky top-0 z-50 border-b border-white/65 bg-[var(--paper)]/75 text-[var(--ink)] shadow-[0_8px_30px_rgba(45,43,33,.04)] backdrop-blur-xl"}>
    {settings.showAnnouncement !== false && <div className={home ? "border-b border-white/10 bg-black/25 px-4 py-2 text-center text-[9px] uppercase tracking-[.18em] text-white/80 backdrop-blur-sm" : "border-b border-[#e5e3dc]/80 bg-white/25 px-4 py-2 text-center text-[9px] uppercase tracking-[.18em] text-[#77786e]"}>{settings.announcement || "Complimentary delivery on orders over PKR 5,000 · A little luxury, delivered"}</div>}
    <nav className={`mx-auto flex min-h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 md:px-8 ${home ? "border-b border-white/15 bg-black/10 backdrop-blur-md" : ""}`} aria-label="Main navigation">
      <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={`${siteName} home`}>
        <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-white/60 bg-[#101010] shadow-lg"><img src={settings.logoImage || "/images/ms-aroma-crest.png"} alt="" className="h-full w-full object-contain" /></span>
        <span className="editorial-serif text-[1.45rem] leading-none md:text-[1.65rem]">{siteName}</span>
      </Link>
      <div className="hidden items-center gap-4 xl:flex 2xl:gap-6">{links.map((link) => <Link key={link.label} href={link.href} className={`relative py-2 text-[9px] uppercase tracking-[.15em] transition after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform hover:after:scale-x-100 ${((link.href === "/" && home) || (link.href === "/shop" && pathname === "/shop") || (link.href === "/gallery" && pathname === "/gallery")) ? "opacity-100" : "opacity-75 hover:opacity-100"}`}>{link.label}</Link>)}</div>
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <button onClick={() => setSearchOpen((value) => !value)} aria-label="Search fragrances" aria-expanded={searchOpen} className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-white/15"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-[19px] w-[19px]"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.2 4.2"/></svg></button>
        <button onClick={openCart} aria-label={bagAdded ? `Added to ${bagName}, ${count} items` : `Open shopping ${bagName}, ${count} items`} className={`bag-button flex h-10 items-center gap-2 rounded-full border border-current/25 px-3 text-[9px] uppercase tracking-[.12em] transition hover:bg-white/15 ${bagAdded ? "bag-button-added" : ""}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="h-[18px] w-[18px]"><path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg><span className="hidden sm:inline">{bagName}</span>{bagAdded && <span className="bag-added-label">Added</span>}<span className={`bag-count grid h-5 min-w-5 place-items-center rounded-full bg-current/10 px-1 text-[9px] ${bagAdded ? "bag-count-added" : ""}`}>{count}</span></button>
        <button onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"} className="grid h-10 w-10 place-items-center rounded-full border border-current/20 xl:hidden"><span className="text-lg leading-none">{menuOpen ? "×" : "☰"}</span></button>
      </div>
    </nav>
    {searchOpen && <form onSubmit={search} className="absolute inset-x-0 top-full z-20 border-t border-white/30 bg-[#f8f7f2]/90 p-4 text-[#24251f] shadow-xl backdrop-blur-2xl"><div className="mx-auto flex max-w-3xl gap-3"><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the fragrance wardrobe" aria-label="Search products" className="admin-input !rounded-none"/><button className="editorial-button">Search</button></div></form>}
    {menuOpen && <div className="absolute inset-x-0 top-full z-20 border-t border-white/20 bg-[#f8f7f2]/95 px-5 py-4 text-[#24251f] shadow-xl backdrop-blur-2xl xl:hidden"><div className="mx-auto grid max-w-2xl grid-cols-2 gap-1">{[...links, { label: "Top selling", href: "/shop?sort=popular" }].map((link) => <Link key={link.label} onClick={() => setMenuOpen(false)} href={link.href} className="border-b border-[#e5e3dc] px-2 py-3 text-[10px] uppercase tracking-[.14em]">{link.label}<span className="float-right text-[#777b5a]">&#8599;</span></Link>)}</div></div>}
  </header>;
}
