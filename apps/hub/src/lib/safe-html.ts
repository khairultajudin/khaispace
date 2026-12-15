// Renders fetched chapter markup as plain paragraphs without ever injecting
// HTML into the DOM. No sanitizer package is needed: every tag is removed, so
// scripts, event handlers and javascript: URLs cannot execute.

const SCRIPT_OR_STYLE = /<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const BLOCK_END = /<\/(?:p|div|h[1-6]|li|blockquote|section|article)\s*>/gi;
const LINE_BREAK = /<br\s*\/?\s*>/gi;
const ANY_TAG = /<[^>]*>/g;

function decodeEntities(value: string): string {
  return value
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&");
}

export function renderSafeChapter(content: unknown): string[] {
  if (typeof content !== "string" || content.length === 0) return [];
  const withoutActiveTags = content.replace(SCRIPT_OR_STYLE, "");
  const withBreaks = withoutActiveTags
    .replace(BLOCK_END, "\n")
    .replace(LINE_BREAK, "\n")
    .replace(ANY_TAG, "");
  return decodeEntities(withBreaks)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
