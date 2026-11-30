"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CmsParagraphs,
  CmsUnavailableState,
  filterNonEmptyCards,
  filterNonEmptyPoints,
  hasCmsData,
  splitCmsParagraphs,
} from "./cms-helpers";

interface DistributorsPageProps {
  initialData?: any;
}

const CHALLENGE_ICONS = [
  {
    iconDefault: "/images/C1.png",
    iconHover: "/images/C1.png",
  },
  {
    iconDefault: "/images/C2.png",
    iconHover: "/images/C2h.png",
  },
  {
    iconDefault: "/images/C3h.png",
    iconHover: "/images/C3h.png",
  },
  {
    iconDefault: "/images/C4h.png",
    iconHover: "/images/C4h.png",
  },
  {
    iconDefault: "/images/C3h.png",
    iconHover: "/images/C3h.png",
  },
];

export function DistributorsPageComponent({
  initialData,
}: DistributorsPageProps) {
  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="Distributors" />;
  }

  const pageData = initialData;
  const data = initialData.data;

  const aboutChecklist = filterNonEmptyPoints(
    data?.about_windor?.track_points?.points,
  );
  const aboutParas = splitCmsParagraphs(data?.about_windor?.description);

  const challengePoints = filterNonEmptyPoints(
    data?.the_challenge?.challenges_list?.points,
  );
  const challengeCards = challengePoints.map((title: string, idx: number) => ({
    ...CHALLENGE_ICONS[idx % CHALLENGE_ICONS.length],
    title,
  }));
  const challengeLines = (data?.the_challenge?.description || "")
    .split(/\r?\n+/)
    .map((s: string) => s.trim())
    .filter(Boolean);

  const solutionSections = splitCmsParagraphs(
    data?.windor_solution?.description,
  );
  const sub = solutionSections[0] || "";
  const subLines = sub
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const projectsRaw = solutionSections[1] || "";
  const closingParts = solutionSections.slice(2);

  const projectItems = projectsRaw
    ? projectsRaw
        .replace(/^Projects may include:\s*/i, "")
        .split(",")
        .map((item: string) => item.trim())
        .filter(Boolean)
    : [];

  const columnCount = 2;
  const itemsPerCol = Math.ceil(projectItems.length / columnCount);
  const solutionCols =
    projectItems.length > 0
      ? Array.from({ length: columnCount }, (_, i) =>
          projectItems.slice(i * itemsPerCol, (i + 1) * itemsPerCol),
        )
      : [];

  const strategicItems = filterNonEmptyCards(data?.strategic_value?.items);

  return (
    <main className="distributors-page">
      {/* PAGE BANNER */}
      {data?.hero && (
        <section className="page-banner dist-banner">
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
                    {(pageData?.page || data.hero.title || "DISTRIBUTORS")
                      .replace(/_/g, " ")
                      .toUpperCase()}
                  </span>
                </div>
                {data.hero.title && <h1>{data.hero.title}</h1>}
                <CmsParagraphs text={data.hero.description} />
              </div>
              <div className="page-banner-image">
                <Image
                  src="/images/Distributors.png"
                  alt="Distributors Banner"
                  width={700}
                  height={400}
                  style={{ width: "100%", height: "auto" }}
                  priority
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ABOUT WINDOR */}
      {data?.about_windor && (
        <section
          className="dist-about-section"
          style={{ background: "#f8fbff" }}
        >
          <div className="container">
            <div className="dist-about-grid">
              <div className="dist-about-image">
                <Image
                  src="/images/About-Windor.png"
                  alt="Modernizing Ecosystem"
                  className="w-full h-auto"
                  width={771}
                  height={560}
                />
              </div>
              <div className="dist-about-content">
                {data.about_windor.title && (
                  <h4 className="dist-sub">{data.about_windor.title}</h4>
                )}
                {aboutParas[0] && <p>{aboutParas[0]}</p>}
                {aboutChecklist.length > 0 && (
                  <ul className="dist-check-list">
                    {aboutChecklist.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
                {aboutParas.slice(1).map((p, idx) => (
                  <p key={idx} className="dist-closing">
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* THE CHALLENGE */}
      {data?.the_challenge && (
        <section className="dist-challenge-section">
          <div className="container">
            <div className="dist-challenge-head">
              {data.the_challenge.title && <h2>{data.the_challenge.title}</h2>}
              {challengeLines[0] && (
                <p className="dist-challenge-sub">{challengeLines[0]}</p>
              )}
              {challengeLines.slice(1).map((line: string, idx: number) => (
                <p key={idx} className="dist-challenge-prompt">
                  {line}
                </p>
              ))}
            </div>

            {challengeCards.length > 0 && (
              <div className="dist-challenge-cards">
                {challengeCards.map((card: any, idx: number) => (
                  <article key={idx} className="dist-challenge-card">
                    <div className="dist-challenge-icon">
                      <Image
                        src={card.iconDefault}
                        className="icon-default"
                        alt=""
                        width={75}
                        height={75}
                      />
                      <Image
                        src={card.iconHover}
                        className="icon-hover"
                        alt=""
                        width={75}
                        height={75}
                      />
                    </div>
                    <h3>{card.title}</h3>
                  </article>
                ))}
              </div>
            )}
          </div>
          <span className="dist-arc dist-arc-right" aria-hidden="true"></span>
        </section>
      )}

      {/* WINDOR SOLUTION */}
      {data?.windor_solution && (
        <section className="dist-solution-section">
          <div className="container">
            <div className="dist-solution-grid">
              <div className="dist-solution-content">
                {data.windor_solution.title && (
                  <h2>{data.windor_solution.title}</h2>
                )}
                {subLines[0] && <h4 className="dist-sub">{subLines[0]}</h4>}
                {subLines.slice(1).map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
                {solutionCols.length > 0 && (
                  <>
                    <p className="dist-projects-label">
                      <strong>Projects may include:</strong>
                    </p>
                    <div className="dist-projects-cols">
                      {solutionCols.map((list, listIdx) => (
                        <ul key={listIdx} className="dist-check-list">
                          {list.map((item: string, itemIdx: number) => (
                            <li key={itemIdx}>{item}</li>
                          ))}
                        </ul>
                      ))}
                    </div>
                  </>
                )}
                {closingParts.map((p, idx) => (
                  <p key={idx} className="dist-closing-text">
                    {p}
                  </p>
                ))}
              </div>

              <div className="dist-solution-diagram">
                <Image
                  src="/images/windoricon-withpoint.png"
                  alt="Windor Solution Diagram"
                  className="w-full h-auto"
                  width={771}
                  height={560}
                />
              </div>
            </div>
          </div>
          <span className="dist-arc dist-arc-left" aria-hidden="true"></span>
        </section>
      )}

      {/* STRATEGIC VALUE */}
      {data?.strategic_value && (
        <section className="dist-strategic-section">
          <div className="container">
            <div className="dist-strategic-grid">
              <div className="dist-strategic-image">
                <Image
                  src="/images/strategicvalue.png"
                  alt="Strategic Value"
                  className="w-full h-auto"
                  width={771}
                  height={560}
                />
              </div>
              <div className="dist-strategic-content">
                {data.strategic_value.title && (
                  <h2>{data.strategic_value.title}</h2>
                )}
                {data.strategic_value.description && (
                  <h4 className="dist-sub">
                    {data.strategic_value.description}
                  </h4>
                )}

                {strategicItems.length > 0 && (
                  <div className="dist-value-cards">
                    {strategicItems.map((card: any, idx: number) => (
                      <article key={card.id ?? idx} className="dist-value-card">
                        <div className="dist-value-icon">
                          <Image
                            src={`/images/s${(idx % 4) + 1}.png`}
                            alt=""
                            width={44}
                            height={44}
                          />
                        </div>
                        <div className="dist-value-text">
                          {card.title && <h3>{card.title}</h3>}
                          <CmsParagraphs text={card.description} />
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <span className="dist-arc dist-arc-right" aria-hidden="true"></span>
        </section>
      )}
    </main>
  );
}
