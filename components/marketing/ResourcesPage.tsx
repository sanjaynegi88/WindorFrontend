"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CmsParagraphs,
  CmsUnavailableState,
  filterNonEmptyCards,
  hasCmsData,
} from "./cms-helpers";

interface ResourcesPageProps {
  initialData?: any;
}

export function ResourcesPageComponent({ initialData }: ResourcesPageProps) {
  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="Resources" />;
  }

  const pageData = initialData;
  const data = initialData.data;

  const faqPreviewItems = filterNonEmptyCards(data?.faqs_preview?.items);

  return (
    <main className="resources-page">
      {/* PAGE BANNER */}
      {data?.hero && (
        <section className="page-banner">
          <div className="container">
            <div className="page-banner-grid">
              <div className="page-banner-content">
                <div className="breadcrumb">
                  <Link href="/">HOME</Link>
                  <span className="sep">›</span>
                  <span className="current">
                    {(pageData?.page || data.hero.title || "RESOURCES")
                      .replace(/_/g, " ")
                      .toUpperCase()}
                  </span>
                </div>
                {data.hero.title && <h1>{data.hero.title}</h1>}
                <CmsParagraphs text={data.hero.description} />
                <Link
                  href="/contact"
                  className="btn primary"
                  style={{ marginTop: "20px", display: "inline-block" }}
                >
                  Contact Us
                </Link>
              </div>
              <div className="page-banner-image resources-banner-image">
                <Image
                  src="/images/resources-banner.png"
                  alt="Resources"
                  width={983}
                  height={302}
                  priority
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* BLOGS */}
      {data?.blogs && (
        <section className="resources-block blogs-block">
          <div className="container">
            <div className="resources-row">
              <div className="resources-image">
                <Image
                  src="/images/Blog.png"
                  alt="Blogs"
                  width={771}
                  height={632}
                  style={{ width: "100%", height: "auto" }}
                />
              </div>
              <div className="resources-text">
                {data.blogs.title && <h2>{data.blogs.title}</h2>}
                <CmsParagraphs
                  text={data.blogs.description}
                  firstClassName="lead"
                  restClassName=""
                />
                <Link
                  href="/faq"
                  className="btn primary"
                  style={{ marginTop: "15px" }}
                >
                  Explore the Blog
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FAQS & NEED HELP */}
      {(data?.faqs_preview || data?.need_help) && (
        <section className="resources-block faqs-help-block">
          <span className="resources-arc resources-arc-left"></span>
          <div className="container">
            <div className="faqs-help-row">
              {data?.faqs_preview && (
                <div className="faqs-col">
                  {data.faqs_preview.title && <h2>{data.faqs_preview.title}</h2>}
                  <CmsParagraphs
                    text={data.faqs_preview.description}
                    className="lead"
                  />

                  <div className="faqs-card">
                    <ul className="faqs-list">
                      {faqPreviewItems.map((item: any, index: number) => (
                        <li key={item.id ?? index}>
                          <span className="q-mark">Q</span> {item.title}
                        </li>
                      ))}
                    </ul>
                    <Link href="/faq" className="btn primary">
                      Read FAQs
                    </Link>
                  </div>
                </div>
              )}

              {data?.need_help && (
                <div className="help-col">
                  <div className="help-icon">
                    <Image
                      src="/images/help-icon.png"
                      alt="Help"
                      width={138}
                      height={138}
                    />
                  </div>
                  {data.need_help.title && <h2>{data.need_help.title}</h2>}
                  <CmsParagraphs
                    text={data.need_help.description}
                    className="lead"
                  />
                  <Link href="/contact" className="btn primary">
                    Contact Us
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
