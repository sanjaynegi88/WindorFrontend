"use client";

import React, { useState, useEffect } from "react";
import { RichTextInput } from "./RichTextInput";
import { RichTextArea } from "./RichTextArea";
import { ParagraphBlockEditor } from "./ParagraphBlockEditor";
import { QASectionField } from "./QASectionField";
import { StatItemField } from "./StatItemField";
import { TitleWithPointsField } from "./TitleWithPointsField";
import { Layers, CornerDownRight } from "lucide-react";
import { toTitleCase } from "@/lib/utils";

export interface CardListItem {
  id: string;
  title: string;
  description: string;
}

export interface JobListItem {
  id: string;
  category: string;
  title: string;
  job_type: string;
  salary_range: string;
  location: string;
}

export interface SectionPayload {
  type?: "TEXT_BLOCK" | "CARD_LIST" | "FAQ_LIST" | "STAT_LIST" | "TITLE_WITH_POINTS" | "JOB_LIST" | string;
  title?: string | null;
  subtitle?: string | null;
  description?: string | null;
  contact_email?: string | null;
  points_heading?: string | null;
  items?: any[];
  categories?: any[];
  stats?: any[];
  points?: string[];
  footer?: string | null;
  [key: string]: any;
}

export interface DynamicSectionEditorProps {
  pageId?: string;
  sectionKey: string;
  sectionData: SectionPayload;
  onChange: (updatedData: SectionPayload) => void;
  parentPath?: string;
}

