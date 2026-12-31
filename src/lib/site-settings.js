import { getDb } from "@/lib/db";

export const defaultSiteSettings = {
  siteName: "M.S. Aroma",
  heroTitle: "A Fragrance for Every Signature.",
  heroText: "Discover the M.S. Aroma collection: distinctive scents, crafted for every day and every occasion.",
  bannerImage: "/videos/perfume-launch.mp4",
  currency: "PKR",
  bagName: "bag",
  theme: { paper: "#f7f6f2", surface: "#fffefa", ink: "#24251f", muted: "#77786e", line: "#e5e3dc", accent: "#777b5a", accentDark: "#535741", gradient: "radial-gradient(ellipse at 8% 0%, rgba(255,255,255,.9), transparent 34rem), radial-gradient(ellipse at 94% 35%, rgba(231,231,218,.46), transparent 30rem)" },
  announcement: "Complimentary delivery on orders over PKR 5,000 · A little luxury, delivered",
  footerText: "A personal collection of scents, chosen to become part of your everyday rituals.",
  contactPhone: "03122029385", contactEmail: "saqibtasneem395@gmail.com", contactAddress: "Clifton block 8",
  showAnnouncement: true, showFooter: true, productColumns: 4, cardStyle: "glass", motion: true,
  shopCategories: [
    { id: "men", label: "For him", slug: "men", match: "men, man, male, masculine", enabled: true },
    { id: "women", label: "For her", slug: "women", match: "women, woman, female, feminine", enabled: true },
    { id: "unisex", label: "Unisex", slug: "unisex", match: "unisex", enabled: true },
  ],
};

export function getBagName(settings = {}) {
  if (typeof settings.bagName === "string" && settings.bagName.trim()) return settings.bagName.trim();
  const legacyLabel = String(settings.addToBagLabel || "").trim();
  const match = legacyLabel.match(/\bto\s+(.+)$/i);
  return match?.[1]?.trim().toLowerCase() || defaultSiteSettings.bagName;
}

export async function getSiteSettings() {
  try {
    const saved = await (await getDb()).collection("settings").findOne({ _id: "site" });
    return { ...defaultSiteSettings, ...(saved || {}), bagName: getBagName(saved || {}), theme: { ...defaultSiteSettings.theme, ...(saved?.theme || {}) } };
  } catch {
    return defaultSiteSettings;
  }
}
