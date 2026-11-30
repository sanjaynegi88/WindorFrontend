import { ContractorPageComponent } from "@/components/marketing/ContractorPage";
import {
  fetchMarketingCms,
  fetchPublicMembershipPlans,
  transformPlanCards,
} from "@/lib/marketing-api";

export const metadata = {
  title: "We Serve Contractors - Windor Verifications",
  description:
    "Contractor projects move faster when documentation is easy and centralized. Windor offers verified home property reporting.",
};

export default async function ContractorPage() {
  const [pageData, plansData] = await Promise.all([
    fetchMarketingCms("we_serve_contractors"),
    fetchPublicMembershipPlans(),
  ]);

  const contractorPlans = plansData?.data?.contractor || [];
  const transformedPlans = transformPlanCards(contractorPlans);

  return (
    <ContractorPageComponent
      initialData={pageData}
      plans={transformedPlans}
    />
  );
}
