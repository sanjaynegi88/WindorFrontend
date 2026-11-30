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

interface ContractorPageProps {
  initialData?: any;
  plans?: PlanCardItem[];
}

const CAPABILITY_ICONS = [
  "/images/verification.png",
  "/images/document.png",
  "/images/permit.png",
  "/images/report.png",
];

export function ContractorPageComponent({
  initialData,
  plans,
}: ContractorPageProps) {
  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="Contractors" />;
  }

  const data = initialData.data;

  const benefitsList = filterNonEmptyPoints(
    data?.how_windor_helps?.benefits_list?.points,
  );
  const capabilityPoints = filterNonEmptyPoints(
    data?.built_for_contractors?.capabilities_list?.points,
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

      {/* HOW WINDOR HELPS */}
      {data?.how_windor_helps && (
        <section className="about bg-[#f8fbff]">
          <div className="container">
            <div className="about-grid">
              <div className="about-images">
                <Image
                  className="small-img"
                  src="/images/Contractor-01.png"
                  alt="Contractor at work"
                  width={632}
                  height={646}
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
                      {benefitsList.map((point: string, pIdx: number) => (
                        <li key={pIdx}>{point}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {howHelpsParas.slice(1).map((p: string, idx: number) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FEATURES / ICON SECTION */}
      {data?.built_for_contractors && (
        <section className="features">
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "40px" }}>
              {data.built_for_contractors.title && (
                <h2>{data.built_for_contractors.title}</h2>
              )}
              <CmsParagraphs text={data.built_for_contractors.description} />
            </div>

            {capabilityBoxes.length > 0 && (
              <div className="feature-grid">
                {capabilityBoxes.map((box, idx) => (
                  <div className="feature-box" key={idx}>
                    <div className="icon">
                      <Image
                        src={box.icon}
                        alt="Feature Icon"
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

      {/* MEMBERSHIP PLANS SECTION */}
      {activePlans.length > 0 && (
        <div
          className="pricing-section bg-[#f8fbff]"
          style={{ padding: "60px 0" }}
        >
          <div className="container">
            <RolePlansSection
              roleId="contractor"
              heading="Contractor Plans"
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
                Get Started
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
