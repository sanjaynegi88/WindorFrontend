import { ManufacturersPageComponent } from "@/components/marketing/ManufacturersPage";
import {
  fetchMarketingCms,
  fetchPublicMembershipPlans,
  transformPlanCards,
} from "@/lib/marketing-api";

export const metadata = {
  title: "We Help Manufacturers - Windor Verifications",
  description:
    "Product traceability and installation verification for building materials. Windor offers verified home property reporting.",
};

export default async function ManufacturersPage() {
  const [pageData, plansData] = await Promise.all([
    fetchMarketingCms("we_help_manufacturer"),
    fetchPublicMembershipPlans(),
  ]);

  const manufacturerPlans = plansData?.data?.manufacturer || [];
  const transformedPlans = transformPlanCards(manufacturerPlans);

  return (
    <ManufacturersPageComponent
      initialData={pageData}
      plans={transformedPlans}
    />
  );
}
