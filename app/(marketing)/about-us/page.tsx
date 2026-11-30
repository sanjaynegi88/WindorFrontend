import { AboutUsPageComponent } from "@/components/marketing/AboutUsPage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "About Us - Windor Verifications",
  description: "Learn more about Windor's mission, story, and verified property reporting services.",
};

export default async function AboutUsPage() {
  const pageData = await fetchMarketingCms("about-us");
  return <AboutUsPageComponent initialData={pageData} />;
}
