"use client";

import React, { useState } from "react";
import { RichTextInput } from "./RichTextInput";
import { RichTextArea } from "./RichTextArea";
import { HelpCircle, Plus, Trash2, ChevronUp, ChevronDown, FolderPlus } from "lucide-react";

export interface QAItem {
  id: string;
  question: string;
  answer: string;
}

export interface QACategory {
  id: string;
  name: string;
  items: QAItem[];
}

export interface QASectionData {
  title?: string;
  categories: QACategory[];
}

export interface QASectionFieldProps {
  value: QASectionData;
  onChange: (val: QASectionData) => void;
}

export function QASectionField({ value, onChange }: QASectionFieldProps) {
  const [activeTabId, setActiveTabId] = useState<string>(
    value.categories?.[0]?.id || ""
  );

  const categories = value.categories || [];
  const activeCategory = categories.find((c) => c.id === activeTabId) || categories[0];

  const handleAddCategory = () => {
    const newId = `cat_${Date.now()}`;
    const newCategory: QACategory = {
      id: newId,
      name: "New Category",
      items: [
        {
          id: `qa_${Date.now()}`,
          question: "Sample Question?",
          answer: "Sample Answer detail text.",
        },
      ],
    };
    const updated = [...categories, newCategory];
    onChange({ ...value, categories: updated });
    setActiveTabId(newId);
  };

  const handleUpdateCategoryName = (catId: string, name: string) => {
    const updated = categories.map((c) => (c.id === catId ? { ...c, name } : c));
    onChange({ ...value, categories: updated });
  };

  const handleDeleteCategory = (catId: string) => {
    const updated = categories.filter((c) => c.id !== catId);
    onChange({ ...value, categories: updated });
    if (activeTabId === catId && updated.length > 0) {
      setActiveTabId(updated[0].id);
    }
  };

  const handleAddQAItem = () => {
    if (!activeCategory) return;
    const newItem: QAItem = {
      id: `qa_${Date.now()}`,
      question: "",
      answer: "",
    };
    const updatedItems = [...activeCategory.items, newItem];
    const updatedCategories = categories.map((c) =>
      c.id === activeCategory.id ? { ...c, items: updatedItems } : c
    );
    onChange({ ...value, categories: updatedCategories });
  };

  const handleUpdateQAItem = (itemId: string, field: "question" | "answer", val: string) => {
    if (!activeCategory) return;
    const updatedItems = activeCategory.items.map((item) =>
      item.id === itemId ? { ...item, [field]: val } : item
    );
    const updatedCategories = categories.map((c) =>
      c.id === activeCategory.id ? { ...c, items: updatedItems } : c
    );
    onChange({ ...value, categories: updatedCategories });
  };

  const handleDeleteQAItem = (itemId: string) => {
    if (!activeCategory) return;
    const updatedItems = activeCategory.items.filter((item) => item.id !== itemId);
    const updatedCategories = categories.map((c) =>
      c.id === activeCategory.id ? { ...c, items: updatedItems } : c
    );
    onChange({ ...value, categories: updatedCategories });
  };

  const handleMoveQAItem = (index: number, direction: "up" | "down") => {
    if (!activeCategory) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= activeCategory.items.length) return;

    const items = [...activeCategory.items];
    const temp = items[index];
    items[index] = items[targetIndex];
    items[targetIndex] = temp;

    const updatedCategories = categories.map((c) =>
      c.id === activeCategory.id ? { ...c, items } : c
    );
    onChange({ ...value, categories: updatedCategories });
  };

  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5 shadow-xs space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">Q&A / FAQ Section</h3>
            <p className="text-xs text-slate-500">Manage categories, questions, and rich answers.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddCategory}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors"
        >
          <FolderPlus className="w-4 h-4" /> Add Category Tab
        </button>
      </div>

      {/* Category Tabs Header */}
      {categories.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveTabId(cat.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap transition-colors ${
                  activeTabId === cat.id
                    ? "bg-[#1CA7A6] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat.name || "Untitled Tab"}
              </button>
            ))}
          </div>

          {activeCategory && (
            <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
              <span className="text-xs font-medium text-slate-500">Category Name:</span>
              <input
                type="text"
                value={activeCategory.name}
                onChange={(e) => handleUpdateCategoryName(activeCategory.id, e.target.value)}
                className="flex-1 bg-white border border-slate-200 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 outline-none focus:border-[#1CA7A6]"
              />
              {categories.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(activeCategory.id)}
                  title="Delete Category"
                  className="text-red-500 hover:text-red-700 p-1 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Q&A Items for Active Category */}
      {activeCategory && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Questions under "{activeCategory.name}" ({activeCategory.items?.length || 0})
            </span>
            <button
              type="button"
              onClick={handleAddQAItem}
              className="flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-[#1CA7A6] text-white hover:bg-[#1CA7A6]/90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Question
            </button>
          </div>

          <div className="space-y-4">
            {activeCategory.items?.map((item, idx) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 relative group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1CA7A6]">
                    Q{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveQAItem(idx, "up")}
                      className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === activeCategory.items.length - 1}
                      onClick={() => handleMoveQAItem(idx, "down")}
                      className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteQAItem(item.id)}
                      className="p-1 text-red-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <RichTextInput
                  label="Question Text"
                  placeholder="Enter question..."
                  value={item.question}
                  onChange={(val) => handleUpdateQAItem(item.id, "question", val)}
                />

                <RichTextArea
                  label="Answer Content (Rich Text)"
                  placeholder="Enter detailed answer..."
                  value={item.answer}
                  onChange={(val) => handleUpdateQAItem(item.id, "answer", val)}
                  minHeight="80px"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
