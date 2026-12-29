import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";
import SiteHeader from "@/components/SiteHeader";
import { StorefrontProvider } from "@/components/Storefront";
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
        <StorefrontProvider>
          <SiteHeader siteName={siteName} />
          <main>{children}</main>
          <footer className="mt-24 border-t border-[#e5e3dc] bg-[#f1f0ea]">
            <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 md:grid-cols-[1fr_auto] md:items-end md:px-10">
              <div className="flex items-start gap-4"><span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/80 bg-[#101010] shadow-[0_5px_16px_rgba(30,30,30,.14)]"><img src="/images/ms-aroma-crest.png" alt="" className="h-full w-full object-contain" /></span><div><p className="editorial-serif text-3xl">{siteName}</p><p className="mt-3 max-w-md text-sm leading-6 text-[#77786e]">A personal collection of scents, chosen to become part of your everyday rituals.</p></div></div>
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[auto_auto]"><div id="contact"><p className="eyebrow">Get in touch</p><address className="mt-3 space-y-2 text-xs not-italic leading-5 text-[#68695f]"><p><a href="tel:03122029385" className="transition hover:text-[#24251f]">03122029385</a></p><p><a href="mailto:saqibtasneem395@gmail.com" className="transition hover:text-[#24251f]">saqibtasneem395@gmail.com</a></p><p>Clifton block 8</p><p><a href="https://www.instagram.com/m.s.aroma_11" target="_blank" rel="noreferrer" className="transition hover:text-[#24251f]">Instagram ↗</a></p></address></div><nav aria-label="Footer navigation" className="flex flex-col items-start gap-3 text-[10px] uppercase tracking-[.15em] text-[#68695f]"><Link href="/shop">The collection</Link><Link href="/gallery">Our world</Link><Link href="/admin">Store management</Link></nav></div>
              <p className="text-[10px] uppercase tracking-[.12em] text-[#929187] md:col-span-2">Copyright {new Date().getFullYear()} {siteName}. Made with care.</p>
            </div>
          </footer>
        </StorefrontProvider>
      </body>
    </html>
  );
}
