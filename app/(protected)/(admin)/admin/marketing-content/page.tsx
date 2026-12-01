"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  DynamicSectionEditor,
  SectionPayload,
  CmsEditorHelpDialog,
} from "@/components/marketing-fields";
import {
  FileText,
  Eye,
  Code,
  Save,
  ArrowLeft,
  ChevronRight,
  Globe,
  HelpCircle,
  Briefcase,
  Info,
  Mail,
  Users,
  ShieldCheck,
  Building2,
  HardHat,
  Tag,
  Package,
  BookOpen,
  Layers,
  FolderTree,
  FolderOpen,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { toTitleCase } from "@/lib/utils";
import { getCmsPageContent, saveCmsPage } from "@/lib/actions";

type MenuCategory =
  | "Home"
  | "About Us"
  | "Services"
  | "We Serve"
  | "We Help"
  | "Resources"
  | "Contact Us";

interface MarketingPageConfig {
  id: string;
  name: string;
  category: MenuCategory;
  parentMenu?: string;
  parentSlug?: string;
  description: string;
  icon: React.ElementType;
}

export const MARKETING_PAGES: MarketingPageConfig[] = [
  // ==========================================
  // --- HOME (1 Page) ---
  // ==========================================
  {
    id: "home",
    name: "Home Page",
    category: "Home",
    parentMenu: "Main Navigation",
    description:
      "Hero banner, We Serve card list, We Help text block, and Feature cards.",
    icon: Globe,
  },
  // ==========================================
  // --- ABOUT US (1 Page) ---
  // ==========================================
  {
    id: "about-us",
    name: "About Us Page",
    category: "About Us",
    parentMenu: "Main Navigation",
    description: "The Windor story, services provided, approach, and staff network.",
    icon: Info,
  },
  {
    id: "career",
    name: "Career Page",
    category: "About Us",
    parentMenu: "Main Navigation",
    description: "Hero banner, Working With Us pillars, and Our Open Roles job list.",
    icon: Briefcase,
  },
  // ==========================================
  // --- CONTACT US (1 Page) ---
  // ==========================================
  {
    id: "contact",
    name: "Contact Us Page",
    category: "Contact Us",
    parentMenu: "Main Navigation",
    description: "Contact information and page header text.",
    icon: Mail,
  },
  // ==========================================
  // --- SERVICES (4 Pages) ---
  // ==========================================
  {
    id: "services",
    name: "Services Main Page",
    category: "Services",
    parentMenu: "Services Main",
    description: "Verification, reporting, and documentation service overview.",
    icon: Briefcase,
  },
  {
    id: "documentation",
    name: "Documentation",
    category: "Services",
    parentMenu: "Services Sub-menu",
    parentSlug: "services",
    description:
      "Property records, upload guides, and document storage details.",
    icon: BookOpen,
  },
  {
    id: "verification",
    name: "Verification",
    category: "Services",
    parentMenu: "Services Sub-menu",
    parentSlug: "services",
    description:
      "On-site verification, installation checks, and inspector audit logs.",
    icon: ShieldCheck,
  },
  {
    id: "reporting",
    name: "Reporting Services",
    category: "Services",
    parentMenu: "Services Sub-menu",
    parentSlug: "services",
    description: "Comprehensive PDF property reporting and audit history.",
    icon: FileText,
  },
  // ==========================================
  // --- WE SERVE (4 Pages) ---
  // ==========================================
  {
    id: "we_serve_home_owner",
    name: "Home Owners",
    category: "We Serve",
    parentMenu: "We Serve Sub-menu",
    description:
      "Property upgrade records, permit history, and owner verification tools.",
    icon: Users,
  },
  {
    id: "we_serve_insurance_companies",
    name: "Insurance Companies",
    category: "We Serve",
    parentMenu: "We Serve Sub-menu",
    description:
      "Risk assessment, verified installation data, and policy audit support.",
    icon: Building2,
  },
  {
    id: "we_serve_city_inspectors",
    name: "City Inspectors",
    category: "We Serve",
    parentMenu: "We Serve Sub-menu",
    description:
      "Permit verification, inspector logs, and code compliance records.",
    icon: ShieldCheck,
  },
  {
    id: "we_serve_contractors",
    name: "Contractors",
    category: "We Serve",
    parentMenu: "We Serve Sub-menu",
    description:
      "Contractor project logging, installation proofs, and client handoffs.",
    icon: HardHat,
  },
  // ==========================================
  // --- WE HELP (3 Pages) ---
  // ==========================================
  {
    id: "we_help_realtor",
    name: "Realtors",
    category: "We Help",
    parentMenu: "We Help Sub-menu",
    description:
      "Property transparency, pre-sale inspection reports, and closing confidence.",
    icon: Tag,
  },
  {
    id: "we_help_distributer",
    name: "Distributors",
    category: "We Help",
    parentMenu: "We Help Sub-menu",
    description:
      "Product tracking, wholesale verification, and distributor network data.",
    icon: Package,
  },
  {
    id: "we_help_manufacturer",
    name: "Manufacturers",
    category: "We Help",
    parentMenu: "We Help Sub-menu",
    description:
      "Warranty validation, product tracking, and installation quality control.",
    icon: Layers,
  },
  // ==========================================
  // --- RESOURCES (2 Pages) ---
  // ==========================================
  {
    id: "resources",
    name: "Resources Main Page",
    category: "Resources",
    parentMenu: "Resources Main",
    description:
      "Resource overview, articles, and property documentation guides.",
    icon: FolderOpen,
  },
  {
    id: "resources_faqs",
    name: "FAQs",
    category: "Resources",
    parentMenu: "Resources Sub-menu",
    description:
      "Frequently asked questions organized by audience and role tabs.",
    icon: HelpCircle,
  },
];

const CATEGORIES: {
  key: "ALL" | MenuCategory;
  label: string;
  icon: React.ElementType;
}[] = [
  { key: "ALL", label: "All Pages", icon: FolderTree },
  { key: "Home", label: "Home", icon: Globe },
  { key: "About Us", label: "About Us", icon: Info },
  { key: "Services", label: "Services", icon: Briefcase },
  { key: "We Serve", label: "We Serve", icon: Users },
  { key: "We Help", label: "We Help", icon: Tag },
  { key: "Resources", label: "Resources", icon: BookOpen },
  { key: "Contact Us", label: "Contact Us", icon: Mail },
];

export default function MarketingContentAdminPage() {
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<
    "ALL" | MenuCategory
  >("ALL");
  const [pageDataMap, setPageDataMap] = useState<
    Record<string, Record<string, SectionPayload>>
  >({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isEmptyData, setIsEmptyData] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<"fields" | "json">("fields");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const selectedPage = MARKETING_PAGES.find((p) => p.id === selectedPageId);
  const currentSectionsData = selectedPageId
    ? pageDataMap[selectedPageId] || {}
    : {};
  const hasSections = Object.keys(currentSectionsData).length > 0;

  const fetchPageContent = useCallback(async (pageId: string) => {
    setIsLoading(true);
    setLoadError(null);
    setIsEmptyData(false);

    const currentPage = MARKETING_PAGES.find((p) => p.id === pageId);
    const parentParam = currentPage?.parentSlug;

    try {
      const res = await getCmsPageContent(pageId, parentParam);

      if (!res.success) {
        setLoadError(
          res.message || "Failed to load CMS content from the API.",
        );
        setIsLoading(false);
        return;
      }

      const sections = res.data?.data;
      if (!sections || typeof sections !== "object" || Object.keys(sections).length === 0) {
        setIsEmptyData(true);
        setPageDataMap((prev) => {
          const next = { ...prev };
          delete next[pageId];
          return next;
        });
        setIsLoading(false);
        return;
      }

      setPageDataMap((prev) => ({
        ...prev,
        [pageId]: sections,
      }));
      setIsLoading(false);
    } catch (err: any) {
      setLoadError(
        err?.message || "An unexpected error occurred while loading CMS content.",
      );
      setIsLoading(false);
    }
  }, []);

  // Fetch live CMS section content from NestJS API when a page is selected
  useEffect(() => {
    if (!selectedPageId) {
      setLoadError(null);
      setIsEmptyData(false);
      return;
    }

    fetchPageContent(selectedPageId);
  }, [selectedPageId, fetchPageContent]);

  const handleUpdateSection = (
    sectionKey: string,
    updatedSection: SectionPayload,
  ) => {
    if (!selectedPageId) return;
    setPageDataMap((prev) => ({
      ...prev,
      [selectedPageId]: {
        ...prev[selectedPageId],
        [sectionKey]: updatedSection,
      },
    }));
  };

  const handleSave = async () => {
    if (!selectedPageId || !hasSections) return;
    setIsSaving(true);

    const currentPage = MARKETING_PAGES.find((p) => p.id === selectedPageId);
    const parentParam = currentPage?.parentSlug;

    const sections = pageDataMap[selectedPageId] || {};
    const payload = {
      page_slug: selectedPageId,
      parent: parentParam,
      sections,
    };

    console.log("[MarketingContent] Saving CMS page:", {
      selectedPageId,
      selectedPage,
      currentPage,
      parentParam,
      payload,
    });

    const res = await saveCmsPage(payload);
    console.log("[MarketingContent] saveCmsPage response:", res);

    setIsSaving(false);

    if (res.success) {
      toast.success(
        res.data?.message ||
          `Saved changes for ${toTitleCase(selectedPage?.name || "Marketing Page")}!`,
      );
    } else {
      toast.error(res.message || "Failed to save CMS page.");
    }
  };

  // Group pages by category for structured UI view
  const filteredPages =
    selectedCategory === "ALL"
      ? MARKETING_PAGES
      : MARKETING_PAGES.filter((p) => p.category === selectedCategory);

  const groupedCategories: MenuCategory[] = [
    "Home",
    "About Us",
    "Services",
    "We Serve",
    "We Help",
    "Resources",
    "Contact Us",
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 p-6 md:p-10 font-asap">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Page Top Header - Sticky so user can save anytime without scrolling up */}
        <div className="sticky top-[72px] md:top-[120px] z-40 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 backdrop-blur-md p-4 md:p-6 rounded-2xl border border-slate-200/90 shadow-md transition-all">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-3 rounded-xl bg-[#1CA7A6]/10 text-[#1CA7A6] shrink-0">
              {selectedPage ? (
                <selectedPage.icon className="w-6 h-6" />
              ) : (
                <FileText className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg md:text-xl font-bold text-slate-800">
                  Marketing Pages Content Manager
                </h1>
                {selectedPage && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#1CA7A6] text-white shadow-xs">
                    <selectedPage.icon className="w-3.5 h-3.5" />
                    {toTitleCase(selectedPage.name)}
                  </span>
                )}
              </div>
              <p className="text-xs md:text-sm text-slate-500 mt-0.5">
                {selectedPage ? (
                  <span className="inline-flex items-center gap-1.5 flex-wrap text-xs">
                    <span className="text-slate-400 font-medium">Currently Editing:</span>
                    <span className="font-semibold text-slate-700">
                      {selectedPage.category}
                      {selectedPage.parentMenu ? ` › ${selectedPage.parentMenu}` : ""} ›{" "}
                      {toTitleCase(selectedPage.name)}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      slug: {selectedPageId}
                    </span>
                  </span>
                ) : (
                  "Select any main menu or sub-menu page to edit titles, descriptions, cards, and FAQs dynamically."
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <CmsEditorHelpDialog />

            {selectedPageId && (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedPageId(null)}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Change Page
                </button>

                <div className="flex bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setActiveTab("fields")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      activeTab === "fields"
                        ? "bg-white text-[#1CA7A6] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" /> Form Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("json")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      activeTab === "json"
                        ? "bg-white text-[#1CA7A6] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Code className="w-3.5 h-3.5" /> API JSON Preview
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving || isLoading || !hasSections}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-[#1CA7A6] text-white hover:bg-[#1CA7A6]/90 transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Save Page
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* STEP 1: PAGE SELECTION STEP */}
        {!selectedPageId ? (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h2 className="text-lg font-bold text-slate-800">
                Select a Marketing Page to Edit
              </h2>
              <p className="text-xs text-slate-500">
                Pages are organized matching the main header navigation and
                sub-menus.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {CATEGORIES.map((cat) => {
                const IconComp = cat.icon;
                const count =
                  cat.key === "ALL"
                    ? MARKETING_PAGES.length
                    : MARKETING_PAGES.filter((p) => p.category === cat.key)
                        .length;
                const isSelected = selectedCategory === cat.key;

                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#1CA7A6] text-white shadow-xs"
                        : "bg-white text-slate-600 border border-slate-200 hover:border-[#1CA7A6] hover:text-[#1CA7A6]"
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                    <span>{cat.label}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Grouped Pages Layout */}
            <div className="space-y-8">
              {groupedCategories
                .filter(
                  (cat) =>
                    selectedCategory === "ALL" || selectedCategory === cat,
                )
                .map((categoryName) => {
                  const pagesInCat = filteredPages.filter(
                    (p) => p.category === categoryName,
                  );
                  if (pagesInCat.length === 0) return null;

                  return (
                    <div key={categoryName} className="space-y-4">
                      {/* Section Header */}
                      <div className="flex items-center gap-3 pb-2 border-b border-slate-200">
                        <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                          {categoryName === "Home" && (
                            <Globe className="w-4 h-4 text-[#1CA7A6]" />
                          )}
                          {categoryName === "About Us" && (
                            <Info className="w-4 h-4 text-[#1CA7A6]" />
                          )}
                          {categoryName === "Services" && (
                            <Briefcase className="w-4 h-4 text-[#1CA7A6]" />
                          )}
                          {categoryName === "We Serve" && (
                            <Users className="w-4 h-4 text-[#1CA7A6]" />
                          )}
                          {categoryName === "We Help" && (
                            <Tag className="w-4 h-4 text-[#1CA7A6]" />
                          )}
                          {categoryName === "Resources" && (
                            <BookOpen className="w-4 h-4 text-[#1CA7A6]" />
                          )}
                          {categoryName === "Contact Us" && (
                            <Mail className="w-4 h-4 text-[#1CA7A6]" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                            {categoryName}
                          </h3>
                          <p className="text-[11px] text-slate-400">
                            {categoryName === "Home" ||
                            categoryName === "About Us" ||
                            categoryName === "Contact Us"
                              ? "Direct link in website navigation bar"
                              : `Dropdown menu in website navigation bar`}
                          </p>
                        </div>
                        <span className="ml-auto text-xs font-mono font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                          {pagesInCat.length}{" "}
                          {pagesInCat.length === 1 ? "page" : "pages"}
                        </span>
                      </div>

                      {/* Cards Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {pagesInCat.map((page) => {
                          const IconComp = page.icon;

                          return (
                            <div
                              key={page.id}
                              onClick={() => setSelectedPageId(page.id)}
                              className={`bg-white rounded-2xl p-6 shadow-xs hover:shadow-md transition-all cursor-pointer group space-y-4 relative overflow-hidden flex flex-col justify-between border ${
                                selectedPageId === page.id
                                  ? "border-[#1CA7A6] ring-2 ring-[#1CA7A6] bg-teal-50/20"
                                  : "border-slate-200 hover:border-[#1CA7A6]"
                              }`}
                            >
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <div className="p-3 rounded-xl bg-[#1CA7A6]/10 text-[#1CA7A6] group-hover:scale-110 transition-transform">
                                    <IconComp className="w-6 h-6" />
                                  </div>
                                  {page.parentMenu && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-teal-50 text-[#1CA7A6] border border-teal-100">
                                      {page.parentMenu}
                                    </span>
                                  )}
                                </div>

                                <div>
                                  <h4 className="text-base font-bold text-slate-800 group-hover:text-[#1CA7A6] transition-colors">
                                    {toTitleCase(page.name)}
                                  </h4>
                                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                    {page.description}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-semibold text-[#1CA7A6]">
                                <span>Edit Page Sections</span>
                                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        ) : (
          /* STEP 2: DYNAMIC FORM EDITOR FOR SELECTED PAGE */
          <div className="space-y-6">
            {/* Active Selected Page Header Banner */}
            <div className="flex items-center justify-between bg-gradient-to-r from-slate-900 to-slate-800 text-white p-4 rounded-xl shadow-xs">
              <div className="flex items-center gap-3">
                {selectedPage && (
                  <selectedPage.icon className="w-5 h-5 text-[#1CA7A6]" />
                )}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-400">
                    {selectedPage?.category}{" "}
                    {selectedPage?.parentMenu
                      ? `› ${selectedPage.parentMenu}`
                      : ""}{" "}
                    ›
                  </span>
                  <span className="text-xs md:text-sm font-bold text-white bg-[#1CA7A6] px-3 py-1 rounded-lg shadow-xs border border-[#1CA7A6]/40 inline-flex items-center gap-1.5">
                    {selectedPage && <selectedPage.icon className="w-3.5 h-3.5 text-white" />}
                    {toTitleCase(selectedPage?.name)}
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700 hidden md:inline">
                  (slug: {selectedPageId})
                </span>
              </div>
              {isLoading && (
                <span className="text-xs text-slate-300">
                  Fetching Live Data...
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200 space-y-3">
                <Loader2 className="w-8 h-8 text-[#1CA7A6] animate-spin" />
                <span className="text-xs font-semibold text-slate-600">
                  Loading section data from server...
                </span>
              </div>
            ) : loadError ? (
              <div className="flex flex-col items-center justify-center p-10 bg-white rounded-2xl border border-red-200 space-y-3 text-center">
                <div className="p-3 rounded-full bg-red-50 text-red-600">
                  <AlertTriangle className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">
                  Unable to Load CMS Data from API
                </h3>
                <p className="text-xs text-red-600 max-w-md">{loadError}</p>
                <button
                  type="button"
                  onClick={() => fetchPageContent(selectedPageId)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-[#1CA7A6] text-white hover:bg-[#1CA7A6]/90 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Retry
                </button>
              </div>
            ) : isEmptyData || !hasSections ? (
              <div className="flex flex-col items-center justify-center p-10 bg-white rounded-2xl border border-amber-200 space-y-3 text-center">
                <div className="p-3 rounded-full bg-amber-50 text-amber-600">
                  <AlertTriangle className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">
                  API Returned No CMS Sections
                </h3>
                <p className="text-xs text-slate-600 max-w-md">
                  No content sections were returned by the API for{" "}
                  <code className="px-1.5 py-0.5 rounded bg-slate-100 font-mono">
                    {selectedPageId}
                  </code>
                  . Verify this page exists in the CMS database.
                </p>
                <button
                  type="button"
                  onClick={() => fetchPageContent(selectedPageId)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 text-white hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh from API
                </button>
              </div>
            ) : activeTab === "fields" ? (
              <div className="space-y-6">
                {Object.entries(currentSectionsData).map(
                  ([sectionKey, sectionPayload]) => (
                    <DynamicSectionEditor
                      key={`${selectedPageId}-${sectionKey}`}
                      sectionKey={sectionKey}
                      sectionData={sectionPayload}
                      onChange={(updatedData) =>
                        handleUpdateSection(sectionKey, updatedData)
                      }
                    />
                  ),
                )}
              </div>
            ) : (
              <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl border border-slate-800 shadow-xl overflow-x-auto">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                  <span className="text-xs font-mono text-[#1CA7A6]">
                    API PAYLOAD SCHEMATIC FOR PAGE: &quot;{selectedPageId}&quot;
                  </span>
                  <span className="text-xs text-slate-400">
                    Matches API schema (type, title, description, items)
                  </span>
                </div>
                <pre className="text-xs font-mono leading-relaxed">
                  {JSON.stringify(
                    {
                      success: true,
                      page: selectedPageId,
                      category: selectedPage?.category,
                      data: currentSectionsData,
                    },
                    null,
                    2,
                  )}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
