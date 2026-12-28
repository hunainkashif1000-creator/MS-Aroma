import { getDb } from "@/lib/db";

export const defaultSiteSettings = {
  siteName: "M.S. Aroma",
  heroTitle: "A Fragrance for Every Signature.",
  heroText: "Discover the M.S. Aroma collection: distinctive scents, crafted for every day and every occasion.",
  bannerImage: "/videos/perfume-launch.mp4",
  currency: "PKR",
};

export async function getSiteSettings() {
  try {
    const saved = await (await getDb()).collection("settings").findOne({ _id: "site" });
    return { ...defaultSiteSettings, ...(saved || {}) };
  } catch {
    return defaultSiteSettings;
  }
}
