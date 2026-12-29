import Shop from "@/components/Shop";
import { getSiteSettings } from "@/lib/site-settings";

export async function generateMetadata() {
  return { title: "The collection" };
}

export default async function ShopPage({ searchParams }) {
  const { siteName } = await getSiteSettings();
  return <Shop initialSiteName={siteName} category={searchParams?.category || ""} query={searchParams?.q || ""} sort={searchParams?.sort || ""} />;
}
