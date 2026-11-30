import { PlansPageComponent } from "@/components/marketing/PlansPage";
import { fetchPublicMembershipPlans } from "@/lib/marketing-api";

export const metadata = {
  title: "Plans & Pricing - Windor Verifications",
  description:
    "Choose your plan. Simple, transparent pricing for contractors, homeowners, inspectors, realtors, and manufacturers.",
};

export const revalidate = 60;

export default async function PricingPage() {
  const plansResponse = await fetchPublicMembershipPlans();
  const data = plansResponse?.data || {};

  return <PlansPageComponent initialData={data} />;
}
