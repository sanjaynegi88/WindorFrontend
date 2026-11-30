import { RealtorsPageComponent } from "@/components/marketing/RealtorsPage";
import {
  fetchMarketingCms,
  fetchPublicMembershipPlans,
  transformPlanCards,
} from "@/lib/marketing-api";

export const metadata = {
  title: "We Help Realtors - Windor Verifications",
  description:
    "Help your clients protect their long-term investments from the unknown. Windor offers verified home property reporting.",
};

export default async function RealtorsPage() {
  const [pageData, plansData] = await Promise.all([
    fetchMarketingCms("we_help_realtor"),
    fetchPublicMembershipPlans(),
  ]);

  const realtorPlans = plansData?.data?.realtor || [];
  const transformedPlans = transformPlanCards(realtorPlans);

  return (
    <RealtorsPageComponent initialData={pageData} plans={transformedPlans} />
  );
}
