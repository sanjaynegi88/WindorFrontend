"use client";

import React from "react";
import { RichTextInput } from "./RichTextInput";
import { RichTextArea } from "./RichTextArea";
import { Heading } from "lucide-react";

export interface PageBannerData {
  breadcrumb?: string;
  title: string;
  description: string;
}

export interface PageBannerHeaderFieldProps {
  value: PageBannerData;
  onChange: (val: PageBannerData) => void;
  titleLabel?: string;
}

export function PageBannerHeaderField({
  value,
  onChange,
  titleLabel = "Page Banner Section",
}: PageBannerHeaderFieldProps) {
  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
        <div className="p-2 rounded-lg bg-[#1CA7A6]/10 text-[#1CA7A6]">
          <Heading className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-800">{titleLabel}</h3>
          <p className="text-xs text-slate-500">Edit the top banner title, breadcrumbs, and subtitle text.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <RichTextInput
          label="Breadcrumb Text"
          placeholder="e.g. HOME › ABOUT US"
          value={value.breadcrumb || ""}
          onChange={(breadcrumb) => onChange({ ...value, breadcrumb })}
        />

        <RichTextInput
          label="Banner Title (h1)"
          placeholder="e.g. FAQs or ABOUT US"
          value={value.title || ""}
          onChange={(title) => onChange({ ...value, title })}
        />

        <RichTextArea
          label="Banner Description / Subtitle"
          placeholder="Enter header description paragraph..."
          value={value.description || ""}
          onChange={(description) => onChange({ ...value, description })}
          minHeight="90px"
        />
      </div>
    </div>
  );
}
