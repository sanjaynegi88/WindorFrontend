import { ResourcesPageComponent } from "@/components/marketing/ResourcesPage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "Resources - Windor Verifications",
  description:
    "Expert insights, helpful tutorials, and FAQs. Windor offers verified home property reporting.",
};

export default async function ResourcesPage() {
  const pageData = await fetchMarketingCms("resources");
  return <ResourcesPageComponent initialData={pageData} />;
}
