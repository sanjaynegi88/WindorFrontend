import { ContactPageComponent } from "@/components/marketing/ContactPage";
import { fetchMarketingCms } from "@/lib/marketing-api";

export const metadata = {
  title: "Contact Us - Windor Verifications",
  description:
    "Get in touch with the Windor team for inquiries, support, and property verification services.",
};

export default async function ContactPage() {
  const pageData = await fetchMarketingCms("contact");
  return <ContactPageComponent initialData={pageData} />;
}
