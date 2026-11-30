"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CmsParagraphs,
  CmsUnavailableState,
  filterNonEmptyCards,
  hasCmsData,
} from "./cms-helpers";

const heroSlides = [
  {
    caption: "Serving Roofing Contractors",
    captionClass: "slide-caption",
    image: "/images/property-1.png",
    alt: "Serving Roofing Contractors",
  },
  {
    caption: "Serving Siding Contractors",
    captionClass: "slide-caption slide-caption--low",
    image: "/images/property-2.png",
    alt: "Serving Siding Contractors",
  },
  {
    caption: "Serving Door Contractors",
    captionClass: "slide-caption",
    image: "/images/property-3.png",
    alt: "Serving Door Contractors",
  },
  {
    caption: "Serving Garage Door Contractors",
    captionClass: "slide-caption slide-caption--mid",
    image: "/images/property-4.png",
    alt: "Serving Garage Door Contractors",
  },
  {
    caption: "Serving Window Contractors",
    captionClass: "slide-caption",
    image: "/images/property-5.png",
    alt: "Serving Window Contractors",
  },
];

const SERVE_CARD_ASSETS = [
  { icon: "/images/contractor.svg", link: "/contractor" },
  { icon: "/images/home-owner.svg", link: "/home-owner" },
  { icon: "/images/insurance-company.svg", link: "/insurance-companies" },
  { icon: "/images/city-inspector.svg", link: "/city-inspectors" },
];

