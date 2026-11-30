import { HomePageComponent } from "@/components/marketing/HomePage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "Windor - Trusted Home Property Reporting",
  description:
    "When Trust Matters, Verification Matters. Windor offers verified home property reporting.",
};

export default async function RootMarketingPage() {
  const pageData = await fetchMarketingCms("home");
  return <HomePageComponent initialData={pageData} />;
}
