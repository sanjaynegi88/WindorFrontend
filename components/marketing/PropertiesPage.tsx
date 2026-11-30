"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";

interface PropertiesPageProps {
  initialData?: any;
}

export function PropertiesPageComponent({ initialData }: PropertiesPageProps) {
  const pageData = initialData;
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSiding, setFilterSiding] = useState(false);
  const [filterWindow, setFilterWindow] = useState(false);
  const [filterRoofing, setFilterRoofing] = useState(false);
  const [filterDoor, setFilterDoor] = useState(false);

  const rawProperties = pageData?.properties || [
    {
      id: 1,
      image: "/images/prop-1.png",
      title: "8175 Riverdale Dr NW",
      locationLines: ["Ramsey Ramsey", "Minnesota 55449"],
      sidingData: true,
      windowData: false,
      roofingData: false,
      doorData: false,
    },
    {
      id: 2,
      image: "/images/prop-2.png",
      title: "8027 Narcissus Ln N",
      locationLines: ["Maple Grove", "Minnesota 55311"],
      sidingData: true,
      windowData: true,
      roofingData: true,
      doorData: false,
    },
    {
      id: 3,
      image: "/images/prop-3.png",
      title: "13506 309th Ave NW",
      locationLines: ["Princeton", "Minnesota 55371"],
      sidingData: true,
      windowData: false,
      roofingData: false,
      doorData: false,
    },
    {
      id: 4,
      image: "/images/prop-4.png",
      title: "203 Main St",
      locationLines: ["Isanti", "Minnesota 55040"],
      sidingData: true,
      windowData: false,
      roofingData: false,
      doorData: false,
    },
  ];

  const filteredProperties = rawProperties.filter((p: any) => {
    const locText = (p.locationLines || []).join(" ").toLowerCase();
    const titleText = (p.title || "").toLowerCase();
    const query = searchTerm.toLowerCase();

    const matchesSearch =
      !query || titleText.includes(query) || locText.includes(query);

    if (!matchesSearch) return false;
    if (filterSiding && !p.sidingData) return false;
    if (filterWindow && !p.windowData) return false;
    if (filterRoofing && !p.roofingData) return false;
    if (filterDoor && !p.doorData) return false;

    return true;
  });

  return (
    <main className="properties-page">
      {/* PAGE BANNER */}
      <section className="page-banner">
        <div className="container">
          <div className="page-banner-grid">
            <div className="page-banner-content">
              <div className="breadcrumb">
                <Link href="/">HOME</Link>
                <span className="sep">›</span>
                <span className="current">PROPERTIES</span>
              </div>
              <h1>{pageData?.banner?.title || "VIEW PROPERTIES"}</h1>
              <p>
                {pageData?.banner?.descriptionLines
                  ? pageData.banner.descriptionLines.join(" - ")
                  : "Search verified property reports and installation data across our database."}
              </p>
            </div>
            <div className="page-banner-image">
              <Image
                src="/images/Properties-banner.png"
                alt="Properties Banner"
                width={983}
                height={302}
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH BAR & FILTERS */}
      <section className="properties-search-section">
        <div className="container">
          <form
            className="properties-search"
            onSubmit={(e) => e.preventDefault()}
            role="search"
          >
            <div className="search-inner">
              <span className="search-icon">
                <Image
                  src="/images/mynaui_search.png"
                  alt=""
                  width={28}
                  height={28}
                  aria-hidden="true"
                />
              </span>
              <input
                type="search"
                name="q"
                placeholder={pageData?.search?.placeholder || "Search by address, city, or zip code..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search properties"
              />
            </div>
            <button type="submit" className="search-submit">
              {pageData?.search?.buttonText || "Search"}
            </button>
          </form>

          {/* Quick Filters */}
          <div
            className="property-quick-filters"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "15px",
              marginTop: "20px",
              justifyContent: "center",
            }}
          >
            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={filterSiding}
                onChange={(e) => setFilterSiding(e.target.checked)}
              />
              Siding Data
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={filterWindow}
                onChange={(e) => setFilterWindow(e.target.checked)}
              />
              Window Data
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={filterRoofing}
                onChange={(e) => setFilterRoofing(e.target.checked)}
              />
              Roofing Data
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={filterDoor}
                onChange={(e) => setFilterDoor(e.target.checked)}
              />
              Door Data
            </label>
          </div>
        </div>
      </section>

      {/* PROPERTIES GRID */}
      <section className="properties-grid-section" style={{ padding: "40px 0 80px" }}>
        <div className="container">
          {filteredProperties.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <h3>No properties found matching your search.</h3>
              <p style={{ color: "#777", marginTop: "10px" }}>
                Try adjusting your search query or clear the filters.
              </p>
            </div>
          ) : (
            <div className="properties-grid">
              {filteredProperties.map((prop: any) => (
                <article key={prop.id} className="property-card">
                  <div className="properties-images">
                    <Image
                      src={prop.image || "/images/prop-1.png"}
                      alt={prop.title}
                      width={433}
                      height={243}
                      style={{ width: "100%", height: "auto" }}
                    />
                  </div>
                  <div className="property-body">
                    <h3 className="property-title">{prop.title}</h3>
                    <div className="property-location">
                      <span className="loc-icon">
                        <Image
                          src="/images/famicons_location.png"
                          alt=""
                          width={24}
                          height={24}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="loc-text">
                        {prop.locationLines ? prop.locationLines.join(", ") : ""}
                      </span>
                    </div>

                    <div className="property-checks">
                      <label>
                        <input type="checkbox" checked={!!prop.sidingData} disabled />{" "}
                        Siding Data Available?
                      </label>
                      <label>
                        <input type="checkbox" checked={!!prop.windowData} disabled />{" "}
                        Window Data Available?
                      </label>
                      <label>
                        <input type="checkbox" checked={!!prop.roofingData} disabled />{" "}
                        Roofing Data Available?
                      </label>
                      <label>
                        <input type="checkbox" checked={!!prop.doorData} disabled />{" "}
                        Door Data Available?
                      </label>
                    </div>

                    <Link href="/login" className="property-btn">
                      View Full Report
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
