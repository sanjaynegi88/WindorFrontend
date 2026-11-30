import { FaqPageComponent } from "@/components/marketing/FaqPage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "FAQs - Windor Verifications",
  description:
    "Frequently asked questions about Windor's verified property reporting services.",
};

export default async function FaqPage() {
  const pageData = await fetchMarketingCms("resources_faqs");
  return <FaqPageComponent initialData={pageData} />;
}
