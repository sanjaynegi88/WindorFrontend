import { DistributorsPageComponent } from "@/components/marketing/DistributorsPage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "We Help Distributors - Windor Verifications",
  description:
    "Helping manufacturers and distributors stay connected to customers and installed products. Windor offers verified home property reporting.",
};

export default async function DistributorsPage() {
  const pageData = await fetchMarketingCms("we_help_distributer");
  return <DistributorsPageComponent initialData={pageData} />;
}
