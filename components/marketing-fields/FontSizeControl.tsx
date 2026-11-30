"use client";

import React, { useState } from "react";
import { Type } from "lucide-react";
import { FONT_SIZES } from "./rich-text-utils";

interface FontSizeControlProps {
  onApplySize: (size: string) => void;
}

export function FontSizeControl({ onApplySize }: FontSizeControlProps) {
  const [selectedVal, setSelectedVal] = useState<string>("");
  const [customPx, setCustomPx] = useState<string>("");

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedVal(val);
    if (val === "default") {
      onApplySize("");
      setSelectedVal("");
      return;
    }
    if (val && val !== "custom") {
      setCustomPx(val.replace("px", ""));
      onApplySize(val);
    }
  };

  const handleApplyCustom = () => {
    const num = parseInt(customPx, 10);
    if (Number.isNaN(num) || num < 8 || num > 120) return;
    const px = `${num}px`;
    setSelectedVal(
      FONT_SIZES.some((s) => s.value === px) ? px : "custom",
    );
    onApplySize(px);
  };

  return (
    <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 border border-slate-200 rounded">
      <Type className="w-3.5 h-3.5 text-slate-500 shrink-0" />
      <select
        value={selectedVal}
        onChange={handleSelectChange}
        className="text-xs bg-transparent border-none outline-none font-medium text-slate-700 cursor-pointer"
        title="Select Text Size (px)"
      >
        <option value="" disabled>
          Size
        </option>
        <option value="default">Default (Reset)</option>
        {FONT_SIZES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
        <option value="custom">Custom px...</option>
      </select>

      <div className="flex items-center border-l border-slate-200 pl-1.5 gap-1">
        <input
          type="number"
          min={8}
          max={120}
          value={customPx}
          onChange={(e) => setCustomPx(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleApplyCustom();
            }
          }}
          placeholder="px"
          title="Enter custom font size (8–120px) and press Enter or Apply"
          className="w-11 text-[11px] font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 outline-none focus:border-[#1CA7A6]"
        />
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleApplyCustom}
          className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 hover:bg-[#1CA7A6] hover:text-white text-slate-700 transition-colors cursor-pointer"
          title="Apply custom px size"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