export function DynamicSectionEditor({
  pageId,
  sectionKey,
  sectionData,
  onChange,
  parentPath,
}: DynamicSectionEditorProps) {
  const type =
    sectionData?.type ||
    (Array.isArray(sectionData?.points) ? "TITLE_WITH_POINTS" : "TEXT_BLOCK");
  const formattedSectionName = toTitleCase(sectionKey);
  const currentPath = parentPath ? `${parentPath} › ${formattedSectionName}` : formattedSectionName;

  // Helper to detect nested sub-sections (e.g. reporting_services, verification_services inside core_services)
  const nestedKeys = Object.keys(sectionData || {}).filter((key) => {
    const val = sectionData[key];
    return (
      val &&
      typeof val === "object" &&
      !Array.isArray(val) &&
      !["items", "categories", "stats"].includes(key) &&
      (val.type || val.points || val.title || val.description || val.subtitle)
    );
  });

  const renderNestedEditors = () => {
    if (nestedKeys.length === 0) return null;

    return (
      <div className="space-y-5 pt-4 mt-5 border-t-2 border-dashed border-teal-200/60 bg-teal-50/20 p-4 rounded-xl">
        <div className="flex items-center gap-2">
          <CornerDownRight className="w-4 h-4 text-teal-600" />
          <label className="block text-xs font-bold text-teal-800 uppercase tracking-wider">
            Sub-Sections of {formattedSectionName}
          </label>
        </div>
        {nestedKeys.map((subKey) => (
          <DynamicSectionEditor
            key={subKey}
            pageId={pageId}
            sectionKey={subKey}
            sectionData={sectionData[subKey]}
            parentPath={currentPath}
            onChange={(updatedSub) =>
              onChange({
                ...sectionData,
                [subKey]: updatedSub,
              })
            }
          />
        ))}
      </div>
    );
  };

  const isMultiParagraph =
    Boolean(sectionData?.description && sectionData.description.includes("\n")) ||
    sectionKey === "windor_story" ||
    sectionKey === "our_approach" ||
    sectionKey.toLowerCase().includes("story");

  const [useBlockEditor, setUseBlockEditor] = useState<boolean>(isMultiParagraph);

  useEffect(() => {
    setUseBlockEditor(isMultiParagraph);
    // Only reset mode automatically when switching to a different section key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionKey]);

  // Handle TEXT_BLOCK (Title + Description)
  if (type === "TEXT_BLOCK") {
    return (
      <div className="border border-slate-200 rounded-xl bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-teal-50 text-[#1CA7A6]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-800">
                {currentPath} Section
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                  Type: TEXT_BLOCK
                </span>
                {isMultiParagraph && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-50 text-[#1CA7A6] font-bold border border-teal-100">
                    Multi-Paragraph Story
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setUseBlockEditor(!useBlockEditor)}
            className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 hover:border-[#1CA7A6] text-slate-600 hover:text-[#1CA7A6] bg-slate-50 transition-colors"
          >
            {useBlockEditor
              ? "Switch to Single Editor"
              : "Switch to Paragraph Blocks"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <RichTextInput
            label="Title"
            placeholder="Enter section title..."
            value={sectionData.title || ""}
            onChange={(title) => onChange({ ...sectionData, title })}
          />

          {useBlockEditor ? (
            <ParagraphBlockEditor
              label="Story & Description Content"
              placeholder="Enter section description or paragraph content..."
              value={sectionData.description || ""}
              onChange={(description) =>
                onChange({ ...sectionData, description })
              }
            />
          ) : (
            <RichTextArea
              label="Description"
              placeholder="Enter section description..."
              value={sectionData.description || ""}
              onChange={(description) =>
                onChange({ ...sectionData, description })
              }
              minHeight="100px"
            />
          )}
        </div>

        {renderNestedEditors()}
      </div>
    );
  }

  // Handle CARD_LIST (Fixed rows, text edits only)
  if (type === "JOB_LIST") {
    const jobItems: JobListItem[] = Array.isArray(sectionData?.items)
      ? (sectionData.items as JobListItem[])
      : [];

    const handleAddRole = () => {
      const next: JobListItem = {
        id: `role_${Date.now()}`,
        category: "Open Roles",
        title: "",
        job_type: "Full Time",
        salary_range: "",
        location: "",
      };
      onChange({ ...sectionData, items: [...jobItems, next] });
    };

    const handleUpdateRole = (
      index: number,
      field: keyof JobListItem,
      value: string
    ) => {
      const updated = jobItems.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      );
      onChange({ ...sectionData, items: updated });
    };

    const handleRemoveRole = (index: number) => {
      const updated = jobItems.filter((_, i) => i !== index);
      onChange({ ...sectionData, items: updated });
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <RichTextInput
            label="Section Title"
            value={sectionData?.title ?? ""}
            onChange={(val) => onChange({ ...sectionData, title: val })}
          />
          <RichTextInput
            label="Contact Email"
            value={sectionData?.contact_email ?? ""}
            onChange={(val) => onChange({ ...sectionData, contact_email: val })}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Open Roles ({jobItems.length})
            </label>
            <button
              type="button"
              onClick={handleAddRole}
              className="px-3 py-1.5 text-xs font-medium rounded-md bg-teal-600 text-white hover:bg-teal-700"
            >
              + Add Role
            </button>
          </div>

          {jobItems.map((role, idx) => (
            <div
              key={role.id || idx}
              className="p-4 border rounded-lg bg-slate-50/70 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Role #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveRole(idx)}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Job Title (e.g. INSURANCE ADVISOR)"
                  value={role.title || ""}
                  onChange={(e) =>
                    handleUpdateRole(idx, "title", e.target.value)
                  }
                  className="px-3 py-2 text-sm border rounded-md bg-white"
                />
                <input
                  type="text"
                  placeholder="Category (e.g. Open Roles)"
                  value={role.category || ""}
                  onChange={(e) =>
                    handleUpdateRole(idx, "category", e.target.value)
                  }
                  className="px-3 py-2 text-sm border rounded-md bg-white"
                />
                <input
                  type="text"
                  placeholder="Job Type (e.g. Full Time)"
                  value={role.job_type || ""}
                  onChange={(e) =>
                    handleUpdateRole(idx, "job_type", e.target.value)
                  }
                  className="px-3 py-2 text-sm border rounded-md bg-white"
                />
                <input
                  type="text"
                  placeholder="Salary Range (e.g. $500k - $600k)"
                  value={role.salary_range || ""}
                  onChange={(e) =>
                    handleUpdateRole(idx, "salary_range", e.target.value)
                  }
                  className="px-3 py-2 text-sm border rounded-md bg-white"
                />
                <input
                  type="text"
                  placeholder="Location (e.g. Boston United State)"
                  value={role.location || ""}
                  onChange={(e) =>
                    handleUpdateRole(idx, "location", e.target.value)
                  }
                  className="px-3 py-2 text-sm border rounded-md bg-white sm:col-span-2"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "CARD_LIST") {
    const items = sectionData.items || [];

    const handleUpdateItem = (index: number, updatedFields: Partial<CardListItem>) => {
      const updatedItems = [...items];
      updatedItems[index] = { ...updatedItems[index], ...updatedFields };
      onChange({ ...sectionData, items: updatedItems });
    };

    return (
      <div className="border border-slate-200 rounded-xl bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-800">
                {currentPath} Section
              </h3>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                  Type: CARD_LIST
                </span>
                {sectionData.max_items != null && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                    Fixed Layout ({items.length}/{sectionData.max_items} cards)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Optional Section Title */}
        {sectionData.title !== undefined && (
          <RichTextInput
            label="Section Header Title (Optional)"
            placeholder="Enter section title..."
            value={sectionData.title || ""}
            onChange={(title) => onChange({ ...sectionData, title })}
          />
        )}

        {/* Optional Section Description */}
        {sectionData.description !== undefined && (
          <RichTextArea
            label="Section Description (Optional)"
            placeholder="Enter description..."
            value={sectionData.description || ""}
            onChange={(description) => onChange({ ...sectionData, description })}
            minHeight="70px"
          />
        )}

        {/* List of Card Items */}
        <div className="space-y-4 pt-2">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
            Card Items ({items.length})
          </label>

          {items.map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
            >
              <div className="border-b border-slate-200/80 pb-2">
                <span className="text-xs font-bold text-indigo-700">
                  Card Item #{idx + 1}
                </span>
              </div>

              <RichTextInput
                label="Card Title"
                placeholder="Card title..."
                value={item.title || ""}
                onChange={(val) => handleUpdateItem(idx, { title: val })}
              />

              <RichTextArea
                label="Card Description"
                placeholder="Card description..."
                value={item.description || ""}
                onChange={(val) => handleUpdateItem(idx, { description: val })}
                minHeight="70px"
              />
            </div>
          ))}
        </div>

        {renderNestedEditors()}
      </div>
    );
  }

  // Handle FAQ_LIST (Q&A lists)
  if (type === "FAQ_LIST") {
    return (
      <div className="space-y-4">
        <QASectionField
          value={{
            title: sectionData.title || `${formattedSectionName} FAQ`,
            categories: sectionData.categories || [],
          }}
          onChange={(val) => onChange({ ...sectionData, ...val })}
        />
        {renderNestedEditors()}
      </div>
    );
  }

  // Handle STAT_LIST (Stats lists)
  if (type === "STAT_LIST") {
    return (
      <div className="space-y-4">
        <StatItemField
          value={{
            title: sectionData.title || formattedSectionName,
            stats: sectionData.stats || [],
          }}
          onChange={(val) => onChange({ ...sectionData, ...val })}
        />
        {renderNestedEditors()}
      </div>
    );
  }

  // Handle TITLE_WITH_POINTS (Heading + Subtitle + Description + Points + Footer)
  if (type === "TITLE_WITH_POINTS") {
    return (
      <div className="space-y-4">
        <TitleWithPointsField
          sectionName={`${currentPath} Section`}
          value={sectionData}
          showSubtitleAndDescription={pageId === "services"}
          onChange={(val) => onChange({ ...sectionData, ...val })}
        />
        {renderNestedEditors()}
      </div>
    );
  }

  // Fallback default renderer
  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5 shadow-xs space-y-3">
      <h3 className="text-sm font-semibold text-slate-800">
        {currentPath} (Custom Section)
      </h3>
      {sectionData.title !== undefined && (
        <RichTextInput
          label="Title"
          value={sectionData.title || ""}
          onChange={(title) => onChange({ ...sectionData, title })}
        />
      )}
      {sectionData.description !== undefined && (
        <RichTextArea
          label="Description"
          value={sectionData.description || ""}
          onChange={(description) => onChange({ ...sectionData, description })}
        />
      )}
      {renderNestedEditors()}
    </div>
  );
}
