"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FaqTabsSection, FaqTab, FaqItem } from "./FaqSection";
import {
  CmsParagraphs,
  CmsUnavailableState,
  filterNonEmptyCards,
  hasCmsData,
} from "./cms-helpers";

interface FaqPageProps {
  initialData?: any;
}

export function FaqPageComponent({ initialData }: FaqPageProps) {
  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="FAQs" />;
  }

  const pageData = initialData;
  const data = initialData.data;

  const mapFaqItems = (items: any[]): FaqItem[] => {
    return filterNonEmptyCards(items).map((item: any) => ({
      q: item.title || item.q || item.question || "",
      a: item.description || item.a || item.answer || "",
    }));
  };

  const tabDefinitions = [
    { id: "audience", section: data?.audience_faqs, fallbackLabel: "Audience FAQs" },
    { id: "inspectors", section: data?.city_inspectors_faqs, fallbackLabel: "City Inspectors FAQs" },
    { id: "realtors", section: data?.realtors_faqs, fallbackLabel: "Realtors FAQs" },
    { id: "homeowners", section: data?.homeowners_faqs, fallbackLabel: "Homeowners FAQs" },
    { id: "manufacturers", section: data?.manufacturers_faqs, fallbackLabel: "Manufacturers FAQs" },
    { id: "insurance", section: data?.insurance_companies_faqs, fallbackLabel: "Insurance Companies FAQs" },
  ].filter((t) => Boolean(t.section));

  const tabs: FaqTab[] = tabDefinitions.map((t) => ({
    id: t.id,
    label: t.section?.title || t.fallbackLabel,
  }));

  const faqContent: Record<string, FaqItem[]> = {};
  for (const t of tabDefinitions) {
    faqContent[t.id] = mapFaqItems(t.section?.items);
  }

  return (
    <main className="faq-page">
      {/* PAGE BANNER */}
      {data?.hero && (
        <section className="page-banner">
          <div className="container">
            <div className="page-banner-grid">
              <div className="page-banner-content">
                <div className="breadcrumb">
                  <Link href="/">HOME</Link>
                  <span className="sep">›</span>
                  {pageData?.parent && (
                    <>
                      <Link href={`/${pageData.parent.replace(/_/g, "-")}`}>
                        {pageData.parent.replace(/_/g, " ").toUpperCase()}
                      </Link>
                      <span className="sep">›</span>
                    </>
                  )}
                  <span className="current">
                    {(pageData?.page || data.hero.title || "FAQ")
                      .replace(/_/g, " ")
                      .toUpperCase()}
                  </span>
                </div>
                {data.hero.title && <h1>{data.hero.title}</h1>}
                <CmsParagraphs text={data.hero.description} />
              </div>
              <div className="page-banner-image">
                <Image
                  src="/images/faq-banner.png"
                  alt="FAQ Banner"
                  width={500}
                  height={300}
                  style={{ width: "100%", height: "auto" }}
                  priority
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TABS & ACCORDION */}
      {tabs.length > 0 && (
        <section className="faq-section">
          <div className="container">
            <FaqTabsSection tabs={tabs} faqContent={faqContent} />
          </div>
        </section>
      )}
    </main>
  );
}
