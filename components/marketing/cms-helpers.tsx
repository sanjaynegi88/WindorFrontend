"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

/**
 * Returns true if the CMS API response contains at least one section.
 */
export function hasCmsData(initialData: any): boolean {
  const data = initialData?.data;
  return Boolean(
    data && typeof data === "object" && Object.keys(data).length > 0,
  );
}

/**
 * Returns true if a string contains visible text (ignoring whitespace and empty HTML tags).
 */
export function hasTextContent(val?: unknown): val is string {
  if (typeof val !== "string") return false;
  const stripped = val
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .trim();
  return stripped.length > 0;
}

/**
 * Filters out null, undefined, or empty/whitespace-only entries from a points array.
 */
export function filterNonEmptyPoints(points?: unknown): string[] {
  if (!Array.isArray(points)) return [];
  return points.filter((p): p is string => hasTextContent(p));
}

/**
 * Filters out null or completely empty card/FAQ items from a CARD_LIST array.
 */
export function filterNonEmptyCards<T extends Record<string, any>>(
  items?: unknown,
): T[] {
  if (!Array.isArray(items)) return [];
  return items.filter((item): item is T => {
    if (!item || typeof item !== "object") return false;
    return (
      hasTextContent(item.title) ||
      hasTextContent(item.description) ||
      hasTextContent(item.question) ||
      hasTextContent(item.answer) ||
      hasTextContent(item.q) ||
      hasTextContent(item.a)
    );
  });
}

/**
 * Splits a CMS description string by blank lines (\n\n) into trimmed non-empty paragraphs.
 */
export function splitCmsParagraphs(text?: string | null): string[] {
  if (!text || typeof text !== "string") return [];
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

interface CmsParagraphsProps {
  text?: string | null;
  className?: string;
  firstClassName?: string;
  restClassName?: string;
}

/**
 * Renders every paragraph in a CMS text block without dropping extra paragraphs.
 */
export function CmsParagraphs({
  text,
  className,
  firstClassName,
  restClassName,
}: CmsParagraphsProps) {
  const paragraphs = splitCmsParagraphs(text);
  if (paragraphs.length === 0) return null;

  return (
    <>
      {paragraphs.map((p, idx) => (
        <p
          key={idx}
          className={
            idx === 0
              ? (firstClassName ?? className)
              : (restClassName ?? className)
          }
        >
          {p}
        </p>
      ))}
    </>
  );
}

export interface ParsedProblemSolutionItem {
  num: number;
  question: string;
  problem: string | null;
  solution: string | null;
  rawDescription: string | null;
}

/**
 * Parses CMS CARD_LIST items for Problem / Solution sections into structured blocks.
 * Supports "The Problem: ... Our Solution: ..." format as well as multi-paragraph or plain text.
 */
export function parseProblemSolutionItems(
  items?: any[],
): ParsedProblemSolutionItem[] {
  const validItems = filterNonEmptyCards(items);
  if (validItems.length === 0) return [];

  return validItems.map((item, idx) => {
    const desc = (item?.description || "").trim();
    const problemMatch = desc.match(
      /The Problem:\s*([\s\S]*?)(?=Our Solution:|$)/i,
    );
    const solutionMatch = desc.match(/Our Solution:\s*([\s\S]*)$/i);

    if (problemMatch || solutionMatch) {
      return {
        num: idx + 1,
        question: item?.title || "",
        problem: problemMatch ? problemMatch[1].trim() : null,
        solution: solutionMatch ? solutionMatch[1].trim() : null,
        rawDescription: null,
      };
    }

    const parts = splitCmsParagraphs(desc);
    if (parts.length >= 2) {
      return {
        num: idx + 1,
        question: item?.title || "",
        problem: parts[0],
        solution: parts.slice(1).join("\n\n"),
        rawDescription: null,
      };
    }

    return {
      num: idx + 1,
      question: item?.title || "",
      problem: null,
      solution: null,
      rawDescription: desc || null,
    };
  });
}

interface CmsUnavailableStateProps {
  pageName?: string;
}

/**
 * Displayed when the CMS API returns an error or empty data for a marketing page,
 * avoiding stale hardcoded fallback copy.
 */
export function CmsUnavailableState({ pageName }: CmsUnavailableStateProps) {
  return (
    <main className="pt-40 pb-20 px-4">
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-xs space-y-4">
        <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-[#1f2a44]">
          {pageName
            ? `${pageName} — Content Unavailable`
            : "Content Unavailable"}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          We couldn&apos;t load this page&apos;s content right now. Please
          refresh the page or try again shortly.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn primary cursor-pointer"
          >
            Refresh Page
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-md border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
