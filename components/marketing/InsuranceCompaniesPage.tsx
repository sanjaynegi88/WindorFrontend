"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { RolePlansSection, PlanCardItem } from "./RolePlansSection";
import { FaqAccordion } from "./FaqSection";
import {
  CmsParagraphs,
  CmsUnavailableState,
  filterNonEmptyCards,
  filterNonEmptyPoints,
  hasCmsData,
  parseProblemSolutionItems,
  splitCmsParagraphs,
} from "./cms-helpers";

interface InsuranceCompaniesPageProps {
  initialData?: any;
  plans?: PlanCardItem[];
}

const CAPABILITY_ICONS = [
  "/images/verification.png",
  "/images/document.png",
  "/images/permit.png",
  "/images/report.png",
];

export function InsuranceCompaniesPageComponent({
  initialData,
  plans,
}: InsuranceCompaniesPageProps) {
  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="Insurance Companies" />;
  }

  const data = initialData.data;

  const benefitsList = filterNonEmptyPoints(
    data?.how_windor_helps?.benefits_list?.points,
  );
  const capabilityPoints = filterNonEmptyPoints(
    data?.built_for_insurers?.capabilities_list?.points,
  );
  const capabilityBoxes = capabilityPoints.map((text: string, i: number) => ({
    text,
    icon: CAPABILITY_ICONS[i % CAPABILITY_ICONS.length],
  }));

  const activePlans = plans || [];
  const problemSolutions = parseProblemSolutionItems(
    data?.problem_solution?.items,
  );

  const faqItems = filterNonEmptyCards(data?.faq?.items).map((item: any) => ({
    question: item.title || "",
    answer: item.description || "",
  }));

  const howHelpsParas = splitCmsParagraphs(data?.how_windor_helps?.description);

  return (
    <div className="contractor-page">
      {/* HERO SECTION */}
      {data?.hero && (
        <section className="hero">
          <div className="container">
            {data.hero.title && <h1>{data.hero.title}</h1>}
            <CmsParagraphs text={data.hero.description} className="subheader" />
          </div>
        </section>
      )}

      {/* ABOUT / HOW WINDOR HELPS */}
      {data?.how_windor_helps && (
        <section className="about bg-[#f8fbff]">
          <div className="container about-grid">
            <div className="about-images">
              <Image
                className="small-img"
                src="/images/insurance-company.png"
                alt="Insurance inspection"
                width={700}
                height={690}
                style={{ width: "100%", height: "auto" }}
              />
            </div>

            <div className="windor-help">
              {data.how_windor_helps.title && (
                <h2>{data.how_windor_helps.title}</h2>
              )}
              {howHelpsParas[0] && <p>{howHelpsParas[0]}</p>}
              {benefitsList.length > 0 && (
                <div className="content">
                  <ul>
                    {benefitsList.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {howHelpsParas.slice(1).map((p: string, i: number) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURES / ICON SECTION */}
      {data?.built_for_insurers && (
        <section className="features">
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "40px" }}>
              {data.built_for_insurers.title && (
                <h2>{data.built_for_insurers.title}</h2>
              )}
              <CmsParagraphs text={data.built_for_insurers.description} />
            </div>

            {capabilityBoxes.length > 0 && (
              <div className="feature-grid">
                {capabilityBoxes.map((box, idx) => (
                  <div className="feature-box" key={idx}>
                    <div className="icon">
                      <Image
                        src={box.icon}
                        alt="Feature"
                        width={121}
                        height={113}
                      />
                    </div>
                    <p>{box.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* PROBLEM/SOLUTION SECTION */}
      {data?.problem_solution && problemSolutions.length > 0 && (
        <section className="problem-solution-section">
          <div className="container ps-grid">
            <div className="ps-left">
              <h2>
                {data.problem_solution.title || "Your Problem, Our Solution"}
              </h2>
              <hr className="ps-divider" />
              <CmsParagraphs text={data.problem_solution.description} />
            </div>
            <div className="ps-right">
              <div className="ps-timeline">
                {problemSolutions.map((item) => (
                  <div className="ps-item" key={item.num}>
                    <div className="ps-number">{item.num}</div>
                    <div className="ps-content">
                      <h4>{item.question}</h4>
                      {item.problem && (
                        <p>
                          <span className="highlight">The Problem:</span>{" "}
                          {item.problem}
                        </p>
                      )}
                      {item.solution && (
                        <p>
                          <span className="highlight">Our Solution:</span>{" "}
                          {item.solution}
                        </p>
                      )}
                      {item.rawDescription && (
                        <CmsParagraphs text={item.rawDescription} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* INSURANCE COMPANY PLANS */}
      {activePlans.length > 0 && (
        <div
          className="pricing-section bg-[#f8fbff]"
          style={{ padding: "60px 0" }}
        >
          <div className="container">
            <RolePlansSection
              roleId="insurance"
              heading="Insurance Company Plans"
              cards={activePlans}
            />
          </div>
        </div>
      )}

      {/* FAQ SECTION */}
      {faqItems.length > 0 && (
        <section className="faq" style={{ padding: "40px 0" }}>
          <div className="container">
            <FaqAccordion
              title={data?.faq?.title || "Frequently Asked Questions"}
              items={faqItems}
            />
          </div>
        </section>
      )}

      {/* CTA SECTION */}
      {data?.cta && (
        <section className="cta">
          <div className="container">
            {data.cta.title && <h2>{data.cta.title}</h2>}
            <CmsParagraphs text={data.cta.description} />
            <div className="cta-buttons">
              <Link href="/register" className="btn primary">
                Schedule a Demo
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
