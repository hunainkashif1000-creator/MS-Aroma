import Shop from "@/components/Shop";
import { getSiteSettings } from "@/lib/site-settings";

export async function generateMetadata() {
  return { title: "The collection" };
}

export default async function ShopPage() {
  const { siteName } = await getSiteSettings();
  return <Shop initialSiteName={siteName} />;
}
