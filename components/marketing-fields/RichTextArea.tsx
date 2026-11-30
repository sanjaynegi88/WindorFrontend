"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Bold,
  Italic,
  Underline,
  Palette,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Quote,
  Code,
  Eye,
  Eraser,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PRESET_COLORS,
  RAW_HTML_TYPED_REGEX,
  cleanRichTextHtml,
  applyFontSizeToEditor,
  applyColorToEditor,
} from "./rich-text-utils";
import { FontSizeControl } from "./FontSizeControl";

export interface RichTextAreaProps {
  label?: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  minHeight?: string;
  className?: string;
  /** Optional callback to switch an enclosing parent editor (e.g. ParagraphBlockEditor) into Full Text / Raw mode. */
  onSwitchToParentRawMode?: () => void;
  parentRawModeLabel?: string;
}

export function cleanRichTextArea(html: string): string {
  return cleanRichTextHtml(html, true);
}

export function RichTextArea({
  label,
  value,
  onChange,
  placeholder = "Enter detailed description or paragraph content...",
  minHeight = "120px",
  className,
  onSwitchToParentRawMode,
  parentRawModeLabel = "Switch to Full Text Mode",
}: RichTextAreaProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [mode, setMode] = useState<"visual" | "html">("visual");
  const [typedHtmlWarning, setTypedHtmlWarning] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const colorPickerRef = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string>(value || "");
  const prevModeRef = useRef<"visual" | "html">(mode);
  const savedRangeRef = useRef<Range | null>(null);

  const captureSelection = () => {
    const sel = window.getSelection();
    if (
      sel &&
      sel.rangeCount > 0 &&
      editorRef.current?.contains(sel.getRangeAt(0).commonAncestorContainer)
    ) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  // Sync external value changes or mode switches without jumping cursor during local typing
  useEffect(() => {
    const normalized = value || "";
    const switchedToVisual = prevModeRef.current !== mode && mode === "visual";
    prevModeRef.current = mode;

    if (mode === "visual" && editorRef.current) {
      if (
        switchedToVisual ||
        (normalized !== lastEmittedRef.current &&
          editorRef.current.innerHTML !== normalized) ||
        (!editorRef.current.innerHTML && normalized)
      ) {
        editorRef.current.innerHTML = normalized;
        lastEmittedRef.current = normalized;
      }
      setTypedHtmlWarning(
        RAW_HTML_TYPED_REGEX.test(editorRef.current.innerText || ""),
      );
    }
  }, [value, mode]);

  // Close color picker on outside click
  useEffect(() => {
    if (!showColorPicker) return;
    const onDown = (e: MouseEvent) => {
      if (
        colorPickerRef.current &&
        !colorPickerRef.current.contains(e.target as Node)
      ) {
        setShowColorPicker(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [showColorPicker]);

  const emitCleaned = (rawHtml: string) => {
    const cleaned = cleanRichTextArea(rawHtml);
    lastEmittedRef.current = cleaned;
    onChange(cleaned);
    if (editorRef.current) {
      setTypedHtmlWarning(
        RAW_HTML_TYPED_REGEX.test(editorRef.current.innerText || ""),
      );
    }
  };

  const execCommand = (command: string, cmdValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, cmdValue);
    if (editorRef.current) {
      emitCleaned(editorRef.current.innerHTML);
    }
  };

  const clearFormatting = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand("removeFormat", false);
    const plain = (editorRef.current.innerText || "").trim();
    editorRef.current.innerText = plain;
    lastEmittedRef.current = plain;
    onChange(plain);
    setTypedHtmlWarning(RAW_HTML_TYPED_REGEX.test(plain));
  };

  const applyFontSize = (size: string) => {
    applyFontSizeToEditor(editorRef.current, savedRangeRef.current, size);
    if (editorRef.current) {
      emitCleaned(editorRef.current.innerHTML);
    }
  };

  const applyTextColor = (hex: string) => {
    applyColorToEditor(editorRef.current, savedRangeRef.current, hex);
    if (editorRef.current) {
      emitCleaned(editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      emitCleaned(editorRef.current.innerHTML);
    }
  };

  const toggleCallout = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    let parent = selection.getRangeAt(0).commonAncestorContainer as HTMLElement;
    if (parent.nodeType === 3) parent = parent.parentElement as HTMLElement;

    const existingCallout = parent.closest("blockquote, .story-callout");

    if (existingCallout) {
      execCommand("formatBlock", "p");
      existingCallout.classList.remove("story-callout");
    } else {
      execCommand("formatBlock", "blockquote");
      const block = selection.getRangeAt(0).commonAncestorContainer as HTMLElement;
      const targetBlock = block.nodeType === 3 ? block.parentElement : block;
      const bq = targetBlock?.closest("blockquote");
      if (bq) {
        bq.classList.add("story-callout");
      }
    }

    if (editorRef.current) {
      emitCleaned(editorRef.current.innerHTML);
    }
  };

  const handleSwitchMode = (nextMode: "visual" | "html") => {
    setShowColorPicker(false);
    setMode(nextMode);
    if (nextMode === "html") {
      setTypedHtmlWarning(false);
    }
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 tracking-wide uppercase">
          {label}
        </label>
      )}
      <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-xs focus-within:border-[#1CA7A6] focus-within:ring-1 focus-within:ring-[#1CA7A6]/30 transition-all">
        {/* Formatting Toolbar + Visual/HTML Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 p-2 bg-slate-50 border-b border-slate-200 text-slate-600">
          {mode === "visual" ? (
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => execCommand("bold")}
                title="Bold"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => execCommand("italic")}
                title="Italic"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => execCommand("underline")}
                title="Underline"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                <Underline className="w-4 h-4" />
              </button>

              <div className="h-4 w-px bg-slate-300 mx-0.5" />

              <FontSizeControl onApplySize={applyFontSize} />

              <div className="h-4 w-px bg-slate-300 mx-0.5" />

              <button
                type="button"
                onClick={() => execCommand("justifyLeft")}
                title="Align Left"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                <AlignLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => execCommand("justifyCenter")}
                title="Align Center"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                <AlignCenter className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => execCommand("justifyRight")}
                title="Align Right"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                <AlignRight className="w-4 h-4" />
              </button>

              <div className="h-4 w-px bg-slate-300 mx-0.5" />

              <button
                type="button"
                onClick={toggleCallout}
                title="Toggle Callout Quote (Teal Left Line)"
                className="p-1.5 rounded hover:bg-slate-200 text-[#1CA7A6] flex items-center gap-1 transition-colors bg-teal-50/60 cursor-pointer"
              >
                <Quote className="w-4 h-4" />
              </button>

              <div className="h-4 w-px bg-slate-300 mx-0.5" />

              <div className="relative" ref={colorPickerRef}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  title="Text Color"
                  className="p-1.5 rounded hover:bg-slate-200 text-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Palette className="w-4 h-4" />
                </button>

                {showColorPicker && (
                  <div className="absolute left-0 top-full mt-1 p-2 bg-white border border-slate-200 rounded-md shadow-lg z-20 flex gap-1.5">
                    {PRESET_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.name}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          applyTextColor(c.hex);
                          setShowColorPicker(false);
                        }}
                        className="w-5 h-5 rounded-full border border-slate-300 hover:scale-110 transition-transform cursor-pointer"
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={clearFormatting}
                title="Clear Formatting"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <span className="text-[11px] font-mono text-slate-500 px-1.5">
              HTML Source Mode (write inline tags like &lt;span&gt;, &lt;strong&gt;, &lt;br&gt;)
            </span>
          )}

          {/* Visual / HTML Switcher */}
          <div className="flex bg-slate-200/70 p-0.5 rounded-md ml-auto">
            <button
              type="button"
              onClick={() => handleSwitchMode("visual")}
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded transition-colors cursor-pointer",
                mode === "visual"
                  ? "bg-white text-[#1CA7A6] shadow-xs"
                  : "text-slate-600 hover:text-slate-900",
              )}
              title="Visual Rich Text Editor"
            >
              <Eye className="w-3 h-3" />
              <span>Visual</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode("html")}
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded transition-colors cursor-pointer",
                mode === "html"
                  ? "bg-white text-[#1CA7A6] shadow-xs"
                  : "text-slate-600 hover:text-slate-900",
              )}
              title="Edit Raw HTML Tags"
            >
              <Code className="w-3 h-3" />
              <span>HTML</span>
            </button>
          </div>
        </div>

        {mode === "visual" ? (
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onMouseUp={captureSelection}
            onKeyUp={captureSelection}
            data-placeholder={placeholder}
            style={{ minHeight, whiteSpace: "pre-wrap" }}
            className={cn(
              "p-3 text-sm text-[#1F2A44] font-medium leading-relaxed outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 overflow-y-auto whitespace-pre-wrap",
              "[&_blockquote]:border-l-[3.5px] [&_blockquote]:border-[#1CA7A6] [&_blockquote]:pl-4 [&_blockquote]:py-2 [&_blockquote]:my-2.5 [&_blockquote]:italic [&_blockquote]:text-[#1f2a44] [&_blockquote]:bg-teal-50/40 [&_blockquote]:rounded-r-md",
              "[&_.story-callout]:border-l-[3.5px] [&_.story-callout]:border-[#1CA7A6] [&_.story-callout]:pl-4 [&_.story-callout]:py-2 [&_.story-callout]:my-2.5 [&_.story-callout]:italic [&_.story-callout]:text-[#1f2a44] [&_.story-callout]:bg-teal-50/40 [&_.story-callout]:rounded-r-md",
              "[&_.story-callout-accent]:text-[#1ca7a6] [&_.story-callout-accent]:font-semibold",
              "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-[#1CA7A6] [&_a]:underline",
            )}
          />
        ) : (
          <textarea
            value={value || ""}
            onChange={(e) => {
              lastEmittedRef.current = e.target.value;
              onChange(e.target.value);
            }}
            placeholder={placeholder}
            style={{ minHeight }}
            className="w-full p-3 text-xs font-mono leading-relaxed text-slate-800 bg-slate-50/40 outline-none resize-y whitespace-pre-wrap"
          />
        )}
      </div>

      {/* Suggestion banner when literal HTML tag syntax is typed in Visual mode */}
      {mode === "visual" && typedHtmlWarning && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
          <span className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
            HTML tags typed in Visual mode render as plain text. Use the toolbar above, or switch to HTML mode to write tags like{" "}
            <code className="px-1 py-0.5 rounded bg-amber-100 font-mono">&lt;span&gt;</code>.
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSwitchMode("html")}
              className="px-2 py-0.5 rounded bg-amber-600 text-white font-semibold hover:bg-amber-700 transition-colors cursor-pointer"
            >
              Switch to HTML Mode
            </button>
            {onSwitchToParentRawMode && (
              <button
                type="button"
                onClick={onSwitchToParentRawMode}
                className="px-2 py-0.5 rounded bg-white border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100 transition-colors cursor-pointer"
              >
                {parentRawModeLabel}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
