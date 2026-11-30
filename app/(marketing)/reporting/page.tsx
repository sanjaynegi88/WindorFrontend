import { ReportingPageComponent } from "@/components/marketing/ReportingPage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "Reporting Services - Windor Verifications",
  description:
    "Comprehensive property reporting services that deliver structured, audit-ready summaries. Windor offers verified home property reporting.",
};

export default async function ReportingPage() {
  const pageData = await fetchMarketingCms("reporting", "services");
  return <ReportingPageComponent initialData={pageData} />;
}
