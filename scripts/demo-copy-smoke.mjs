import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const expectedHtml =
  '<usk-icon name="chart-bar" pack="neo-noir" variant="monochrome" size="32px" label="Chart bar"></usk-icon>';
const defaultHtml =
  '<usk-icon name="home" pack="retrofuturism" variant="themed" size="24px" label="Home"></usk-icon>';

const expectedReact = [
  "export default function StudioIcon() {",
  "  return (",
  "    <usk-icon",
  '      name="chart-bar"',
  '      data-icon-pack="neo-noir"',
  '      variant="monochrome"',
  '      size="32px"',
  '      label="Chart bar"',
  "    />",
  "  );",
  "}"
].join("\n");

/**
 * Exercises catalog discovery, code preview, clipboard, and keyboard fallback.
 *
 * @param {Browser} browser Playwright browser.
 * @param {string} baseUrl Local studio URL.
 * @returns {Promise<void>}
 */
export async function verifyDemoCopy(browser, baseUrl) {
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
    reducedMotion: "reduce"
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);

  try {
    await page.goto(baseUrl);
    const formats = page.getByRole("group", { name: "Code format" });
    const htmlBadge = formats.getByRole("button", { name: "HTML", exact: true });
    const reactBadge = formats.getByRole("button", { name: "React", exact: true });
    const svgBadge = formats.getByRole("button", { name: "SVG", exact: true });
    const preview = page.locator("#export-code");
    const downloadButton = page.getByRole("button", { name: "Download SVG" });
    const inheritStyle = page.getByRole("checkbox", { name: "Inherit style from app" });

    await preview.waitFor();
    assert.equal(await preview.inputValue(), defaultHtml);
    assert.equal(await htmlBadge.getAttribute("aria-pressed"), "true");
    assert.equal(await downloadButton.isVisible(), false);
    assert.equal(await inheritStyle.isChecked(), false);
    assert.equal(await preview.getAttribute("readonly"), "");
    assert.equal(await page.locator("#weight").count(), 1);
    assert.equal(await page.locator("#weight").inputValue(), "regular");

    const quickStart = page.locator("#consumer-quick-start");
    assert.equal(await quickStart.evaluate((details) => details.open), false);
    await quickStart.getByText("Quick start", { exact: true }).click();
    assert.equal(await quickStart.getByText("npm install ui-style-kit-icons").isVisible(), true);

    await page.selectOption("#style", "neo-noir");
    await page.selectOption("#paint", "monochrome");
    await page.selectOption("#size", "32");
    const reset = page.getByRole("button", { name: "Clear filters" });
    assert.equal(await reset.isVisible(), false);
    const search = page.locator("#search");
    const category = page.locator("#category");
    await search.fill("chart");
    await category.selectOption("reports");
    await page.locator('[data-icon="chart-bar"]').click();
    assert.match(await page.locator("#icon-aliases").innerText(), /\bchart\b/u);
    await reset.click();
    assert.equal(await search.inputValue(), "");
    assert.equal(await category.inputValue(), "");
    assert.equal(await page.locator("#results").innerText(), "174 icons");
    assert.equal(await search.evaluate((input) => document.activeElement === input), true);
    assert.equal(await reset.isVisible(), false);

    assert.equal(await preview.inputValue(), expectedHtml);
    await inheritStyle.check();
    assert.equal(await preview.inputValue(), expectedHtml.replace(' pack="neo-noir"', ""));
    const copyHtml = page.getByRole("button", { name: "Copy HTML", exact: true });
    await copyHtml.click();
    await waitForCopyStatus(page, "HTML copied");
    assert.equal(await readClipboardText(page), await preview.inputValue());
    await inheritStyle.uncheck();
    await copyHtml.click();
    await waitForCopyStatus(page, "HTML copied");

    await reactBadge.focus();
    await page.keyboard.press("Space");
    assert.equal(await reactBadge.getAttribute("aria-pressed"), "true");
    assert.equal(await htmlBadge.getAttribute("aria-pressed"), "false");
    assert.equal(await preview.inputValue(), expectedReact);
    assert.equal(await readClipboardText(page), expectedHtml);
    await page.selectOption("#size", "48");
    assert.match(await preview.inputValue(), /size="48px"/u);
    await page.selectOption("#size", "32");
    await inheritStyle.check();
    assert.equal(await preview.inputValue(), expectedReact.replace('      data-icon-pack="neo-noir"\n', ""));
    const copyReact = page.getByRole("button", { name: "Copy React", exact: true });
    await copyReact.click();
    await waitForCopyStatus(page, "React copied");
    assert.equal(await readClipboardText(page), await preview.inputValue());

    await svgBadge.click();
    assert.equal(await svgBadge.getAttribute("aria-pressed"), "true");
    assert.equal(await reactBadge.getAttribute("aria-pressed"), "false");
    assert.equal(await inheritStyle.isVisible(), false);
    await page.selectOption("#paint", "svg");
    const themedSvg = await preview.inputValue();
    await page.selectOption("#theme", "arctic-indigo");
    const recoloredSvg = await preview.inputValue();
    assert.notEqual(recoloredSvg, themedSvg);
    await page.selectOption("#mode", "dark");
    assert.notEqual(await preview.inputValue(), recoloredSvg);
    await page.selectOption("#paint", "monochrome");
    await page.getByRole("button", { name: "Copy SVG", exact: true }).click();
    await waitForCopyStatus(page, "SVG copied");
    const copiedSvg = await readClipboardText(page);
    assert.match(copiedSvg, /^<svg\b/u);
    assert.match(copiedSvg, /aria-label="Chart bar"/u);
    assert.match(copiedSvg, /currentColor/u);
    assert.equal(copiedSvg, await preview.inputValue());
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      downloadButton.click()
    ]);
    assert.equal(download.suggestedFilename(), "neo-noir-chart-bar.svg");
    const downloadedSvg = await readFile(await download.path(), "utf8");
    assert.equal(downloadedSvg.replaceAll("\r\n", "\n"), copiedSvg);

    await page.selectOption("#weight", "bold");
    assert.equal(await page.locator("#icon-name").innerText(), "chart-bar");
    assert.equal(await page.locator("#size-samples svg[data-icon-weight=bold]").count(), 3);
    assert.equal(await page.locator('#icons [data-icon="chart-bar"] svg[data-icon-weight=bold]').count(), 1);
    const boldSvg = await preview.inputValue();
    assert.match(boldSvg, /data-icon-weight="bold"/u);
    assert.match(boldSvg, /currentColor/u);
    assert.notEqual(boldSvg, copiedSvg);
    const [boldDownload] = await Promise.all([
      page.waitForEvent("download"),
      downloadButton.click()
    ]);
    assert.equal(boldDownload.suggestedFilename(), "neo-noir-chart-bar-bold.svg");
    assert.equal((await readFile(await boldDownload.path(), "utf8")).replaceAll("\r\n", "\n"), boldSvg);

    await htmlBadge.click();
    assert.equal(
      await preview.inputValue(),
      expectedHtml.replace(' pack="neo-noir"', "").replace(' size=', ' weight="bold" size=')
    );
    await reactBadge.click();
    assert.match(await preview.inputValue(), /weight="bold"/u);
    await svgBadge.click();
    await page.selectOption("#paint", "svg");
    const themedBold = await preview.inputValue();
    assert.match(themedBold, /data-icon-weight="bold"/u);
    await page.selectOption("#mode", "contrast");
    assert.notEqual(await preview.inputValue(), themedBold);
    await page.selectOption("#paint", "monochrome");
    await page.selectOption("#weight", "regular");
    assert.equal(await preview.inputValue(), copiedSvg);

    await reactBadge.click();
    assert.equal(await inheritStyle.isChecked(), true);
    await verifyCopyFallback(page, copyReact, await preview.inputValue());
    console.log("Icon Studio quick start, icon filters, code preview, and clipboard passed.");
  } finally {
    await context.close();
  }
}

