import AdminDashboard from "@/components/AdminDashboard";
import { getSiteSettings } from "@/lib/site-settings";

export async function generateMetadata() {
  return { title: "Store management" };
}

export default async function AdminPage() {
  const { siteName } = await getSiteSettings();
  return <AdminDashboard initialSiteName={siteName} />;
}
