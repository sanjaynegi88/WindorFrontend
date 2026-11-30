import { HomeOwnerPageComponent } from "@/components/marketing/HomeOwnerPage";
import {
  fetchMarketingCms,
  fetchPublicMembershipPlans,
  transformPlanCards,
} from "@/lib/marketing-api";

export const metadata = {
  title: "We Serve Home Owners - Windor Verifications",
  description:
    "Your home information, organized, verified, and always within reach. Windor offers verified home property reporting.",
};

export default async function HomeOwnerPage() {
  const [pageData, plansData] = await Promise.all([
    fetchMarketingCms("we_serve_home_owner"),
    fetchPublicMembershipPlans(),
  ]);

  const ownerPlans = plansData?.data?.property_owner || [];
  const transformedPlans = transformPlanCards(ownerPlans);

  return (
    <HomeOwnerPageComponent
      initialData={pageData}
      plans={transformedPlans}
    />
  );
}
