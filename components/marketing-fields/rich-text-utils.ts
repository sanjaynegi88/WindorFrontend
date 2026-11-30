export const PRESET_COLORS = [
  { name: "Default Dark", hex: "#1F2A44" },
  { name: "Black", hex: "#000000" },
  { name: "Teal Brand", hex: "#1CA7A6" },
  { name: "Muted Blue", hex: "#475569" },
  { name: "Orange Accent", hex: "#F97316" },
  { name: "Dark Slate", hex: "#0F172A" },
];

export const FONT_SIZES = [
  { label: "12px", value: "12px" },
  { label: "14px", value: "14px" },
  { label: "16px", value: "16px" },
  { label: "18px", value: "18px" },
  { label: "20px", value: "20px" },
  { label: "22px", value: "22px" },
  { label: "24px", value: "24px" },
  { label: "28px", value: "28px" },
  { label: "32px", value: "32px" },
  { label: "36px", value: "36px" },
  { label: "40px", value: "40px" },
  { label: "44px", value: "44px" },
  { label: "48px", value: "48px" },
  { label: "56px", value: "56px" },
  { label: "64px", value: "64px" },
];

const BLOCK_ELEMENT_TAGS = new Set([
  "P",
  "DIV",
  "BLOCKQUOTE",
  "UL",
  "OL",
  "LI",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
]);

