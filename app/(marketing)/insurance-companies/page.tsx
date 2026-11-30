import { InsuranceCompaniesPageComponent } from "@/components/marketing/InsuranceCompaniesPage";
import {
  fetchMarketingCms,
  fetchPublicMembershipPlans,
  transformPlanCards,
} from "@/lib/marketing-api";

export const metadata = {
  title: "We Serve Insurance Companies - Windor Verifications",
  description:
    "Protect claims accuracy with verified property documentation. Windor offers verified home property reporting.",
};

export default async function InsuranceCompaniesPage() {
  const [pageData, plansData] = await Promise.all([
    fetchMarketingCms("we_serve_insurance_companies"),
    fetchPublicMembershipPlans(),
  ]);

  const insurancePlans = plansData?.data?.insurance_company || [];
  const transformedPlans = transformPlanCards(insurancePlans);

  return (
    <InsuranceCompaniesPageComponent
      initialData={pageData}
      plans={transformedPlans}
    />
  );
}
