import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { inlineSvg } from "../paint/inline-svg.mjs";
import { createBoldSvg } from "../src/bold-artwork.mjs";

test("bold artwork strengthens outlines and filled silhouettes using their existing paint", async () => {
  const [outline, solid, keyline] = await Promise.all(
    [
      "svg/minimal-saas/search.svg",
      "monochrome/data-terminal/search.svg",
      "svg/maximalist/checkbox-checked.svg"
    ].map(async (file) => inlineSvg(await readFile(new URL(`../${file}`, import.meta.url), "utf8")))
  );

  const boldOutline = createBoldSvg(outline);
  const circle = boldOutline.match(/<circle\b[^>]+>/u)?.[0] ?? "";
  assert.ok(Number(circle.match(/stroke-width="([^"]+)"/u)?.[1]) > 1.75);
  assert.match(boldOutline, /style="stroke:var\(--usi-ink, currentColor\)"/u);
  assert.match(boldOutline, /viewBox="0 0 24 24".*aria-label="Search"/u);

  const boldSolid = createBoldSvg(solid);
  assert.match(boldSolid, /<path\b[^>]+fill="currentColor"[^>]+fill-rule="evenodd"[^>]+stroke="currentColor"/u);
  assert.doesNotMatch(boldSolid, /var\(/u);

  const boldKeyline = createBoldSvg(keyline);
  assert.match(boldKeyline, /stroke-width="var\(--usi-keyline-width, 0\)"/u);
  assert.match(
    boldKeyline,
    /style="fill:var\(--usi-primary, currentColor\);stroke:var\(--usi-primary, currentColor\)"/u
  );
  assert.match(boldKeyline, /fill="none"[^>]+data-fill-role="on-primary"[^>]*stroke="none"|stroke="none"[^>]+fill="none"[^>]+data-fill-role="on-primary"/u);
});
