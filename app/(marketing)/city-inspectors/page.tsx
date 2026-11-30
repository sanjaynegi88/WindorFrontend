import { CityInspectorsPageComponent } from "@/components/marketing/CityInspectorsPage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "We Serve City Inspectors - Windor Verifications",
  description:
    "Speed up review times and improve inspection accuracy with verified documentation. Windor offers verified home property reporting.",
};

export default async function CityInspectorsPage() {
  const pageData = await fetchMarketingCms("we_serve_city_inspectors");
  return <CityInspectorsPageComponent initialData={pageData} />;
}
