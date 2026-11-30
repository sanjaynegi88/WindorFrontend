"use client";

import React, { Fragment } from "react";
import Link from "next/link";
import Image from "next/image";
import { CareersPagination } from "./CareersPagination";

interface CareersPageProps {
  initialData?: any;
}

export function CareersPageComponent({ initialData }: CareersPageProps) {
  const pageData = initialData;
  const [currentPage, setCurrentPage] = React.useState(1);
  const allRoles = pageData?.openRoles?.roles || [];
  const rolesPerPage = 4;
  const totalPages = Math.max(1, Math.ceil(allRoles.length / rolesPerPage));
  const paginatedRoles = allRoles.slice(
    (currentPage - 1) * rolesPerPage,
    currentPage * rolesPerPage
  );

  const defaultWorkingCards = [
    {
      icon: "/images/Career_Growth.png",
      title: "GROW WITH PURPOSE",
      description:
        "Build a career that protects homes while you grow and learn.",
    },
    {
      icon: "/images/SupportiveTeamCulture.png",
      title: "SUPPORTIVE TEAM CULTURE",
      description:
        "Work in a friendly team where ideas matter and everyone supports each other.",
    },
    {
      icon: "/images/Career_Growth.png",
      title: "CAREER GROWTH",
      description:
        "Clear career paths, training, and growth for freshers and experienced professionals.",
    },
    {
      icon: "/images/Work-Life Balance.png",
      title: "WORK-LIFE BALANCE",
      description: "Enjoy a flexible and healthy work environment.",
    },
  ];

  const defaultRoles = [
    {
      tag: "Open Roles",
      title: "INSURANCE ADVISOR",
      meta: ["Full Time", "$50k - $80k", "Ham Lake, MN (Hybrid)"],
      link: "/contact",
    },
    {
      tag: "Open Roles",
      title: "AREA SALES MANAGER",
      meta: ["Full Time", "$70k - $100k", "Ham Lake, MN (Hybrid)"],
      link: "/contact",
    },
    {
      tag: "Open Roles",
      title: "DOCUMENTATION SPECIALIST",
      meta: ["Full Time", "$45k - $65k", "Ham Lake, MN (Remote)"],
      link: "/contact",
    },
  ];

  const workingCards = pageData?.working?.cards || defaultWorkingCards;
  const roles = pageData?.openRoles?.roles || defaultRoles;

  return (
    <main className="careers-page">
      {/* PAGE BANNER */}
      <section className="page-banner career-banner">
        <div className="container">
          <div className="page-banner-grid">
            <div className="page-banner-content">
              <div className="breadcrumb">
                <Link href="/">HOME</Link>
                <span className="sep">›</span>
                <span className="current">CAREER</span>
              </div>
              <h1>{pageData?.banner?.title || "CAREERS"}</h1>
              <p>
                {pageData?.banner?.description ? (
                  <>
                    {pageData.banner.description[0]}
                    <br />
                    {pageData.banner.description[1]}
                  </>
                ) : (
                  <>
                    Start your journey with a team that values
                    <br />
                    growth and success.
                  </>
                )}
              </p>
            </div>
            <div className="page-banner-image career-banner-image">
              <Image
                src="/images/career-banner.png"
                alt="Windor team"
                width={983}
                height={302}
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* WORKING WITH US */}
      <section className="career-working-section">
        <div className="container">
          <div className="career-working-head">
            <h2>{pageData?.working?.title || "WORKING WITH US"}</h2>
            <p>
              {pageData?.working?.subtitle ||
                "Grow your career while helping people protect what matters most."}
            </p>
          </div>

          <div className="career-cards">
            {workingCards.map((card: any, index: number) => (
              <article key={index} className="career-card career-card-light">
                <div className="career-card-icon">
                  <Image
                    src={card.icon || "/images/Career_Growth.png"}
                    alt=""
                    width={56}
                    height={56}
                  />
                </div>
                <div className="career-card-body">
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* OPEN ROLES */}
      <section className="open-roles-section">
        <div className="container">
          <div className="open-roles-grid">
            <aside className="open-roles-aside">
              <h2>{pageData?.openRoles?.aside?.title || "OUR OPEN ROLES"}</h2>
              <div className="open-roles-contact">
                <p className="contact-label">
                  {pageData?.openRoles?.aside?.contactLabel ||
                    "Or Contact with Us"}
                </p>
                <a
                  href={
                    pageData?.openRoles?.aside?.mailto ||
                    "mailto:info@windor.app"
                  }
                  className="contact-email"
                >
                  <span className="contact-email-icon">
                    <Image
                      src="/images/ic_round-email.png"
                      alt=""
                      width={31}
                      height={31}
                    />
                  </span>
                  <span className="contact-email-text">
                    {pageData?.openRoles?.aside?.email || "INFO@WINDOR.APP"}
                  </span>
                </a>
              </div>
            </aside>
            <div className="open-roles-list">
              {paginatedRoles.map((role: any, index: number) => (
                <article key={index} className="role-item">
                  <div className="role-info">
                    <span className="role-tag">
                      {role.tag || role.category}
                    </span>
                    <h3 className="role-title">{role.title}</h3>
                    <ul className="role-meta">
                      {role.meta.map((m: string, idx: number) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={role.link || "/contact"}
                    className="role-apply"
                    aria-label={`Apply for ${role.title}`}
                  >
                    <span className="apply-label">Apply</span>
                    <Image
                      src="/images/arrow.png"
                      className="apply-arrow-icon"
                      alt=""
                      width={36}
                      height={36}
                    />
                  </Link>
                </article>
              ))}
            </div>
          </div>
          {totalPages > 1 && (
            <div className="open-roles-pagination-wrap" style={{ marginTop: "40px" }}>
              <div
                className="open-roles-pagination"
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <button
                  type="button"
                  className="page-prev btn secondary"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  style={{ opacity: currentPage <= 1 ? 0.5 : 1 }}
                >
                  Previous
                </button>
                <div className="page-numbers" style={{ display: "flex", gap: "6px" }}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`page-num ${currentPage === p ? "active" : ""}`}
                      onClick={() => setCurrentPage(p)}
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "6px",
                        border: "1px solid #ddd",
                        backgroundColor: currentPage === p ? "#1CA7A6" : "#fff",
                        color: currentPage === p ? "#fff" : "#333",
                        cursor: "pointer",
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="page-next btn secondary"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  style={{ opacity: currentPage >= totalPages ? 0.5 : 1 }}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
        <span className="career-deco-arc" aria-hidden="true"></span>
      </section>
    </main>
  );
}
