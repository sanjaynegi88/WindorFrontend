"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  HelpCircle,
  Eye,
  Code,
  FileText,
  Layers,
  ListChecks,
  Sparkles,
  Save,
} from "lucide-react";

export function CmsEditorHelpDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-[#1CA7A6] hover:text-[#1CA7A6] transition-colors cursor-pointer"
          title="Open CMS Editor Guide"
        >
          <HelpCircle className="w-4 h-4 text-[#1CA7A6]" />
          <span>Help</span>
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto p-6">
        <DialogHeader className="mb-3">
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-slate-800">
            <HelpCircle className="w-5 h-5 text-[#1CA7A6]" />
            Marketing CMS Editor Guide
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Quick reference for what each editor mode, toggle, and section type
            does.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-xs text-slate-700">
          {/* 1. Visual vs HTML Mode */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <Eye className="w-4 h-4 text-[#1CA7A6]" />
              <span>Visual Mode vs. HTML Mode (Per Field)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-[#1CA7A6]" /> Visual Mode
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Use the toolbar (<strong>Bold</strong>, <em>Italic</em>,{" "}
                  <u>Underline</u>, Size, Color, Alignment, Callout Quote, Clear
                  Formatting). Typing literal tags like{" "}
                  <code className="px-1 bg-slate-100 rounded">&lt;span&gt;</code>{" "}
                  here displays them as plain text.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5 text-[#1CA7A6]" /> HTML Mode
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Lets you write or edit inline HTML tags directly (e.g.{" "}
                  <code className="px-1 bg-slate-100 rounded">
                    &lt;span style=&quot;color: #1CA7A6&quot;&gt;...&lt;/span&gt;
                  </code>
                  ). Switch back to <strong>Visual</strong> anytime to preview
                  styling.
                </p>
              </div>
            </div>
          </div>

          {/* 2. Section Editor Switchers */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <FileText className="w-4 h-4 text-[#1CA7A6]" />
              <span>TEXT_BLOCK Modes &amp; Preview</span>
            </div>
            <ul className="space-y-2 text-slate-600 leading-relaxed">
              <li>
                <strong className="text-slate-800">
                  Switch to Paragraph Blocks / Paragraph Blocks (RTE):
                </strong>{" "}
                Splits multi-paragraph text (separated by blank lines) into
                individual paragraph cards, each with its own Rich Text Editor
                and move-up/down arrows.
              </li>
              <li>
                <strong className="text-slate-800">
                  Switch to Single Editor:
                </strong>{" "}
                Edits the whole description in a single Rich Text box (ideal for
                short hero banners or one-paragraph sections).
              </li>
              <li>
                <strong className="text-slate-800">Full Text (\n):</strong>{" "}
                Shows the raw combined text with{" "}
                <code className="px-1 bg-slate-100 rounded">\n\n</code>{" "}
                paragraph breaks and raw HTML tags across all paragraphs.
              </li>
              <li className="flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#1CA7A6] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">Preview:</strong> Shows how
                  styled inline tags and paragraph spacing will look on the
                  marketing page before saving.
                </span>
              </li>
            </ul>
          </div>

          {/* 3. Section Types */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <Layers className="w-4 h-4 text-[#1CA7A6]" />
              <span>Section Types &amp; What Can Be Added</span>
            </div>
            <ul className="space-y-2 text-slate-600 leading-relaxed">
              <li>
                <strong className="text-slate-800">TEXT_BLOCK:</strong> Edits
                title and fixed paragraph slots (adding/deleting paragraphs is
                disabled to keep page layouts intact).
              </li>
              <li>
                <strong className="text-slate-800">CARD_LIST:</strong> Fixed
                number of cards matching the page design (edit card titles and
                descriptions; cards cannot be added or removed).
              </li>
              <li className="flex items-start gap-1.5">
                <ListChecks className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">TITLE_WITH_POINTS:</strong>{" "}
                  Supports <strong>Add Point / Add Bullet Point</strong>,
                  reordering, and deleting list items.
                </span>
              </li>
            </ul>
          </div>

          {/* 4. Top Header Actions */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <Save className="w-4 h-4 text-[#1CA7A6]" />
              <span>Header Controls</span>
            </div>
            <ul className="space-y-1.5 text-slate-600 leading-relaxed">
              <li>
                <strong className="text-slate-800">Form Editor:</strong> Visual
                form view for editing every section on the selected page.
              </li>
              <li>
                <strong className="text-slate-800">API JSON Preview:</strong>{" "}
                Read-only view of the live JSON structure that will be saved to
                the backend.
              </li>
              <li>
                <strong className="text-slate-800">Save Page:</strong> Saves all
                section edits to the CMS API for the selected page.
              </li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