function hasBlockDescendants(root: Node): boolean {
  for (const child of Array.from(root.childNodes)) {
    if (child.nodeType === Node.ELEMENT_NODE) {
      const el = child as Element;
      if (BLOCK_ELEMENT_TAGS.has(el.tagName.toUpperCase()) || hasBlockDescendants(el)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Wraps inline content inside container with styled <span> elements without ever
 * nesting block elements (<p>, <div>, <blockquote>, <ul>, <ol>) inside a <span>.
 */
function wrapInlineContentWithSpan(
  container: Node,
  createSpan: () => HTMLSpanElement,
): void {
  if (!hasBlockDescendants(container)) {
    if (!container.textContent?.trim() && container.childNodes.length === 0) return;
    const span = createSpan();
    while (container.firstChild) {
      span.appendChild(container.firstChild);
    }
    container.appendChild(span);
    return;
  }

  let inlineRun: ChildNode[] = [];
  const flushInlineRun = (beforeNode: ChildNode | null) => {
    if (inlineRun.length === 0) return;
    const hasVisible = inlineRun.some(
      (n) => n.nodeType !== Node.TEXT_NODE || Boolean(n.textContent?.trim()),
    );
    if (hasVisible) {
      const span = createSpan();
      inlineRun.forEach((n) => span.appendChild(n));
      container.insertBefore(span, beforeNode);
    }
    inlineRun = [];
  };

  for (const child of Array.from(container.childNodes)) {
    if (
      child.nodeType === Node.ELEMENT_NODE &&
      BLOCK_ELEMENT_TAGS.has((child as Element).tagName.toUpperCase())
    ) {
      flushInlineRun(child);
      const tag = (child as Element).tagName.toUpperCase();
      if (tag === "UL" || tag === "OL") {
        Array.from(child.childNodes).forEach((li) => {
          if (li.nodeType === Node.ELEMENT_NODE) {
            wrapInlineContentWithSpan(li, createSpan);
          }
        });
      } else {
        wrapInlineContentWithSpan(child, createSpan);
      }
    } else {
      inlineRun.push(child);
    }
  }
  flushInlineRun(null);
}

/**
 * Applies an inline CSS property ("fontSize" or "color") — or clears it when value is empty —
 * to the active selection range or to the entire editor contents when no text is highlighted.
 */
function applyInlineStyleToEditor(
  editorEl: HTMLElement | null,
  savedRange: Range | null,
  styleProp: "fontSize" | "color",
  cssPropName: "font-size" | "color",
  value: string,
): void {
  if (!editorEl) return;

  const selection = window.getSelection();
  let range: Range | null = null;

  if (
    selection &&
    selection.rangeCount > 0 &&
    editorEl.contains(selection.getRangeAt(0).commonAncestorContainer)
  ) {
    range = selection.getRangeAt(0);
  } else if (savedRange && editorEl.contains(savedRange.commonAncestorContainer)) {
    range = savedRange;
  }

  const clearNestedStyle = (root: ParentNode) => {
    root.querySelectorAll?.("[style]").forEach((el) => {
      (el as HTMLElement).style[styleProp] = "";
    });
    if (styleProp === "color") {
      root.querySelectorAll?.("font[color]").forEach((fontEl) => {
        fontEl.removeAttribute("color");
      });
    }
  };

  const createStyledSpan = () => {
    const span = document.createElement("span");
    span.setAttribute("style", `${cssPropName}: ${value}`);
    return span;
  };

  const hasSelection = Boolean(range && range.toString().length > 0);

  if (hasSelection && range) {
    const contents = range.extractContents();
    clearNestedStyle(contents);

    if (value) {
      wrapInlineContentWithSpan(contents, createStyledSpan);
    }
    range.insertNode(contents);
    return;
  }

  // No text selected: apply/reset across all content in the editor so change persists on save
  if (!editorEl.textContent?.trim()) return;

  clearNestedStyle(editorEl);

  if (value) {
    wrapInlineContentWithSpan(editorEl, createStyledSpan);
  }
}

/**
 * Applies a CSS font-size (or resets it when empty) to the active selection range
 * or to the entire editor contents when no text is highlighted.
 */
export function applyFontSizeToEditor(
  editorEl: HTMLElement | null,
  savedRange: Range | null,
  size: string,
): void {
  applyInlineStyleToEditor(editorEl, savedRange, "fontSize", "font-size", size);
}

/**
 * Explicitly applies an inline CSS text color (<span style="color: ...">) to the active
 * selection range or entire editor contents, including default/dark colors.
 */
export function applyColorToEditor(
  editorEl: HTMLElement | null,
  savedRange: Range | null,
  color: string,
): void {
  applyInlineStyleToEditor(editorEl, savedRange, "color", "color", color);
}

/**
 * Detects literal HTML tag syntax typed as plain text in Visual RTE mode
 * (e.g., typing "<span" or "<strong>" directly into contentEditable).
 */
export const RAW_HTML_TYPED_REGEX =
  /<\/?(?:span|strong|b|em|i|u|s|del|ins|mark|small|sub|sup|a|br|p|div|ul|ol|li|blockquote|code|font)\b/i;

const PREVIEW_ALLOWED_TAGS = new Set([
  "SPAN",
  "STRONG",
  "B",
  "EM",
  "I",
  "U",
  "S",
  "DEL",
  "INS",
  "MARK",
  "SMALL",
  "SUB",
  "SUP",
  "A",
  "BR",
  "P",
  "DIV",
  "UL",
  "OL",
  "LI",
  "BLOCKQUOTE",
  "CODE",
  "FONT",
]);

const PREVIEW_DROP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "NOSCRIPT",
  "TEMPLATE",
]);

const PREVIEW_ALLOWED_ATTRS = new Set([
  "style",
  "class",
  "href",
  "target",
  "rel",
  "title",
  "color",
]);

const UNSAFE_STYLE_REGEX =
  /(?:expression\s*\(|javascript:|vbscript:|url\s*\(|-moz-binding)/i;
const SAFE_URL_REGEX = /^(?:https?:|mailto:|tel:|\/|#)/i;

function sanitizeNodeForPreview(root: Node): void {
  for (const child of Array.from(root.childNodes)) {
    if (child.nodeType === Node.COMMENT_NODE) {
      child.parentNode?.removeChild(child);
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue;

    const el = child as Element;
    const tag = el.tagName.toUpperCase();

    if (PREVIEW_DROP_TAGS.has(tag)) {
      el.parentNode?.removeChild(el);
      continue;
    }

    if (!PREVIEW_ALLOWED_TAGS.has(tag)) {
      sanitizeNodeForPreview(el);
      const frag = document.createDocumentFragment();
      while (el.firstChild) frag.appendChild(el.firstChild);
      el.parentNode?.replaceChild(frag, el);
      continue;
    }

    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name === "align") {
        const alignVal = attr.value.trim().toLowerCase();
        if (
          ["left", "center", "right", "justify"].includes(alignVal) &&
          el instanceof HTMLElement &&
          !el.style.textAlign
        ) {
          el.style.textAlign = alignVal;
        }
        el.removeAttribute(attr.name);
        continue;
      }
      if (name.startsWith("on") || !PREVIEW_ALLOWED_ATTRS.has(name)) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (name === "style" && UNSAFE_STYLE_REGEX.test(attr.value)) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (name === "href") {
        const trimmed = attr.value.trim();
        if (trimmed && !SAFE_URL_REGEX.test(trimmed)) {
          el.removeAttribute("href");
        }
      }
    }

    sanitizeNodeForPreview(el);
  }
}

/**
 * Sanitizes HTML strings for safe admin live previews.
 */
export function sanitizePreviewHtml(html: string): string {
  if (!html) return "";
  if (typeof window === "undefined") return html;
  const template = document.createElement("template");
  template.innerHTML = html;
  sanitizeNodeForPreview(template.content);
  return template.innerHTML;
}

/**
 * Normalizes contentEditable HTML output.
 * - Converts legacy <font color="..."> tags into <span style="color: ...">
 * - If no real formatting exists, returns clean plain text (preserving \n in multiline mode)
 * - If formatting exists, unwraps unstyled wrapper spans/divs so stored HTML stays clean
 */
export function cleanRichTextHtml(html: string, multiline: boolean): string {
  if (!html) return "";
  if (!html.includes("<")) {
    return html.trim();
  }
  if (typeof window === "undefined") {
    return html;
  }

  const temp = document.createElement("div");
  temp.innerHTML = html;

  const textContent = temp.textContent || "";
  if (textContent.trim().length === 0) {
    return "";
  }

  // Convert legacy <font color="..."> to <span style="color: ...">
  temp.querySelectorAll("font").forEach((fontEl) => {
    const color = fontEl.getAttribute("color");
    if (color) {
      const span = document.createElement("span");
      span.style.color = color;
      span.innerHTML = fontEl.innerHTML;
      fontEl.replaceWith(span);
    } else {
      fontEl.replaceWith(...Array.from(fontEl.childNodes));
    }
  });

  const selector = multiline
    ? "b, strong, i, em, u, s, del, mark, blockquote, code, a, [style], [class]"
    : "b, strong, i, em, u, s, del, mark, a, [style], [class]";

  let hasRealFormatting = false;
  for (const el of Array.from(temp.querySelectorAll(selector))) {
    const tag = el.tagName.toLowerCase();
    if (
      ["b", "strong", "i", "em", "u", "s", "del", "mark", "blockquote", "code", "a"].includes(
        tag,
      )
    ) {
      hasRealFormatting = true;
      break;
    }
    const style = el.getAttribute("style");
    const className = el.getAttribute("class");
    if ((style && style.trim().length > 0) || (className && className.trim().length > 0)) {
      hasRealFormatting = true;
      break;
    }
  }

  if (!hasRealFormatting) {
    if (!multiline) {
      return textContent.trim();
    }
    temp.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
    temp.querySelectorAll("p, div").forEach((block) => {
      block.replaceWith("\n" + (block.textContent || "") + "\n");
    });
    return (temp.textContent || "")
      .replace(/\r\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  const unwrapSelector = multiline ? "span" : "span, div, p";
  temp.querySelectorAll(unwrapSelector).forEach((el) => {
    const style = el.getAttribute("style");
    const className = el.getAttribute("class");
    const isUnstyled =
      (!style || style.trim() === "") && (!className || className.trim() === "");
    if (isUnstyled) {
      el.replaceWith(...Array.from(el.childNodes));
    }
  });

  return temp.innerHTML.trim();
}
