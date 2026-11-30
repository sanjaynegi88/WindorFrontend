"use client";

import React from "react";
import { RichTextInput } from "./RichTextInput";
import { BarChart2, Plus, Trash2 } from "lucide-react";

export interface StatItem {
  id: string;
  value: string;
  label: string;
}

export interface StatSectionData {
  title?: string;
  stats: StatItem[];
}

export interface StatItemFieldProps {
  value: StatSectionData;
  onChange: (val: StatSectionData) => void;
}

export function StatItemField({ value, onChange }: StatItemFieldProps) {
  const stats = value.stats || [];

  const handleAddStat = () => {
    const newStat: StatItem = {
      id: `stat_${Date.now()}`,
      value: "0",
      label: "New Stat Label",
    };
    onChange({ ...value, stats: [...stats, newStat] });
  };

  const handleUpdateStat = (id: string, field: "value" | "label", val: string) => {
    const updated = stats.map((s) => (s.id === id ? { ...s, [field]: val } : s));
    onChange({ ...value, stats: updated });
  };

  const handleDeleteStat = (id: string) => {
    const updated = stats.filter((s) => s.id !== id);
    onChange({ ...value, stats: updated });
  };

  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-cyan-50 text-cyan-600">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">Stats & Metrics Highlights</h3>
            <p className="text-xs text-slate-500">Edit key statistics, numbers, and label descriptions.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddStat}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-cyan-600 text-white hover:bg-cyan-700 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Add Stat
        </button>
      </div>

      <RichTextInput
        label="Section Header (Optional)"
        placeholder="e.g. Proven Track Record"
        value={value.title || ""}
        onChange={(title) => onChange({ ...value, title })}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stats.map((stat, idx) => (
          <div
            key={stat.id}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 relative"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-700">
                Stat #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() => handleDeleteStat(stat.id)}
                className="p-1 text-red-400 hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 tracking-wide uppercase mb-1">
                Stat Value (e.g. 30+, 99.9%, 10k)
              </label>
              <input
                type="text"
                value={stat.value}
                onChange={(e) => handleUpdateStat(stat.id, "value", e.target.value)}
                placeholder="e.g. 30+"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 outline-none focus:border-cyan-500"
              />
            </div>

            <RichTextInput
              label="Stat Description / Label"
              placeholder="e.g. Years of Industry Experience"
              value={stat.label}
              onChange={(val) => handleUpdateStat(stat.id, "label", val)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
