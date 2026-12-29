import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("Neo-Noir navigation monochrome import resolves only its selected icons", async () => {
  const slice = await import(
    "ui-style-kit-icons/slices/style/neo-noir/category/navigation/monochrome"
  );
  const baseUrl = "https://cdn.example.test/icons/";

  assert.equal(slice.iconNames().length, 12);
  assert.ok(slice.iconNames().includes("home"));
  assert.equal(
    slice.resolveIconUrl("home", undefined, baseUrl),
    `${baseUrl}monochrome/neo-noir/home.svg`
  );
  assert.throws(() => slice.resolveIconUrl("cart"), RangeError);
  assert.throws(() => slice.resolveIconUrl("home", "bento"), RangeError);
  assert.throws(
    () => slice.resolveIconUrl("home", undefined, baseUrl, "themed"),
    RangeError
  );
});

test("every style, category and variant combination matches the manifest", async () => {
  const manifest = JSON.parse(
    await readFile(new URL("../manifest.json", import.meta.url), "utf8")
  );
  const icons = Object.entries(manifest.icons);
  const families = [null, ...Object.keys(manifest.styles)];
  const categories = [null, ...new Set(icons.map(([, icon]) => icon.category))];
  const variants = [null, "themed", "monochrome"];

  for (const family of families) {
    for (const category of categories) {
      for (const variant of variants) {
        if (family || category || variant) {
          await verifySlice({ family, category, variant }, icons);
        }
      }
    }
  }
});

/**
 * Checks a package subpath against an independent selection from the manifest.
 *
 * @param {object} selection Scope being checked.
 * @param {string | null} selection.family Optional canonical family.
 * @param {string | null} selection.category Optional icon category.
 * @param {string | null} selection.variant Optional artwork variant.
 * @param {Array<Array>} icons Manifest icon entries.
 * @returns {Promise<void>}
 */
async function verifySlice({ family, category, variant }, icons) {
  const parts = ["ui-style-kit-icons/slices"];
  if (family) parts.push("style", family);
  if (category) parts.push("category", category);
  if (variant) parts.push(variant);
  const specifier = parts.join("/");
  const slice = await import(specifier);
  const expected = icons
    .filter(([, icon]) => !category || icon.category === category)
    .map(([name]) => name);
  assert.deepEqual(slice.iconNames(), expected, specifier);

  const base = "https://cdn.example.test/icons/";
  const pack = family ?? "organic-modern";
  const supported = variant ? [variant] : ["themed", "monochrome"];
  for (const appearance of supported) {
    const directory = appearance === "monochrome" ? "monochrome" : "svg";
    assert.equal(
      slice.resolveIconUrl(expected[0], undefined, base, appearance),
      `${base}${directory}/${pack}/${expected[0]}.svg`,
      specifier
    );
    assert.equal(
      slice.resolveIconUrl(expected[0], undefined, base, appearance, "bold"),
      `${base}bold/${directory}/${pack}/${expected[0]}.svg`,
      specifier
    );
  }
}

test("scopes resolve public aliases and keep their asset bases independent", async () => {
  const reports = await import("ui-style-kit-icons/slices/category/reports/themed");
  const neoNoir = await import("ui-style-kit-icons/slices/style/neo-noir");
  const originalBase = reports.getAssetBaseUrl();
  const base = "https://cdn.example.test/slices";

  try {
    assert.equal(reports.setAssetBaseUrl(base), `${base}/`);
    assert.equal(reports.getAssetBaseUrl(), `${base}/`);
    assert.equal(neoNoir.getAssetBaseUrl(), originalBase);
    assert.equal(
      reports.resolveIconUrl("chart", "editorial"),
      `${base}/svg/editorial-luxe/chart-bar.svg`
    );
    assert.throws(() => reports.resolveIconUrl("constructor"), RangeError);
    assert.equal(reports.defineUiStyleIcon(), undefined);
  } finally {
    reports.setAssetBaseUrl(originalBase);
  }
});
