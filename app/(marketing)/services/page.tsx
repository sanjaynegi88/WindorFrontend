import { ServicesPageComponent } from "@/components/marketing/ServicesPage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "Services - Windor Verifications",
  description:
    "Services built to strengthen project confidence and compliance. Windor offers verified home property reporting.",
};

export default async function ServicesPage() {
  const pageData = await fetchMarketingCms("services");
  return <ServicesPageComponent initialData={pageData} />;
}
