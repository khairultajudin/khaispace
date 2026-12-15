import assert from "node:assert/strict";
import test from "node:test";
import { renderSafeChapter } from "./safe-html.ts";

test("script tags and their bodies are removed", () => {
  const out = renderSafeChapter("<p>Safe</p><script>window.__pwned = 1</script><p>Text</p>");
  assert.deepEqual(out, ["Safe", "Text"]);
  assert.equal(out.join(" ").includes("pwned"), false);
});

test("event handlers and javascript URLs never survive", () => {
  const out = renderSafeChapter(
    '<p onclick="alert(1)">Hi</p><a href="javascript:alert(2)">Link</a><img src=x onerror=alert(3)>',
  );
  assert.deepEqual(out, ["Hi", "Link"]);
});

test("block tags become separate paragraphs and entities are decoded", () => {
  const out = renderSafeChapter(
    '<p>A &amp; B</p>\n<div class="scene-divider">---</div>\n<p class="dialogue">&lt;quoted&gt;</p>',
  );
  assert.deepEqual(out, ["A & B", "---", "<quoted>"]);
});

test("plain text without markup is preserved and blank lines dropped", () => {
  assert.deepEqual(renderSafeChapter("First paragraph\n\nSecond paragraph"), [
    "First paragraph",
    "Second paragraph",
  ]);
});