export function HomePageComponent({ initialData }: { initialData?: any }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="Home" />;
  }

  const data = initialData.data;

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + heroSlides.length) % heroSlides.length,
    );
  };

  const getServeLink = (item: any, idx: number) => {
    const title = (item?.title || "").toLowerCase();
    if (title.includes("contractor")) return "/contractor";
    if (title.includes("home")) return "/home-owner";
    if (title.includes("insurance")) return "/insurance-companies";
    if (title.includes("inspector")) return "/city-inspectors";
    return SERVE_CARD_ASSETS[idx % SERVE_CARD_ASSETS.length].link;
  };

  const getServeIcon = (item: any, idx: number) => {
    const title = (item?.title || "").toLowerCase();
    if (title.includes("contractor")) return "/images/contractor.svg";
    if (title.includes("home")) return "/images/home-owner.svg";
    if (title.includes("insurance")) return "/images/insurance-company.svg";
    if (title.includes("inspector")) return "/images/city-inspector.svg";
    return SERVE_CARD_ASSETS[idx % SERVE_CARD_ASSETS.length].icon;
  };

  const serveItems = filterNonEmptyCards(data?.we_serve?.items).map(
    (item: any, idx: number) => ({
      title: item.title || "",
      description: item.description || "",
      icon: getServeIcon(item, idx),
      link: getServeLink(item, idx),
    }),
  );

  const featureCards = filterNonEmptyCards(data?.feature_cards?.items);

  const featureAssets = [
    { icon: "/images/Retalors-home.png", link: "/realtors", alt: "Realtors" },
    {
      icon: "/images/Manufacure-home.png",
      link: "/manufacturers",
      alt: "Manufacturers",
    },
  ];

  return (
    <main className="marketing-home-page">
      {/* HERO SECTION */}
      {data?.hero && (
        <section className="hero">
          <div className="hero-grid">
            <div className="hero-content">
              {data.hero.title && (
                <h1
                  className="font-asap font-bold"
                  style={{
                    fontFamily: 'var(--font-asap), "Asap", sans-serif',
                    fontWeight: 700,
                    textTransform: "none",
                    lineHeight: 1.15,
                  }}
                >
                  {data.hero.title}
                </h1>
              )}
              <CmsParagraphs text={data.hero.description} />
              <Link
                href={data.hero.button?.link || "/contractor"}
                className="btn primary"
              >
                {data.hero.button?.text || "Contact Us"}
              </Link>
            </div>

            <div className="hero-image">
              <div className="slider">
                <button
                  type="button"
                  className="prev"
                  onClick={handlePrevSlide}
                  aria-label="Previous Slide"
                >
                  &#10094;
                </button>

                <div className="slides">
                  {heroSlides.map((slide, idx) => (
                    <div
                      key={idx}
                      className={`slide ${idx === currentSlide ? "active" : ""}`}
                    >
                      <span className={slide.captionClass}>
                        {slide.caption}
                      </span>
                      <Image
                        src={slide.image}
                        alt={slide.alt}
                        width={600}
                        height={400}
                        priority={idx === 0}
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="next"
                  onClick={handleNextSlide}
                  aria-label="Next Slide"
                >
                  &#10095;
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* WE SERVE SECTION */}
      {data?.we_serve && (
        <section id="contractors" className="serve-section">
          <div className="container">
            {data.we_serve.title && (
              <h2 className="serve-title">{data.we_serve.title}</h2>
            )}

            <div className="flex flex-wrap justify-center gap-6">
              {serveItems.map((card: any, idx: number) => (
                <div key={idx} className="serve-card w-full max-w-[280px]">
                  <div className="top-sec">
                    <Image
                      src={card.icon}
                      alt={card.title}
                      width={50}
                      height={70}
                    />
                    <h3>{card.title}</h3>
                  </div>

                  <p>{card.description}</p>

                  <Link href={card.link}>
                    Learn More
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                    >
                      <path
                        d="M15.7071 0.999999C15.7071 0.447715 15.2594 -2.87362e-07 14.7071 -5.40243e-07L5.70709 2.60547e-07C5.15481 -7.66277e-08 4.70709 0.447715 4.70709 1C4.70709 1.55228 5.15481 2 5.70709 2L13.7071 2L13.7071 10C13.7071 10.5523 14.1548 11 14.7071 11C15.2594 11 15.7071 10.5523 15.7071 10L15.7071 0.999999ZM0.707092 15L1.4142 15.7071L15.4142 1.70711L14.7071 1L14 0.292893L-1.44839e-05 14.2929L0.707092 15Z"
                        fill="#1CA7A6"
                      />
                    </svg>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* WINDOR ECO-SYSTEM SECTION */}
      <section className="eco-system-section py-8 md:py-12">
        <div className="container mx-auto flex flex-col items-center justify-center px-4 text-center">
          <h2 className="serve-title">WINDOR ECO-SYSTEM</h2>
          <div className="flex w-full items-center justify-center">
            <Image
              src="/images/windor-ecosystem_opt.png"
              width={900}
              height={482}
              alt="windor-ecosystem_opt"
              className="mx-auto block h-auto max-w-full object-contain"
            />
          </div>
        </div>
      </section>

      {/* WE HELP SECTION */}
      {(data?.we_help || data?.reliable_support || featureCards.length > 0) && (
        <section className="we-help-section">
          <div className="container">
            <div className="we-help-wrapper">
              <div className="we-help-left">
                {data?.we_help?.title && <h2>{data.we_help.title}</h2>}
                <CmsParagraphs text={data?.we_help?.description} />
                {data?.reliable_support?.title && (
                  <h2>{data.reliable_support.title}</h2>
                )}
                <CmsParagraphs text={data?.reliable_support?.description} />
              </div>

              {featureCards.length > 0 && (
                <div className="we-help-right">
                  {featureCards.map((card: any, idx: number) => {
                    const asset = featureAssets[idx % featureAssets.length];
                    const lowerTitle = (card?.title || "").toLowerCase();
                    const href = lowerTitle.includes("realtor")
                      ? "/realtors"
                      : lowerTitle.includes("manufacturer")
                        ? "/manufacturers"
                        : asset.link;

                    return (
                      <div key={card.id || idx} className="help-card">
                        <div className="help-card-icon">
                          <Image
                            src={asset.icon}
                            alt={card.title || asset.alt}
                            width={48}
                            height={48}
                          />
                        </div>
                        <div className="help-card-body">
                          {card.title && <h3>{card.title}</h3>}
                          <CmsParagraphs text={card.description} />
                          <Link href={href} className="help-card-link">
                            Learn More{" "}
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M3 11L11 3M11 3H4M11 3V10"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* PROPERTIES SECTION */}
      <section id="properties" className="properties-section">
        <div className="container">
          <h2 className="section-title">OUR PROPERTIES</h2>
          <div className="properties-section">
            <Link href="/login">
              <div className="property-row">
                <span className="property-title">VIEW PROPERTIES</span>
                <div className="property-image">
                  <Image
                    src="/images/view-property.png"
                    alt="View Properties"
                    width={384}
                    height={271}
                  />
                </div>
                <div className="property-arrow">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="29"
                    height="29"
                    viewBox="0 0 29 29"
                    fill="none"
                  >
                    <path
                      d="M28.7071 1C28.7071 0.447717 28.2594 2.09636e-06 27.7071 4.94784e-07L18.7071 -5.31252e-08C18.1548 9.58399e-07 17.7071 0.447716 17.7071 1C17.7071 1.55229 18.1548 2 18.7071 2L26.7071 2L26.7071 10C26.7071 10.5523 27.1548 11 27.7071 11C28.2594 11 28.7071 10.5523 28.7071 10L28.7071 1ZM0.707108 28L1.41421 28.7071L28.4142 1.70711L27.7071 1L27 0.292894L7.7486e-07 27.2929L0.707108 28Z"
                      fill="white"
                    />
                  </svg>
                </div>
              </div>
            </Link>

            <Link href="/login">
              <div className="property-row">
                <span className="property-title">RECORD YOUR UPGRADE WORK</span>
                <div className="property-image">
                  <Image
                    src="/images/view-property.png"
                    alt="Record Your Upgrade Work"
                    width={384}
                    height={271}
                  />
                </div>

                <div className="property-arrow">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="29"
                    height="29"
                    viewBox="0 0 29 29"
                    fill="none"
                  >
                    <path
                      d="M28.7071 1C28.7071 0.447717 28.2594 2.09636e-06 27.7071 4.94784e-07L18.7071 -5.31252e-08C18.1548 9.58399e-07 17.7071 0.447716 17.7071 1C17.7071 1.55229 18.1548 2 18.7071 2L26.7071 2L26.7071 10C26.7071 10.5523 27.1548 11 27.7071 11C28.2594 11 28.7071 10.5523 28.7071 10L28.7071 1ZM0.707108 28L1.41421 28.7071L28.4142 1.70711L27.7071 1L27 0.292894L7.7486e-07 27.2929L0.707108 28Z"
                      fill="white"
                    />
                  </svg>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
