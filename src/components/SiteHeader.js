"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SiteHeader({ siteName }) {
  const home = usePathname() === "/";
  return <header className={home ? "absolute inset-x-0 top-0 z-50 text-white" : "glass-panel sticky top-0 z-50 border-b border-[#e5e3dc] bg-[#f7f6f2]/95 backdrop-blur"}>
    <div className={home ? "border-b border-white/10 bg-black/25 px-4 py-2 text-center text-[10px] uppercase tracking-[.17em] text-white/80 backdrop-blur-sm" : "border-b border-[#e5e3dc] bg-[#eeede7] px-4 py-2 text-center text-[10px] uppercase tracking-[.17em] text-[#77786e]"}>Complimentary delivery on orders over PKR 5,000</div>
    <nav className={`mx-auto flex min-h-[76px] max-w-[1320px] items-center justify-between gap-5 border-b px-5 md:px-10 ${home ? "border-white/15 bg-black/15 backdrop-blur-md" : "border-transparent"}`}>
      <Link href="/" className="flex items-center gap-3" aria-label={`${siteName} home`}>
        <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/80 bg-[#101010] shadow-[0_5px_16px_rgba(30,30,30,.18)] md:h-12 md:w-12"><img src="/images/ms-aroma-crest.png" alt="" className="h-full w-full object-contain" /></span>
        <span className={`editorial-serif text-[1.55rem] leading-none md:text-[1.7rem] ${home ? "text-white" : "text-[#24251f]"}`}>{siteName}</span>
      </Link>
      <div className={`flex items-center gap-5 text-[10px] uppercase tracking-[.16em] md:gap-9 md:text-[11px] ${home ? "text-white/85" : "text-[#68695f]"}`}>
        <Link href="/" className="transition hover:opacity-70">Home</Link>
        <Link href="/shop" className="transition hover:opacity-70">Shop</Link>
        <Link href="/gallery" className="hidden transition hover:opacity-70 sm:block">Journal</Link>
        <Link href="/admin" aria-label="Admin" className={`border-l pl-4 transition hover:opacity-70 md:pl-7 ${home ? "border-white/25" : "border-[#e5e3dc]"}`}>Account</Link>
      </div>
    </nav>
  </header>;
}
