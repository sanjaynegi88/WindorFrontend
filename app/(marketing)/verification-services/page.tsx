import { VerificationPageComponent } from "@/components/marketing/VerificationPage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "Verification Services - Windor Verifications",
  description:
    "Independent verification services that deliver objective proof of completed building work. Windor offers verified home property reporting.",
};

export default async function VerificationServicesPage() {
  const pageData = await fetchMarketingCms("verification", "services");
  return <VerificationPageComponent initialData={pageData} />;
}
