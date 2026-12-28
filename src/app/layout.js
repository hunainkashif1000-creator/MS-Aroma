import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { siteName } = await getSiteSettings();
  return {
    title: { default: siteName, template: `%s | ${siteName}` },
    description: `${siteName} - a considered collection of fine fragrances.`,
    icons: { icon: "/images/ms-aroma-crest.png" },
  };
}

export default async function RootLayout({ children }) {
  const { siteName } = await getSiteSettings();
  return (
    <html lang="en">
      <body className="antialiased">
        <SiteHeader siteName={siteName} />
        <main>{children}</main>
        <footer className="mt-24 border-t border-[#e5e3dc] bg-[#f1f0ea]">
          <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 md:grid-cols-[1fr_auto] md:items-end md:px-10">
            <div className="flex items-start gap-4"><span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/80 bg-[#101010] shadow-[0_5px_16px_rgba(30,30,30,.14)]"><img src="/images/ms-aroma-crest.png" alt="" className="h-full w-full object-contain" /></span><div><p className="editorial-serif text-3xl">{siteName}</p><p className="mt-3 max-w-md text-sm leading-6 text-[#77786e]">A personal collection of scents, chosen to become part of your everyday rituals.</p></div></div>
            <div className="flex gap-6 text-[10px] uppercase tracking-[.15em] text-[#68695f]"><Link href="/shop">The collection</Link><Link href="/gallery">Our world</Link></div>
            <p className="text-[10px] uppercase tracking-[.12em] text-[#929187] md:col-span-2">Copyright {new Date().getFullYear()} {siteName}. Made with care.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
