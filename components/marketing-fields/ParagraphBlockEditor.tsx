"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Layers,
  FileText,
  ChevronUp,
  ChevronDown,
  Eye,
  Code,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { RichTextArea } from "./RichTextArea";
import { sanitizePreviewHtml } from "./rich-text-utils";

export interface ParagraphBlockEditorProps {
  label?: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}

export function ParagraphBlockEditor({
  label = "Content & Story Paragraphs",
  value = "",
  onChange,
  placeholder = "Enter paragraph content...",
  className,
}: ParagraphBlockEditorProps) {
  const [viewMode, setViewMode] = useState<"blocks" | "raw">("blocks");
  const [showPreview, setShowPreview] = useState<boolean>(false);

  // Split value by double newline into individual paragraphs
  const parseParagraphs = (raw: string): string[] => {
    if (!raw) return [""];
    const split = raw.split(/\n\n+/);
    return split.length > 0 ? split : [""];
  };

  const [paragraphs, setParagraphs] = useState<string[]>(() =>
    parseParagraphs(value),
  );
  const lastEmittedValueRef = useRef<string>(value);

  // Synchronize when value changes externally (e.g. from backend API load)
  useEffect(() => {
    if (value !== lastEmittedValueRef.current) {
      lastEmittedValueRef.current = value;
      setParagraphs(parseParagraphs(value));
    }
  }, [value]);

  const emitChange = (newParagraphs: string[]) => {
    setParagraphs(newParagraphs);
    const joined = newParagraphs.join("\n\n");
    lastEmittedValueRef.current = joined;
    onChange(joined);
  };

  const handleUpdateParagraph = (index: number, newBody: string) => {
    const updated = [...paragraphs];
    updated[index] = newBody;
    emitChange(updated);
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= paragraphs.length) return;

    const updated = [...paragraphs];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    emitChange(updated);
  };

  const handleRawChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newRaw = e.target.value;
    lastEmittedValueRef.current = newRaw;
    onChange(newRaw);
    setParagraphs(parseParagraphs(newRaw));
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Top Header & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-slate-200/80">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#1CA7A6]" />
          <label className="text-xs font-bold text-slate-800 tracking-wide uppercase">
            {label}
          </label>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-50 text-[#1CA7A6] font-bold border border-teal-100">
            {paragraphs.filter((p) => p.trim().length > 0).length} Paragraphs
          </span>
        </div>

        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className={cn(
              "flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer",
              showPreview
                ? "bg-teal-50 text-[#1CA7A6] border-teal-200"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50",
            )}
            title="Toggle Live Visual Preview"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>

          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode("blocks")}
              className={cn(
                "flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer",
                viewMode === "blocks"
                  ? "bg-white text-[#1CA7A6] shadow-xs"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Paragraph Blocks (RTE)</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("raw")}
              className={cn(
                "flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer",
                viewMode === "raw"
                  ? "bg-white text-[#1CA7A6] shadow-xs"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Full Text (\n)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Visual Live Preview Box (renders sanitized inline HTML) */}
      {showPreview && (
        <div className="p-4 rounded-xl border border-teal-200 bg-gradient-to-b from-teal-50/40 to-white space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-2 border-b border-teal-100">
            <span className="text-xs font-bold text-teal-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1CA7A6]" /> Live Page Preview
            </span>
            <span className="text-[10px] text-slate-400">
              Renders styled inline tags and paragraph spacing
            </span>
          </div>

          <div className="space-y-3 font-sans text-sm text-slate-700 leading-relaxed max-h-80 overflow-y-auto pr-2 [&_blockquote]:border-l-[3.5px] [&_blockquote]:border-[#1CA7A6] [&_blockquote]:pl-4 [&_blockquote]:py-1 [&_blockquote]:italic [&_blockquote]:text-[#1f2a44] [&_blockquote]:bg-teal-50/40 [&_.story-callout]:border-l-[3.5px] [&_.story-callout]:border-[#1CA7A6] [&_.story-callout]:pl-4 [&_.story-callout]:py-1 [&_.story-callout]:italic [&_.story-callout]:text-[#1f2a44] [&_.story-callout]:bg-teal-50/40 [&_.story-callout-accent]:text-[#1ca7a6] [&_.story-callout-accent]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-[#1CA7A6] [&_a]:underline">
            {paragraphs.map((p, idx) => {
              if (!p.trim()) return null;
              return (
                <div
                  key={idx}
                  dangerouslySetInnerHTML={{ __html: sanitizePreviewHtml(p) }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 1: PARAGRAPH BLOCKS WITH RICH TEXT EDITOR (fixed paragraph slots) */}
      {viewMode === "blocks" ? (
        <div className="space-y-3">
          {paragraphs.map((paraText, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition-all space-y-2.5 bg-white shadow-xs"
            >
              {/* Paragraph Toolbar */}
              <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
                    Paragraph #{idx + 1}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {paraText.length} chars
                  </span>
                </div>

                {paragraphs.length > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, "up")}
                      className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed text-slate-500 cursor-pointer"
                      title="Move Up"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === paragraphs.length - 1}
                      onClick={() => handleMove(idx, "down")}
                      className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed text-slate-500 cursor-pointer"
                      title="Move Down"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Rich Text Editor for this paragraph */}
              <RichTextArea
                value={paraText}
                onChange={(val) => handleUpdateParagraph(idx, val)}
                placeholder={placeholder}
                minHeight="90px"
                onSwitchToParentRawMode={() => setViewMode("raw")}
                parentRawModeLabel="Full Text (\n) Mode"
              />
            </div>
          ))}
        </div>
      ) : (
        /* VIEW 2: RAW TEXTAREA WITH VISIBLE \n BREAKS & HTML TAGS */
        <div className="space-y-2">
          <div className="p-2.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
            <span>
              <strong>Raw Text / HTML Mode:</strong> Keep existing{" "}
              <code className="text-slate-800 bg-white px-1 py-0.5 rounded border border-slate-200 mx-1">
                \n\n
              </code>{" "}
              breaks between paragraphs and edit inline tags like{" "}
              <code className="text-slate-800 bg-white px-1 py-0.5 rounded border border-slate-200 mx-1">
                &lt;span&gt;
              </code>{" "}
              directly.
            </span>
            <span className="font-mono text-slate-400 text-[10px]">
              {value.length} characters
            </span>
          </div>

          <textarea
            rows={14}
            value={value}
            onChange={handleRawChange}
            placeholder={placeholder}
            className="w-full text-xs font-mono leading-relaxed p-3.5 rounded-xl border border-slate-200 bg-white text-slate-800 outline-none focus:border-[#1CA7A6] focus:ring-1 focus:ring-[#1CA7A6]/30 resize-y whitespace-pre-wrap"
          />
        </div>
      )}
    </div>
  );
}
