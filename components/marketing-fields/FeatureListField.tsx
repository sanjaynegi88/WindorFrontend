"use client";

import React from "react";
import { RichTextInput } from "./RichTextInput";
import { RichTextArea } from "./RichTextArea";
import { ListChecks, Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
}

export interface FeatureListData {
  title?: string;
  items: FeatureItem[];
}

export interface FeatureListFieldProps {
  value: FeatureListData;
  onChange: (val: FeatureListData) => void;
  sectionName?: string;
}

export function FeatureListField({
  value,
  onChange,
  sectionName = "Feature / Bullet List Section",
}: FeatureListFieldProps) {
  const items = value.items || [];

  const handleAddItem = () => {
    const newItem: FeatureItem = {
      id: `feat_${Date.now()}`,
      title: "",
      description: "",
    };
    onChange({ ...value, items: [...items, newItem] });
  };

  const handleUpdateItem = (id: string, field: "title" | "description", val: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, [field]: val } : item
    );
    onChange({ ...value, items: updated });
  };

  const handleDeleteItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    onChange({ ...value, items: updated });
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    const list = [...items];
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    onChange({ ...value, items: list });
  };

  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
            <ListChecks className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">{sectionName}</h3>
            <p className="text-xs text-slate-500">Edit feature items, bullet points, and description text.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddItem}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Add Feature Item
        </button>
      </div>

      <RichTextInput
        label="List Section Header / Title"
        placeholder="e.g. Key Benefits or Core Features"
        value={value.title || ""}
        onChange={(title) => onChange({ ...value, title })}
      />

      <div className="space-y-4">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-700">
                Item #{idx + 1}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, "up")}
                  className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => handleMove(idx, "down")}
                  className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteItem(item.id)}
                  className="p-1 text-red-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <RichTextInput
              label="Feature Title / Highlight"
              placeholder="e.g. Property Reports & Verification"
              value={item.title}
              onChange={(val) => handleUpdateItem(item.id, "title", val)}
            />

            <RichTextArea
              label="Feature Description Text"
              placeholder="Enter feature details..."
              value={item.description}
              onChange={(val) => handleUpdateItem(item.id, "description", val)}
              minHeight="70px"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
