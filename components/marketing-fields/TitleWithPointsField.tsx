"use client";

import React, { useState, useEffect } from "react";
import { RichTextInput } from "./RichTextInput";
import { RichTextArea } from "./RichTextArea";
import { CheckSquare, Plus, Trash2, ChevronUp, ChevronDown, ListOrdered, FileText, AlignLeft, Info } from "lucide-react";

export interface TitleWithPointsData {
  title?: string | null;
  subtitle?: string | null;
  description?: string | null;
  points_heading?: string | null;
  points?: string[];
  footer?: string | null;
  [key: string]: any;
}

export interface TitleWithPointsFieldProps {
  value: TitleWithPointsData;
  onChange: (val: TitleWithPointsData) => void;
  sectionName?: string;
  showSubtitleAndDescription?: boolean;
}

export function TitleWithPointsField({
  value,
  onChange,
  sectionName = "Title with Bullet Points Section",
  showSubtitleAndDescription = true,
}: TitleWithPointsFieldProps) {
  const points = value.points || [];
  const [pendingFocusIndex, setPendingFocusIndex] = useState<number | null>(null);

  useEffect(() => {
    if (pendingFocusIndex !== null && points.length > pendingFocusIndex) {
      const id = requestAnimationFrame(() => {
        setPendingFocusIndex(null);
      });
      return () => cancelAnimationFrame(id);
    }
  }, [pendingFocusIndex, points.length]);

  const handleFieldChange = (field: keyof TitleWithPointsData, val: any) => {
    onChange({ ...value, [field]: val });
  };

  const handleAddPoint = () => {
    const nextIndex = points.length;
    const updated = [...points, ""];
    setPendingFocusIndex(nextIndex);
    onChange({ ...value, points: updated });
  };

  const handleUpdatePoint = (index: number, text: string) => {
    const updated = [...points];
    updated[index] = text;
    onChange({ ...value, points: updated });
  };

  const handleDeletePoint = (index: number) => {
    const updated = points.filter((_, i) => i !== index);
    onChange({ ...value, points: updated });
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= points.length) return;

    const updated = [...points];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    onChange({ ...value, points: updated });
  };

  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5 shadow-xs space-y-5">
      {/* Top Header & Badge */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600 border border-teal-100">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">{sectionName}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-teal-50 text-teal-700 font-semibold border border-teal-100">
                Type: TITLE_WITH_POINTS
              </span>
              <span className="text-xs text-slate-400">
                {showSubtitleAndDescription
                  ? "• Heading, Subtitle, Description, List Points & Footer"
                  : "• Heading, List Points & Footer"}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddPoint}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" /> Add Bullet Point
        </button>
      </div>

      {/* 1. Main Header & Subtitle Block */}
      <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200/60">
          <FileText className="w-4 h-4 text-teal-600" />
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            {showSubtitleAndDescription ? "1. Section Header & Subtitle" : "1. Section Header"}
          </span>
        </div>

        <div className={`grid grid-cols-1 ${showSubtitleAndDescription ? "md:grid-cols-2" : ""} gap-4`}>
          <RichTextInput
            label="Section Main Title / Heading"
            placeholder="e.g. VERIFICATION SERVICES or WHAT WE DO"
            value={value.title || ""}
            onChange={(val) => handleFieldChange("title", val)}
          />

          {showSubtitleAndDescription && (
            <RichTextInput
              label="Subtitle / Tagline (Optional)"
              placeholder="e.g. Know the Work Was Done Right Without Guesswork"
              value={value.subtitle || ""}
              onChange={(val) => handleFieldChange("subtitle", val)}
            />
          )}
        </div>
      </div>

      {/* 2. Overview / Description Text Block (Services page only) */}
      {showSubtitleAndDescription && (
        <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3">
          <div className="flex items-center gap-2 pb-1 border-b border-slate-200/60">
            <AlignLeft className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              2. Overview / Description Paragraph (Optional)
            </span>
          </div>

          <RichTextArea
            label="Detailed Description Text"
            placeholder="e.g. Windor's verification services provide objective, photo-backed confirmation..."
            value={value.description || ""}
            onChange={(val) => handleFieldChange("description", val)}
            minHeight="80px"
          />
        </div>
      )}

      {/* Bullet Points List Block */}
      <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
          <div className="flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {showSubtitleAndDescription ? "3." : "2."} Unordered List &amp; Header ({points.length} Points)
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddPoint}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add Point
          </button>
        </div>

        {/* Optional Points List Heading */}
        <RichTextInput
          label="Points List Label / Header (Optional)"
          placeholder="e.g. WHAT THIS MEANS FOR YOU: or WHAT YOU GAIN:"
          value={value.points_heading || ""}
          onChange={(val) => handleFieldChange("points_heading", val)}
        />

        {/* Points Items */}
        <div className="space-y-3 pt-1">
          {points.length === 0 ? (
            <div className="text-center py-6 border border-dashed border-slate-300 rounded-xl bg-white text-slate-400 text-xs">
              No bullet points added yet. Click &quot;Add Point&quot; to add your first point.
            </div>
          ) : (
            points.map((pointText, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all shadow-xs group"
              >
                {/* Check Icon Badge */}
                <div className="p-1.5 mt-6 rounded-md bg-emerald-100 text-emerald-700 flex-shrink-0">
                  <CheckSquare className="w-4 h-4" />
                </div>

                {/* Point Input */}
                <div className="flex-1">
                  <RichTextInput
                    label={`Point #${idx + 1}`}
                    placeholder={`Enter point #${idx + 1} text...`}
                    value={pointText}
                    autoFocus={pendingFocusIndex === idx}
                    onChange={(val) => handleUpdatePoint(idx, val)}
                  />
                </div>

                {/* Actions (Move & Delete) */}
                <div className="flex items-center gap-1 mt-7">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, "up")}
                    title="Move Up"
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md disabled:opacity-20 transition-colors"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === points.length - 1}
                    onClick={() => handleMove(idx, "down")}
                    title="Move Down"
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md disabled:opacity-20 transition-colors"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePoint(idx)}
                    title="Delete Point"
                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 4. Footer Note Block */}
      <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3">
        <div className="flex items-center gap-2 pb-1 border-b border-slate-200/60">
          <Info className="w-4 h-4 text-amber-600" />
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            {showSubtitleAndDescription ? "4." : "3."} Footer Callout / Closing Note (Optional)
          </span>
        </div>

        <RichTextInput
          label="Footer Summary Note"
          placeholder="e.g. We don't rely on assumptions. We deliver verified proof."
          value={value.footer || ""}
          onChange={(val) => handleFieldChange("footer", val)}
        />
      </div>
    </div>
  );
}
