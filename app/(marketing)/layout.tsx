import "@/styles/marketing.css";
import { MarketingHeader } from "@/components/marketing/Header";
import { MarketingFooter } from "@/components/marketing/Footer";
import { GlobalHtmlListener } from "@/components/marketing/GlobalHtmlListener";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="marketing-shell min-h-screen flex flex-col justify-between bg-white text-slate-800 overflow-x-hidden w-full">
      <noscript>
        <style>{`.marketing-shell { opacity: 1 !important; }`}</style>
      </noscript>
      <MarketingHeader />
      <div className="flex-1 w-full">{children}</div>
      <MarketingFooter />
      <GlobalHtmlListener />
    </div>
  );
}
