"use client";

import React, { useState } from "react";
import { CmsParagraphs, hasTextContent } from "./cms-helpers";

export interface FaqItem {
  q?: string;
  a?: string;
  question?: string;
  answer?: string;
}

export interface FaqTab {
  id: string;
  label: string;
}

interface FaqAccordionProps {
  title?: string;
  items: FaqItem[];
  defaultOpenIndex?: number | null;
  className?: string;
}

export function FaqAccordion({
  title,
  items,
  defaultOpenIndex = 0,
  className = "",
}: FaqAccordionProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(defaultOpenIndex);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const visibleItems = (items || []).filter(
    (faq) =>
      hasTextContent(faq?.question || faq?.q) ||
      hasTextContent(faq?.answer || faq?.a),
  );

  if (visibleItems.length === 0) return null;

  return (
    <div className={`faq ${className}`}>
      {title && (
        <h2>
          <center>{title}</center>
        </h2>
      )}
      {visibleItems.map((faq, index) => {
        const questionText = faq.question || faq.q || "";
        const answerText = faq.answer || faq.a || "";
        const isOpen = activeFaq === index;
        return (
          <div
            key={index}
            className={`faq-item ${isOpen ? "active" : ""}`}
            onClick={() => toggleFaq(index)}
          >
            <h3 className="faq-question">
              {questionText}
              <span className="faq-icon !transform-none" style={{ transform: "none" }}>
                {isOpen ? "−" : "+"}
              </span>
            </h3>
            <div className="faq-answer">
              <CmsParagraphs text={answerText} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface FaqTabsSectionProps {
  tabs: FaqTab[];
  faqContent: Record<string, FaqItem[]>;
}

export function FaqTabsSection({ tabs, faqContent }: FaqTabsSectionProps) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || "audience");
  const [openItems, setOpenItems] = useState<Record<string, number>>({
    audience: 0,
    inspectors: 0,
    realtors: 0,
    homeowners: 0,
    manufacturers: 0,
    insurance: 0,
  });

  const toggleItem = (tab: string, index: number) => {
    setOpenItems((prev) => ({
      ...prev,
      [tab]: prev[tab] === index ? -1 : index,
    }));
  };

  return (
    <>
      <div className="faq-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`faq-tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={`faq-tab-content ${activeTab === tab.id ? "active" : ""}`}
          id={tab.id}
        >
          <div className="accordion">
            {(faqContent[tab.id] || [])
              .filter(
                (item) =>
                  hasTextContent(item?.q || item?.question) ||
                  hasTextContent(item?.a || item?.answer),
              )
              .map((item, index) => {
              const question = item.q || item.question || "";
              const answer = item.a || item.answer || "";
              return (
                <div
                  key={index}
                  className={`accordion-item ${
                    openItems[tab.id] === index ? "active" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="accordion-header"
                    onClick={() => toggleItem(tab.id, index)}
                  >
                    <span>{question}</span>
                    <i className="arrow"></i>
                  </button>
                  <div className="accordion-body">
                    <CmsParagraphs text={answer} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}

export default FaqTabsSection;