/**
 * Reads copied text with platform line endings normalized for comparison.
 *
 * @param {Page} page Browser page with clipboard permission.
 * @returns {Promise<string>} Clipboard text with LF line endings.
 */
async function readClipboardText(page) {
  const text = await page.evaluate(() => navigator.clipboard.readText());
  return text.replaceAll("\r\n", "\n");
}

/**
 * Waits for the visible copy status after an asynchronous clipboard attempt.
 *
 * @param {Page} page Browser page.
 * @param {string} text Expected status.
 * @returns {Promise<void>}
 */
async function waitForCopyStatus(page, text) {
  await page.waitForFunction(
    (expected) => document.getElementById("copy-status")?.textContent === expected,
    text
  );
}

/**
 * Forces a pending clipboard write to fail and verifies manual copying.
 *
 * @param {Page} page Browser page.
 * @param {Locator} trigger React copy button.
 * @param {string} snippet Preview shown before the copy attempt.
 * @returns {Promise<void>}
 */
async function verifyCopyFallback(page, trigger, snippet) {
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: () => new Promise((_, reject) => {
          window.rejectCopy = () => reject(new DOMException("Clipboard denied", "NotAllowedError"));
        })
      }
    });
  });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await waitForCopyStatus(page, "Copying React…");
  await page.evaluate(() => window.rejectCopy());

  const dialog = page.getByRole("dialog", { name: "Copy React" });
  const code = dialog.getByRole("textbox", { name: "React component" });
  await code.waitFor();
  assert.deepEqual(await code.evaluate((input) => ({
    text: input.value,
    selected: input.value.slice(input.selectionStart, input.selectionEnd),
    focused: document.activeElement === input
  })), {
    text: snippet,
    selected: snippet,
    focused: true
  });
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.waitForFunction(() => document.activeElement?.id === "copy");
}
