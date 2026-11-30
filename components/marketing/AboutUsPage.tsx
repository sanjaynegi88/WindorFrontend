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

export function AboutUsPageComponent({ initialData }: { initialData?: any }) {
  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="About Us" />;
  }

  const pageData = initialData;
  const data = initialData.data;

  const storyParagraphs = splitCmsParagraphs(data?.windor_story?.description);
  const aboutUsPoints = filterNonEmptyPoints(
    data?.we_provide?.about_us?.points,
  );
  const experiencePoints = filterNonEmptyPoints(
    data?.we_provide?.our_experience?.points,
  );
  const staffItems = filterNonEmptyCards(data?.staff_spn_network?.items);

  return (
    <main className="about-page">
      {/* PAGE BANNER + BREADCRUMB */}
      {data?.hero && (
        <section className="page-banner">
          <div className="container page-banner-grid">
            <div className="page-banner-content">
              <nav className="breadcrumb">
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
                  {(pageData?.page || data.hero.title || "ABOUT US")
                    .replace(/_/g, " ")
                    .toUpperCase()}
                </span>
              </nav>
              {data.hero.title && <h1>{data.hero.title}</h1>}
              <CmsParagraphs text={data.hero.description} />
            </div>

            <div className="page-banner-image">
              <Image
                src="/images/aboutus-banner.png"
                alt="About Windor team"
                width={1063}
                height={484}
                priority
              />
            </div>
          </div>
        </section>
      )}

      {/* WINDOR STORY */}
      {data?.windor_story && (
        <section className="windor-story-section">
          <div className="container">
            <div className="windor-story">
              {data.windor_story.title && <h2>{data.windor_story.title}</h2>}
              {storyParagraphs.length > 0 && (
                <>
                  <p className="story-lede">{storyParagraphs[0]}</p>

                  <div className="mt-10 mb-0 flex flex-col items-center justify-center">
                    <Image
                      className="mb-5 h-[300px] w-[300px] rounded-full border-[10px] border-[#1f2a44] object-cover"
                      src="/images/frank_s.jpg"
                      alt="Frank Serna"
                      width={300}
                      height={300}
                      priority
                    />
                  </div>

                  {storyParagraphs.slice(1).map((p: string, idx: number) => (
                    <p key={idx}>{p}</p>
                  ))}
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* WE PROVIDE & OUR EXPERIENCE */}
      {data?.we_provide && (
        <section className="experience-section about-us-experience">
          <div className="container">
            {data.we_provide.title && <h2>{data.we_provide.title}</h2>}
            <CmsParagraphs
              text={data.we_provide.description}
              className="experience-para"
            />
            <div className="about-grid">
              {data.we_provide.about_us && (
                <div className="windor-help">
                  {data.we_provide.about_us.title && (
                    <h3>{data.we_provide.about_us.title}</h3>
                  )}
                  <ul className="check-list">
                    {aboutUsPoints.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {data.we_provide.our_experience && (
                <div className="windor-help">
                  {data.we_provide.our_experience.title && (
                    <h3>{data.we_provide.our_experience.title}</h3>
                  )}
                  <ul className="check-list">
                    {experiencePoints.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* OUR APPROACH */}
      {data?.our_approach && (
        <section className="why-approach-section">
          <Image
            className="why-deco-arc"
            src="/images/Vector_3.png"
            alt=""
            width={100}
            height={200}
            aria-hidden="true"
          />
          <div className="container">
            <div className="why-approach-wrapper">
              <div className="why-card">
                <div className="why-image">
                  <Image
                    src="/images/windor-ecosystem_opt.png"
                    alt="Windor Ecosystem"
                    width={600}
                    height={500}
                    style={{ width: "100%", height: "auto" }}
                  />
                </div>
              </div>

              <div className="approach-card">
                {data.our_approach.title && <h3>{data.our_approach.title}</h3>}
                <CmsParagraphs text={data.our_approach.description} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* OUR STAFF AND SPN NETWORK */}
      {data?.staff_spn_network && (
        <section className="staff-section">
          <div className="container">
            {data.staff_spn_network.title && (
              <h2 className="staff-title">{data.staff_spn_network.title}</h2>
            )}

            <div className="staff-list">
              {staffItems.map((card: any, idx: number) => (
                <div key={card.id || idx} className="staff-card">
                  <div className="staff-logo">
                    <Image
                      src="/images/Ourstaff-logo.png"
                      alt="Windor"
                      width={86.5}
                      height={79.98}
                    />
                  </div>
                  <div className="staff-body">
                    {card.title && <h4>{card.title}</h4>}
                    <CmsParagraphs text={card.description} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
