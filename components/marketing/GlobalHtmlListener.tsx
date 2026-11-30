"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Matches common inline and rich-text HTML tags produced by the admin CMS editors.
 * Requires an allowed tag name so plain comparisons like "a < b" are not treated as HTML.
 */
const ALLOWED_HTML_REGEX =
  /<\/?(?:span|strong|b|em|i|u|s|del|ins|mark|small|sub|sup|a|br|p|div|ul|ol|li|blockquote|code|font)\b[^>]*>/i;

const ALLOWED_TAGS = new Set([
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

const DROP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "NOSCRIPT",
  "TEMPLATE",
]);

const IGNORED_CONTAINER_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "TEXTAREA",
  "INPUT",
  "SELECT",
  "OPTION",
  "PRE",
  "CODE",
  "NOSCRIPT",
  "SVG",
  "CANVAS",
  "TEMPLATE",
  "TITLE",
]);

const ALLOWED_ATTRS = new Set([
  "style",
  "class",
  "href",
  "target",
  "rel",
  "title",
  "color",
]);

const UNSAFE_STYLE_REGEX = /(?:expression\s*\(|javascript:|vbscript:|url\s*\(|-moz-binding)/i;
const SAFE_URL_REGEX = /^(?:https?:|mailto:|tel:|\/|#)/i;

// Persists across pathname changes so header/footer nodes stay tracked without duplication
const renderedMap = new WeakMap<Text, HTMLSpanElement>();
const styledParentMap = new WeakMap<
  HTMLElement,
  { fontSize: string; lineHeight: string }
>();

const SOLE_WRAPPER_TAGS = new Set([
  "P",
  "DIV",
  "BLOCKQUOTE",
  "SPAN",
  "STRONG",
  "B",
  "EM",
  "I",
  "U",
  "S",
  "MARK",
]);

function getSoleFontTypography(
  root: ParentNode,
  wrappersToSync: HTMLElement[] = [],
): { fontSize: string; lineHeight: string; wrappers: HTMLElement[] } | null {
  const meaningful = Array.from(root.childNodes).filter(
    (n) => n.nodeType !== Node.TEXT_NODE || Boolean(n.textContent?.trim()),
  );
  if (meaningful.length !== 1) return null;

  const only = meaningful[0];
  if (only.nodeType !== Node.ELEMENT_NODE) return null;

  const el = only as HTMLElement;
  const tag = el.tagName.toUpperCase();
  if (!SOLE_WRAPPER_TAGS.has(tag)) return null;

  if (el.style.fontSize) {
    return {
      fontSize: el.style.fontSize,
      lineHeight: el.style.lineHeight || "",
      wrappers: wrappersToSync,
    };
  }

  const nextWrappers =
    tag === "P" || tag === "DIV" || tag === "BLOCKQUOTE"
      ? [...wrappersToSync, el]
      : wrappersToSync;
  return getSoleFontTypography(el, nextWrappers);
}

function isIgnoredElement(el: Element | null): boolean {
  if (!el) return true;
  if (IGNORED_CONTAINER_TAGS.has(el.tagName)) return true;
  if (
    el.hasAttribute("data-windor-html") ||
    el.hasAttribute("data-no-html-parse")
  ) {
    return true;
  }
  if (el instanceof HTMLElement && el.isContentEditable) {
    return true;
  }
  return false;
}

function sanitizeNodeTree(root: Node): void {
  const children = Array.from(root.childNodes);

  for (const child of children) {
    if (child.nodeType === Node.COMMENT_NODE) {
      child.parentNode?.removeChild(child);
      continue;
    }

    if (child.nodeType !== Node.ELEMENT_NODE) {
      continue;
    }

    const el = child as Element;
    const tagName = el.tagName.toUpperCase();

    if (DROP_TAGS.has(tagName)) {
      el.parentNode?.removeChild(el);
      continue;
    }

    if (!ALLOWED_TAGS.has(tagName)) {
      // Unwrap disallowed non-dangerous tags (keep their text/children)
      sanitizeNodeTree(el);
      const frag = document.createDocumentFragment();
      while (el.firstChild) {
        frag.appendChild(el.firstChild);
      }
      el.parentNode?.replaceChild(frag, el);
      continue;
    }

    // Sanitize attributes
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
      if (name.startsWith("on") || !ALLOWED_ATTRS.has(name)) {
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

    if (tagName === "A" && el.getAttribute("target") === "_blank") {
      el.setAttribute("rel", "noopener noreferrer");
    }

    sanitizeNodeTree(el);

    // If a styled/classed <span> wraps block children (e.g. <span style="font-size: 12px"><p>...</p></span>),
    // move the wrapper inside each block child so page-level `<p>` CSS rules don't override it.
    if (
      tagName === "SPAN" &&
      (el.hasAttribute("style") || el.hasAttribute("class"))
    ) {
      const styleAttr = el.getAttribute("style");
      const classAttr = el.getAttribute("class");
      const blockTags = new Set([
        "P",
        "DIV",
        "BLOCKQUOTE",
        "UL",
        "OL",
        "H1",
        "H2",
        "H3",
        "H4",
        "H5",
        "H6",
      ]);
      const hasDirectBlockChild = Array.from(el.children).some((c) =>
        blockTags.has(c.tagName.toUpperCase()),
      );

      if ((styleAttr || classAttr) && hasDirectBlockChild) {
        const wrapInside = (target: Element) => {
          const innerSpan = document.createElement("span");
          if (styleAttr) innerSpan.setAttribute("style", styleAttr);
          if (classAttr) innerSpan.setAttribute("class", classAttr);
          while (target.firstChild) {
            innerSpan.appendChild(target.firstChild);
          }
          target.appendChild(innerSpan);
        };

        const frag = document.createDocumentFragment();
        Array.from(el.childNodes).forEach((childNode) => {
          if (childNode.nodeType === Node.ELEMENT_NODE) {
            const childEl = childNode as Element;
            const childTag = childEl.tagName.toUpperCase();
            if (childTag === "UL" || childTag === "OL") {
              Array.from(childEl.children).forEach((li) => {
                if (li.tagName.toUpperCase() === "LI") {
                  wrapInside(li);
                }
              });
              frag.appendChild(childEl);
              return;
            }
            if (blockTags.has(childTag)) {
              wrapInside(childEl);
              frag.appendChild(childEl);
              return;
            }
          }
          frag.appendChild(childNode);
        });
        el.parentNode?.replaceChild(frag, el);
      }
    }
  }
}

function createSanitizedFragment(html: string): DocumentFragment {
  const template = document.createElement("template");
  template.innerHTML = html;
  sanitizeNodeTree(template.content);
  return template.content;
}

interface GlobalHtmlListenerProps {
  /** CSS selector for the root container to observe. Defaults to ".marketing-shell". */
  containerSelector?: string;
}

/**
 * GlobalHtmlListener
 *
 * Scans text nodes inside the marketing container for escaped/literal inline HTML
 * tags saved by the CMS rich-text editor (e.g. <span>, <strong>, <em>, <br>, etc.)
 * and renders them as sanitized DOM nodes with their inline styles applied.
 *
 * React-safe: keeps the original React-owned Text node intact (emptied) and renders
 * the sanitized HTML into an adjacent `<span data-windor-html="true">` with
 * `display: contents`, preventing React `removeChild` errors on re-render/unmount
 * and supporting dynamic state updates (tabs, accordions, pagination).
 */
export function GlobalHtmlListener({
  containerSelector = ".marketing-shell",
}: GlobalHtmlListenerProps) {
  const pathname = usePathname();

  useIsomorphicLayoutEffect(() => {
    if (typeof window === "undefined" || !document.body) return;

    const rootEl =
      document.querySelector(containerSelector) || document.body;

    let isProcessing = false;

    const restoreParentTypography = (parent: HTMLElement | null) => {
      if (!parent) return;
      const prev = styledParentMap.get(parent);
      if (prev) {
        parent.style.fontSize = prev.fontSize;
        parent.style.lineHeight = prev.lineHeight;
        styledParentMap.delete(parent);
      }
    };

    const cleanupWrapper = (textNode: Text) => {
      const existing = renderedMap.get(textNode);
      if (existing) {
        restoreParentTypography(existing.parentElement);
        existing.remove();
        renderedMap.delete(textNode);
      }
    };

    const processTextNode = (node: Text) => {
      const val = node.nodeValue;
      const parent = node.parentElement;

      // Skip nodes inside ignored containers or our own rendered wrappers
      if (!parent || isIgnoredElement(parent)) return;
      if (parent.closest("[data-windor-html='true'], [data-no-html-parse]")) {
        return;
      }

      if (!val || !val.includes("<") || !ALLOWED_HTML_REGEX.test(val)) {
        // If React updated a previously-HTML text node to plain text, remove old wrapper
        if (val && val.length > 0 && renderedMap.has(node)) {
          cleanupWrapper(node);
        }
        return;
      }

      try {
        const fragment = createSanitizedFragment(val);
        let wrapper = renderedMap.get(node);

        if (!wrapper) {
          wrapper = document.createElement("span");
          wrapper.setAttribute("data-windor-html", "true");
          wrapper.style.display = "contents";
          renderedMap.set(node, wrapper);
        } else {
          wrapper.textContent = "";
        }

        wrapper.appendChild(fragment);

        // Keep the React-owned Text node in place (empty) so React never throws NotFoundError
        node.nodeValue = "";

        if (wrapper.parentNode !== parent || node.nextSibling !== wrapper) {
          parent.insertBefore(wrapper, node.nextSibling);
        }

        // Sync parent & inner block font-size + proportional line-height when all text shares one font-size
        const hasOtherMeaningfulSiblings = Array.from(parent.childNodes).some(
          (n) =>
            n !== node &&
            n !== wrapper &&
            (n.nodeType !== Node.TEXT_NODE || Boolean(n.textContent?.trim())),
        );
        const soleTypography = !hasOtherMeaningfulSiblings
          ? getSoleFontTypography(wrapper)
          : null;

        if (soleTypography) {
          if (!styledParentMap.has(parent)) {
            styledParentMap.set(parent, {
              fontSize: parent.style.fontSize,
              lineHeight: parent.style.lineHeight,
            });
          }
          const isHeading = /^H[1-6]$/.test(parent.tagName);
          const resolvedLineHeight =
            soleTypography.lineHeight || (isHeading ? "1.2" : "1.5");
          parent.style.fontSize = soleTypography.fontSize;
          parent.style.lineHeight = resolvedLineHeight;
          soleTypography.wrappers.forEach((innerBlock) => {
            if (!innerBlock.style.fontSize) {
              innerBlock.style.fontSize = soleTypography.fontSize;
            }
            if (!innerBlock.style.lineHeight) {
              innerBlock.style.lineHeight = resolvedLineHeight;
            }
          });
        } else {
          restoreParentTypography(parent);
        }
      } catch (err) {
        console.warn("GlobalHtmlListener: failed to parse HTML fragment", err);
      }
    };

    const scanNode = (root: Node) => {
      if (!root) return;

      if (root.nodeType === Node.TEXT_NODE) {
        processTextNode(root as Text);
        return;
      }

      if (root.nodeType !== Node.ELEMENT_NODE) return;

      const element = root as Element;
      if (isIgnoredElement(element)) return;

      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: (textNode) => {
          const p = textNode.parentElement;
          if (!p || isIgnoredElement(p)) {
            return NodeFilter.FILTER_REJECT;
          }
          if (p.closest("[data-windor-html='true'], [data-no-html-parse]")) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      });

      const textNodes: Text[] = [];
      let current = walker.nextNode();
      while (current) {
        textNodes.push(current as Text);
        current = walker.nextNode();
      }

      for (const tNode of textNodes) {
        processTextNode(tNode);
      }
    };

    const runScan = () => {
      if (isProcessing) return;
      isProcessing = true;
      try {
        scanNode(rootEl);
      } finally {
        isProcessing = false;
      }
    };

    // Initial scan synchronously before browser paint (prevents raw <tag> flash)
    runScan();
    rootEl.setAttribute("data-html-ready", "true");

    const observer = new MutationObserver((mutations) => {
      if (isProcessing) return;
      isProcessing = true;
      try {
        for (const mutation of mutations) {
          if (mutation.type === "childList") {
            mutation.removedNodes.forEach((removed) => {
              if (removed.nodeType === Node.TEXT_NODE) {
                cleanupWrapper(removed as Text);
              }
            });
            mutation.addedNodes.forEach((added) => {
              scanNode(added);
            });
          } else if (mutation.type === "characterData") {
            processTextNode(mutation.target as Text);
          }
        }
      } finally {
        isProcessing = false;
      }
    });

    observer.observe(rootEl, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
    };
  }, [pathname, containerSelector]);

  return null;
}

export default GlobalHtmlListener;
