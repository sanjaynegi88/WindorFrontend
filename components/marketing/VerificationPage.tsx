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

interface VerificationPageProps {
  initialData?: any;
}

export function VerificationPageComponent({ initialData }: VerificationPageProps) {
  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="Verification Services" />;
  }

  const pageData = initialData;
  const data = initialData.data;

  const coversList = filterNonEmptyPoints(
    data?.what_we_deliver?.verification_covers?.points,
  );
  const includesList = filterNonEmptyPoints(
    data?.what_we_deliver?.report_includes?.points,
  );
  const idealForList = filterNonEmptyPoints(
    data?.ideal_for?.ideal_for_list?.points,
  );
  const doList = filterNonEmptyPoints(
    data?.what_we_do_and_dont?.what_we_do?.points,
  );
  const dontList = filterNonEmptyPoints(
    data?.what_we_do_and_dont?.what_we_dont_do?.points,
  );
  const whyItems = filterNonEmptyCards(data?.why_windor_different?.items);

  const whyIcons = [
    { icon: "/images/Independent___Objective.png" },
    { icon: "/images/Fast__Structured_Delivery.png" },
    { icon: "/images/Proof_That_Protects_You.png" },
    { icon: "/images/Simplified_Communication.png" },
  ];

  const heroParas = splitCmsParagraphs(data?.hero?.description);
  const deliverParas = splitCmsParagraphs(data?.what_we_deliver?.description);

  return (
    <>
      {/* PAGE BANNER */}
      {data?.hero && (
        <section className="page-banner">
          <div className="container">
            <div className="page-banner-grid">
              <div className="page-banner-content">
                <div className="breadcrumb">
                  <Link href="/">HOME</Link>
                  <span className="sep">›</span>
                  <Link href="/services" className="current">
                    {(pageData?.parent || "SERVICES").replace(/_/g, " ").toUpperCase()}
                  </Link>
                  <span className="sep">›</span>
                  <span className="current">
                    {(pageData?.page || data.hero.title || "VERIFICATION")
                      .replace(/_/g, " ")
                      .toUpperCase()}
                  </span>
                </div>
                {data.hero.title && <h1>{data.hero.title}</h1>}
                {heroParas[0] && <p className="banner-title">{heroParas[0]}</p>}
                {heroParas.slice(1).map((p, idx) => (
                  <p key={idx} className="banner-tag">
                    {p}
                  </p>
                ))}
              </div>
              <div className="page-banner-image reporting-banner-image">
                <Image
                  src="/images/Verification-Banner.png"
                  alt="Verification Services"
                  width={1063}
                  height={484}
                  priority
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* WHAT OUR VERIFICATION SERVICES DELIVER */}
      {data?.what_we_deliver && (
        <section className="reporting-deliver-section">
          <div className="container">
            <div className="reporting-row reporting">
              <div className="reporting-composite">
                <div className="composite-main">
                  <Image
                    src="/images/Verification-servuces-deliver.png"
                    alt="Verification reports"
                    width={666}
                    height={597}
                  />
                </div>
              </div>

              <div className="reporting-text">
                {data.what_we_deliver.title && <h2>{data.what_we_deliver.title}</h2>}
                {deliverParas[0] && <p>{deliverParas[0]}</p>}

                {coversList.length > 0 && (
                  <>
                    {data.what_we_deliver.verification_covers?.title && (
                      <h4 className="report-includes-title">
                        {data.what_we_deliver.verification_covers.title}
                      </h4>
                    )}
                    <ul className="check-list">
                      {coversList.map((item: string, index: number) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}

                {includesList.length > 0 && (
                  <>
                    {data.what_we_deliver.report_includes?.title && (
                      <h4 className="report-includes-title">
                        {data.what_we_deliver.report_includes.title}
                      </h4>
                    )}
                    <ul className="check-list">
                      {includesList.map((item: string, index: number) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}

                {deliverParas.slice(1).map((p: string, i: number) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* BUILT FOR REAL-WORLD USE */}
      {data?.ideal_for && (
        <section className="reporting-realworld-section">
          <span className="reporting-arc reporting-arc-right"></span>
          <div className="container">
            {data.ideal_for.title && (
              <h2 className="centered-title">{data.ideal_for.title}</h2>
            )}
            <CmsParagraphs
              text={data.ideal_for.description}
              className="centered-sub"
            />

            <div className="reporting-row">
              <div className="reporting-text">
                {data.ideal_for.ideal_for_list?.title && (
                  <h4 className="ideal-for-title">
                    {data.ideal_for.ideal_for_list.title}
                  </h4>
                )}
                <ul className="check-list">
                  {idealForList.map((item: string, index: number) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="reporting-image">
                <Image
                  src="/images/verificatoinCompleted Project.png"
                  alt="Verification use cases"
                  width={700}
                  height={492}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* WHAT WE DO & WHAT WE DON'T DO */}
      {data?.what_we_do_and_dont && (
        <section className="reporting-do-dont-section">
          <div className="container">
            {data.what_we_do_and_dont.title && (
              <h2 className="centered-title">{data.what_we_do_and_dont.title}</h2>
            )}

            <div className="do-dont-grid">
              {data.what_we_do_and_dont.what_we_do && (
                <div className="do-dont-card do-card">
                  {data.what_we_do_and_dont.what_we_do.title && (
                    <h3 className="do-dont-title">
                      {data.what_we_do_and_dont.what_we_do.title}
                    </h3>
                  )}
                  <ul className="do-list">
                    {doList.map((item: string, index: number) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {data.what_we_do_and_dont.what_we_dont_do && (
                <div className="do-dont-card dont-card">
                  {data.what_we_do_and_dont.what_we_dont_do.title && (
                    <h3 className="do-dont-title">
                      {data.what_we_do_and_dont.what_we_dont_do.title}
                    </h3>
                  )}
                  <ul className="dont-list">
                    {dontList.map((item: string, index: number) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <CmsParagraphs
              text={data.what_we_do_and_dont.description}
              className="do-dont-closing"
            />
          </div>
        </section>
      )}

      {/* WHY WINDOR VERIFICATION IS DIFFERENT */}
      {data?.why_windor_different && (
        <section className="reporting-why-section">
          <span className="reporting-arc reporting-arc-left"></span>
          <div className="container">
            <div className="why-row">
              <div className="why-heading">
                {data.why_windor_different.title && (
                  <h2>{data.why_windor_different.title}</h2>
                )}
                <div className="windor-report">
                  <Image
                    src="/images/Verification-windor.png"
                    alt="Team reviewing reports"
                    width={785}
                    height={609}
                  />
                </div>
              </div>

              {whyItems.length > 0 && (
                <div className="why-cards">
                  {whyItems.map((card: any, index: number) => (
                    <div key={card.id ?? index} className="why-card">
                      <div className="why-card-icon">
                        <Image
                          src={whyIcons[index % whyIcons.length].icon}
                          alt={card.title ?? ""}
                          width={48}
                          height={48}
                        />
                      </div>
                      <div className="why-card-body">
                        {card.title && <h3>{card.title}</h3>}
                        <CmsParagraphs text={card.description} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CONFIDENCE IN EVERY COMPLETED PROJECT */}
      {data?.confidence_in_project && (
        <section className="reporting-confidence-section">
          <span className="reporting-arc reporting-arc-right"></span>
          <div className="container">
            <div className="reporting-row">
              <div className="reporting-image">
                <Image
                  src="/images/verificatoinworld-use.png"
                  alt="Completed project"
                  width={700}
                  height={432.8}
                />
              </div>
              <div className="reporting-text">
                {data.confidence_in_project.title && (
                  <h2>{data.confidence_in_project.title}</h2>
                )}
                <CmsParagraphs text={data.confidence_in_project.description} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* NEED HELP */}
      {data?.need_help && (
        <section className="reporting-help-section">
          <div className="container">
            <div className="help-row">
              <div className="help-row-icon">
                <Image src="/images/help2_icon.png" alt="Help" width={183} height={183} />
              </div>
              <div className="help-row-text">
                {data.need_help.title && <h2>{data.need_help.title}</h2>}
                <CmsParagraphs text={data.need_help.description} />
                <Link href="/contact" className="btn primary">
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
