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

interface ServicesPageProps {
  initialData?: any;
}

export function ServicesPageComponent({ initialData }: ServicesPageProps) {
  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="Services" />;
  }

  const pageData = initialData;
  const data = initialData.data;

  const coreCards = [
    data?.core_services?.documentation_services && {
      image: "/images/service-image.png",
      reversed: false,
      imgClass: "",
      link: "/documentation",
      item: data.core_services.documentation_services,
    },
    data?.core_services?.verification_services && {
      image: "/images/service-image-2.png",
      reversed: true,
      imgClass: "svc-card-image-two",
      link: "/verification-services",
      item: data.core_services.verification_services,
    },
    data?.core_services?.reporting_services && {
      image: "/images/Reporting.png",
      reversed: false,
      imgClass: "",
      link: "/reporting",
      item: data.core_services.reporting_services,
    },
  ].filter(Boolean) as Array<{
    image: string;
    reversed: boolean;
    imgClass: string;
    link: string;
    item: any;
  }>;

  const howItWorksIcons = [
    "/images/solar_document-bold.png",
    "/images/bitcoin-icons_verify-filled.png",
    "/images/streamline-plump_file-report-solid.png",
  ];

  const whyWindorIcons = [
    "/images/Clarity.png",
    "/images/Efficiency.png",
    "/images/Accountabliity.png",
    "/images/Confidence.png",
  ];

  return (
    <main className="services-page">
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
                    {(pageData?.page || data.hero.title || "SERVICES")
                      .replace(/_/g, " ")
                      .toUpperCase()}
                  </span>
                </div>
                {data.hero.title && <h1>{data.hero.title}</h1>}
                <CmsParagraphs text={data.hero.description} />
              </div>
              <div className="page-banner-image">
                <Image
                  src="/images/hero-service-image.png"
                  alt="Services Banner"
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

      {/* WHAT WE DO */}
      {data?.what_we_do && (
        <section className="reporting-deliver-section svc-whatwedo">
          <div className="container">
            <div className="reporting-row reporting-row-reverse">
              <div className="reporting-composite svc-wwd-composite">
                <div className="composite-main">
                  <Image
                    src="/images/whatwedo-service.png"
                    alt="Team handshake"
                    width={666}
                    height={542}
                    style={{ width: "100%", height: "auto" }}
                  />
                </div>
              </div>
              <div className="reporting-text">
                {data.what_we_do.title && <h2>{data.what_we_do.title}</h2>}
                <CmsParagraphs text={data.what_we_do.description} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* OUR CORE SERVICES */}
      {data?.core_services && (
        <section className="core-svc-section">
          <div className="container">
            {data.core_services.title && (
              <h2 className="centered-title">{data.core_services.title}</h2>
            )}

            {coreCards.map((card, idx) => {
              const item = card.item;
              return (
                <article
                  key={idx}
                  className={`svc-card ${card.reversed ? "svc-card-reversed" : ""}`}
                >
                  <div className={`svc-card-image ${card.imgClass || ""}`}>
                    <Image
                      src={card.image}
                      alt={item.title || "Service"}
                      width={600}
                      height={450}
                      style={{ width: "100%", height: "auto" }}
                    />
                  </div>
                  <div
                    className={`svc-card-content ${
                      card.reversed ? "verification-card-section" : ""
                    }`}
                  >
                    {item.title && <h3>{item.title}</h3>}
                    {item.subtitle && <h4>{item.subtitle}</h4>}
                    <CmsParagraphs text={item.description} />
                    {(item.points_heading || item.gainLabel) && (
                      <p className="svc-card-label">
                        {item.points_heading || item.gainLabel}
                      </p>
                    )}
                    {(() => {
                      const validPoints = filterNonEmptyPoints(item.points);
                      return validPoints.length > 0 ? (
                        <ul className="svc-check-list">
                          {validPoints.map((point: string, pIdx: number) => (
                            <li key={pIdx}>{point}</li>
                          ))}
                        </ul>
                      ) : null;
                    })()}
                    {(item.footer || item.closing) && (
                      <p className="svc-card-closing">
                        {item.footer || item.closing}
                      </p>
                    )}
                    <Link href={card.link} className="btn primary">
                      Learn More
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <span className="reporting-arc reporting-arc-right service-arc overlap-section-service-page"></span>
        </section>
      )}

      {/* VERIFICATION OFFERINGS */}
      {(data?.verification_offerings || data?.do_dont) &&
        (() => {
          const offeringsItems = filterNonEmptyCards(
            data?.verification_offerings?.items || data?.do_dont?.items,
          );
          return (
            <section className="reporting-do-dont-section">
              <div className="container">
                {(data?.verification_offerings?.title || data?.do_dont?.title) && (
                  <h2 className="centered-title">
                    {data?.verification_offerings?.title || data?.do_dont?.title}
                  </h2>
                )}

                {offeringsItems.length > 0 && (
                  <div className="do-dont-grid">
                    {offeringsItems.map((card: any, index: number) => (
                      <div key={card.id ?? index} className="do-dont-card do-card">
                        {card.title && (
                          <h3 className="do-dont-title">{card.title}</h3>
                        )}
                        <CmsParagraphs text={card.description} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        })()}

      {/* HOW IT WORKS */}
      {data?.how_it_works &&
        (() => {
          const descParts = splitCmsParagraphs(data.how_it_works.description);
          const subText = descParts[0];
          const promptText = descParts[1];
          const closingParts = descParts.slice(2);
          const howItWorksItems = filterNonEmptyCards(data.how_it_works.items);

          return (
            <section className="hiw-section">
              <div className="container">
                {data.how_it_works.title && (
                  <h2 className="centered-title">{data.how_it_works.title}</h2>
                )}
                {subText && (
                  <p
                    className="hiw-sub"
                    dangerouslySetInnerHTML={{
                      __html: subText.replace(/\n/g, "<br />"),
                    }}
                  />
                )}
                {promptText && <p className="hiw-prompt">{promptText}</p>}

                {howItWorksItems.length > 0 && (
                  <div className="hiw-grid">
                    {howItWorksItems.map((step: any, index: number) => {
                      const desc = step.description || "";
                      const title = step.title || "";
                      const restDesc = desc
                        .toLowerCase()
                        .startsWith(title.toLowerCase())
                        ? desc.slice(title.length)
                        : ` ${desc}`;

                      return (
                        <div key={step.id ?? index} className="hiw-step">
                          <div className="hiw-step-top">
                            <span className="hiw-num">0{index + 1}</span>
                            <span className="hiw-icon">
                              <Image
                                src={
                                  howItWorksIcons[index] ||
                                  "/images/solar_document-bold.png"
                                }
                                alt=""
                                width={44}
                                height={44}
                              />
                            </span>
                          </div>
                          <p>
                            <strong>{title}</strong>
                            {restDesc}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {closingParts.map((p, idx) => (
                  <p key={idx} className="hiw-closing">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          );
        })()}

      {/* WHY OUR APPROACH MATTERS */}
      {data?.verification_process &&
        (() => {
          const desc = data.verification_process.description || "";
          const colonIndex = desc.indexOf(":");
          const confTitle =
            colonIndex !== -1 ? desc.slice(0, colonIndex).trim() : "";
          const confDesc =
            colonIndex !== -1 ? desc.slice(colonIndex + 1).trim() : desc;
          const processItems = filterNonEmptyCards(
            data.verification_process.items,
          );

          return (
            <section className="why-approach-section">
              <Image
                className="why-deco-arc"
                src="/images/Vector_3.png"
                alt="Vector"
                width={120}
                height={142.53}
              />
              <div className="container">
                <div className="why-approach-wrapper services">
                  <div className="approach-card">
                    {data.verification_process.title && (
                      <h3>{data.verification_process.title}</h3>
                    )}

                    {processItems.length > 0 && (
                      <div className="approach-steps">
                        {processItems.map((step: any, index: number) => (
                          <div
                            key={step.id ?? index}
                            className="approach-step"
                          >
                            <div className="approach-num">0{index + 1}</div>
                            {step.title && (
                              <h5 className="step-title">{step.title}</h5>
                            )}
                            <CmsParagraphs text={step.description} />
                          </div>
                        ))}
                      </div>
                    )}

                    {desc && (
                      <div className="confidence-block">
                        {confTitle && (
                          <h4 className="confidence-title">{confTitle}</h4>
                        )}
                        <CmsParagraphs text={confDesc} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          );
        })()}

      {/* WHY WINDOR */}
      {data?.why_windor &&
        (() => {
          const whyWindorItems = filterNonEmptyCards(data.why_windor.items);
          return (
            <section className="svc-why-section">
              <span className="reporting-arc reporting-arc-right service-arc"></span>
              <div className="container">
                <div className="svc-why-row">
                  <div className="svc-why-left">
                    {data.why_windor.title && (
                      <h2 className="svc-why-title">{data.why_windor.title}</h2>
                    )}

                    {whyWindorItems.length > 0 && (
                      <ul className="svc-why-list">
                        {whyWindorItems.map((item: any, index: number) => (
                          <li key={item.id ?? index} className="svc-why-item">
                            <span className="svc-why-icon">
                              <Image
                                src={whyWindorIcons[index] || "/images/Clarity.png"}
                                alt=""
                                width={44}
                                height={44}
                              />
                            </span>
                            <p>
                              <strong>{item.title}:</strong> {item.description}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                    <Link href="/about-us" className="btn primary svc-why-btn">
                      Learn More
                    </Link>
                  </div>
              <div className="svc-why-image">
                <Image
                  src="/images/windsor-image.png"
                  alt="Verified documentation"
                  width={771}
                  height={689}
                />
              </div>
            </div>
          </div>
        </section>
          );
        })()}

      {/* BRING CONFIDENCE CTA */}
      {data?.bring_confidence && (
        <section className="svc-cta-section">
          <div className="container bring-section">
            <div className="svc-cta-card">
              <div className="svc-cta-text">
                {data.bring_confidence.title && (
                  <h2>{data.bring_confidence.title}</h2>
                )}
                <CmsParagraphs text={data.bring_confidence.description} />
                <Link href="/contact" className="btn svc-cta-btn">
                  Contact Us
                </Link>
              </div>
              <div className="svc-cta-image">
                <div className="svc-cta-img-back">
                  <Image
                    src="/images/Bring-confidence-Proects.png"
                    alt="Bring Confidence"
                    width={433}
                    height={276}
                    className="responsive-img"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
