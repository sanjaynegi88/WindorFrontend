import { DocumentationPageComponent } from "@/components/marketing/DocumentationPage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "Documentation Services - Windor Verifications",
  description:
    "Document everything that matters with clear, structured reporting. Windor offers verified home property reporting.",
};

export default async function DocumentationPage() {
  const pageData = await fetchMarketingCms("documentation", "services");
  return <DocumentationPageComponent initialData={pageData} />;
}
