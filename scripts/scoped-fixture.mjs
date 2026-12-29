import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, relative, sep } from "node:path";
import { setTimeout } from "node:timers/promises";

const scope = "ui-style-kit-icons/slices/style/neo-noir/category/navigation";
const fixtureUrl = new URL("../tests/fixtures/scoped-element.html", import.meta.url);
const mimeTypes = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".svg": "image/svg+xml"
};

/**
 * Serves the fixture and its exact package dependencies on a loopback port.
 *
 * @param {string} packageRoot Repository or installed package root.
 * @returns {Promise<object>} Fixture URL, package routes, and close function.
 */
export async function startScopedFixture(packageRoot) {
  const require = createRequire(join(packageRoot, "package.json"));
  const imports = {};
  const paths = new Map();

  for (const variant of ["monochrome", "themed"]) {
    const specifier = `${scope}/${variant}`;
    imports[specifier] = addFile(relative(packageRoot, require.resolve(specifier)));
  }
  const paint = addFile(relative(packageRoot, require.resolve("ui-style-kit-icons/css/neo-noir.css")));
  for (const file of [
    "dist/icon-element.js",
    "dist/scoped-runtime.js",
    "paint/inline-svg.mjs",
    "paint/icon-themes.css",
    "paint/neo-noir-paint.css",
    "svg/neo-noir/home.svg",
    "monochrome/neo-noir/home.svg",
    "bold/svg/neo-noir/home.svg",
    "bold/monochrome/neo-noir/home.svg"
  ]) {
    addFile(file);
  }

  const html = (await readFile(fixtureUrl, "utf8"))
    .replace("__PAINT_URL__", paint)
    .replace("__IMPORT_MAP__", JSON.stringify({ imports }));
  const server = createServer(async (request, response) => {
    const pathname = request.url?.split("?")[0];
    if (pathname === "/") {
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      response.end(html);
      return;
    }

    const file = paths.get(pathname);
    if (!file) {
      response.writeHead(404).end();
      return;
    }

    try {
      const data = await readFile(file);
      if (file.endsWith(join("monochrome", "neo-noir", "home.svg"))) {
        await setTimeout(450);
      }
      response.writeHead(200, { "content-type": mimeTypes[extname(file)] });
      response.end(data);
    } catch {
      response.writeHead(500).end();
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  return {
    url: `http://127.0.0.1:${server.address().port}/`,
    assetPaths: [...paths.keys()],
    close: () => new Promise((resolve) => server.close(resolve))
  };

  /**
   * Registers a static file route for an approved fixture dependency.
   *
   * @param {string} file Path relative to the package root.
   * @returns {string} Fixture URL path.
   */
  function addFile(file) {
    const path = `/package/${file.split(sep).join("/")}`;
    paths.set(path, join(packageRoot, file));
    return path;
  }
}

/**
 * Checks scoped icon loading, paint, recovery, and dependency isolation.
 *
 * @param {Browser} browser Playwright browser.
 * @param {string} packageRoot Built package root.
 * @returns {Promise<void>}
 */
export async function verifyScopedFixture(browser, packageRoot) {
  const fixture = await startScopedFixture(packageRoot);
  const page = await browser.newPage();
  const requests = new Set();
  page.on("request", (request) => requests.add(new URL(request.url()).pathname));

  try {
    await page.goto(fixture.url);
    await page.waitForFunction(() =>
      [...document.querySelectorAll("output")].every((status) => status.value === "Ready")
    );
    const state = await page.evaluate(() => {
      const mono = document.getElementById("mono");
      const themed = document.getElementById("themed");
      return {
        loading: mono.dataset.startedLoading,
        loadingWidth: Number(mono.dataset.loadingWidth),
        loadedWidth: mono.getBoundingClientRect().width,
        role: mono.getAttribute("role"),
        label: mono.getAttribute("aria-label"),
        pack: mono.dataset.pack,
        monoFill: getComputedStyle(mono.shadowRoot.querySelector("path")).fill,
        themedFill: getComputedStyle(themed.shadowRoot.querySelector("path")).fill
      };
    });
    assert.deepEqual(state, {
      loading: "true",
      loadingWidth: 32,
      loadedWidth: 32,
      role: "img",
      label: "Monochrome home",
      pack: "neo-noir",
      monoFill: "rgb(240, 176, 102)",
      themedFill: "rgb(237, 243, 255)"
    });

    await page.getByRole("button", { name: "Request cart" }).click();
    assert.equal(await page.locator("#mono[data-error]").count(), 1);
    assert.match(await page.locator("#mono-status").textContent(), /outside this slice/u);
    await page.getByRole("button", { name: "Restore home" }).click();
    await page.waitForFunction(() =>
      document.getElementById("mono-status").value === "Ready"
    );
    assert.equal(await page.locator("#mono[data-error]").count(), 0);

    const boldLoading = await page.evaluate(() => {
      const mono = document.getElementById("mono");
      document.getElementById("themed").weight = "bold";
      mono.weight = "bold";
      return {
        loading: mono.hasAttribute("data-loading"),
        width: mono.getBoundingClientRect().width
      };
    });
    assert.deepEqual(boldLoading, { loading: true, width: 32 });
    await page.waitForFunction(() =>
      ["mono", "themed"].every((id) =>
        document.getElementById(id).shadowRoot.querySelector('svg[data-icon-weight="bold"]')
      )
    );
    assert.equal(await page.locator("#mono").getAttribute("data-loading"), null);
    assert.equal(await page.locator("#mono").getAttribute("aria-label"), "Monochrome home");

    const missingArtwork = "/unavailable/bold/monochrome/neo-noir/home.svg";
    await page.locator("#mono").evaluate((icon) => icon.setAttribute("asset-base", "/unavailable/"));
    await page.locator("#mono[data-error]").waitFor();
    assert.match(await page.locator("#mono-status").textContent(), /Unable to load icon \(404\)/u);
    assert.equal(await page.locator("#mono[data-loading]").count(), 0);

    await page.locator("#mono").evaluate((icon) => {
      icon.removeAttribute("asset-base");
      icon.removeAttribute("weight");
    });
    await page.waitForFunction(() => {
      const mono = document.getElementById("mono");
      const svg = mono.shadowRoot.querySelector("svg");
      return svg && !svg.hasAttribute("data-icon-weight") && !mono.hasAttribute("data-loading");
    });
    assert.equal(await page.locator("#mono[data-error]").count(), 0);
    assert.deepEqual([...requests].sort(), ["/", ...fixture.assetPaths, missingArtwork].sort());
    console.log("Scoped icon browser fixture passed.");
  } finally {
    await page.close();
    await fixture.close();
  }
}
