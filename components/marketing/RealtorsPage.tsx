"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { RolePlansSection, PlanCardItem } from "./RolePlansSection";
import {
  CmsParagraphs,
  CmsUnavailableState,
  filterNonEmptyPoints,
  hasCmsData,
} from "./cms-helpers";

interface RealtorsPageProps {
  initialData?: any;
  plans?: PlanCardItem[];
}

export function RealtorsPageComponent({
  initialData,
  plans,
}: RealtorsPageProps) {
  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="Realtors" />;
  }

  const data = initialData.data;

  const benefitsList = filterNonEmptyPoints(
    data?.buyers_and_sellers?.benefits_questions?.points,
  );
  const activePlans = plans || [];

  return (
    <main className="realtors-page">
      {/* PAGE BANNER */}
      {data?.hero && (
        <section className="page-banner" style={{ background: "#f8fbff" }}>
          <div className="container">
            <div className="page-banner-grid">
              <div className="page-banner-content">
                <div className="breadcrumb">
                  <Link href="/">HOME</Link>
                  <span className="sep">›</span>
                  <span className="current">REALTORS</span>
                </div>
                {data.hero.title && <h1>{data.hero.title}</h1>}
                <CmsParagraphs text={data.hero.description} />
              </div>
              <div className="page-banner-image realtors-banner-image">
                <Image
                  src="/images/Realtors-Banner.png"
                  alt="Realtors"
                  width={1063}
                  height={484}
                  priority
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* BUYERS & SELLERS BENEFITS */}
      {data?.buyers_and_sellers && (
        <section className="realtors-benefits-section">
          <div className="container">
            <div className="realtors-row">
              <div className="realtors-image">
                <Image
                  src="/images/Buyer&Sellers.png"
                  alt="Buyers and Sellers Benefits"
                  width={771}
                  height={679}
                  style={{ width: "100%", height: "auto" }}
                />
              </div>
              <div className="realtors-text">
                {data.buyers_and_sellers.title && (
                  <h2>{data.buyers_and_sellers.title}</h2>
                )}
                <CmsParagraphs text={data.buyers_and_sellers.description} />

                {benefitsList.length > 0 && (
                  <ul className="house-numbered-list">
                    {benefitsList.map((item, index) => (
                      <li key={index}>
                        <span className="house-num">
                          <span>{index + 1}</span>
                        </span>
                        <p>{item}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* PROPERTY OWNER / RISK SECTION */}
      {data?.risk_and_benefits && (
        <section className="realtors-risk-section">
          <span className="realtors-arc realtors-arc-right"></span>
          <div className="container">
            <div className="realtors-row">
              <div className="realtors-text">
                {data.risk_and_benefits.title && (
                  <h2>{data.risk_and_benefits.title}</h2>
                )}
                <CmsParagraphs text={data.risk_and_benefits.description} />

                <div className="learn-more-banner">
                  <span className="learn-more-tag">
                    LEARN
                    <br />
                    MORE
                  </span>
                  <span className="learn-more-text">
                    Don&apos;t place your customer in a position of future
                    hardships. Verify before and save Time &amp; Money.
                  </span>
                </div>

                <Link href="/register" className="btn primary setup-btn">
                  Purchase Report
                </Link>
              </div>

              <div className="realtors-image">
                <Image
                  src="/images/Property-Owner.png"
                  alt="Property Owner"
                  width={600}
                  height={500}
                  style={{ width: "100%", height: "auto" }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* REALTOR PLANS */}
      {activePlans.length > 0 && (
        <div
          className="pricing-section"
          style={{ padding: "60px 0", background: "#f8fbff" }}
        >
          <div className="container">
            <RolePlansSection
              roleId="realtor"
              heading="Realtor Plans"
              cards={activePlans}
            />
          </div>
        </div>
      )}
    </main>
  );
}
