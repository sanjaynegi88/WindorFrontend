"use client";

import React from "react";
import { RichTextInput } from "./RichTextInput";
import { RichTextArea } from "./RichTextArea";
import { LayoutList } from "lucide-react";

export interface SectionHeaderData {
  tagline?: string;
  title: string;
  description?: string;
}

export interface SectionHeaderFieldProps {
  value: SectionHeaderData;
  onChange: (val: SectionHeaderData) => void;
  sectionName?: string;
}

export function SectionHeaderField({
  value,
  onChange,
  sectionName = "Section Header",
}: SectionHeaderFieldProps) {
  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
        <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
          <LayoutList className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-800">{sectionName}</h3>
          <p className="text-xs text-slate-500">Edit section tagline, main header, and lead paragraph.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <RichTextInput
          label="Section Tagline / Sub-header"
          placeholder="e.g. THE WINDOR STORY or OUR MISSION"
          value={value.tagline || ""}
          onChange={(tagline) => onChange({ ...value, tagline })}
        />

        <RichTextInput
          label="Main Section Title (h2)"
          placeholder="e.g. Empowering Property Documentation"
          value={value.title || ""}
          onChange={(title) => onChange({ ...value, title })}
        />

        <RichTextArea
          label="Section Description"
          placeholder="Enter lead paragraph description..."
          value={value.description || ""}
          onChange={(description) => onChange({ ...value, description })}
          minHeight="100px"
        />
      </div>
    </div>
  );
}
