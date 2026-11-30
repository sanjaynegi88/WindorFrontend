"use client";

import React from "react";
import Link from "next/link";

export function PermitReviewPageComponent() {
  return (
    <main className="permit-review-page">
      <section className="page-banner" style={{ minHeight: "50vh", display: "flex", alignItems: "center" }}>
        <div className="container text-center" style={{ margin: "0 auto" }}>
          <div className="breadcrumb" style={{ justifyContent: "center" }}>
            <Link href="/">HOME</Link>
            <span className="sep">›</span>
            <span className="current">PERMIT REVIEW</span>
          </div>
          <h1 style={{ fontSize: "42px", margin: "20px 0", color: "#1F2A44" }}>
            PERMIT REVIEW
          </h1>
          <p style={{ fontSize: "22px", color: "#1CA7A6", fontWeight: "bold" }}>
            Coming Soon
          </p>
          <p style={{ marginTop: "15px", color: "#708090" }}>
            We are working hard to bring you comprehensive permit review and
            compliance verification services. Stay tuned!
          </p>
          <div style={{ marginTop: "30px" }}>
            <Link href="/contact" className="btn primary">
              Contact Us for Inquiries
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
