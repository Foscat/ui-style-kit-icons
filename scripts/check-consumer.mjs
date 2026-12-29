#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile
} from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { startScopedFixture } from "./scoped-fixture.mjs";

const root = process.cwd();
const packageJson = JSON.parse(
  await readFile(join(root, "package.json"), "utf8")
);
const prefix = "ui-style-kit-icons-consumer-";
const temporaryRoot = await mkdtemp(join(tmpdir(), prefix));
const projectRoot = join(temporaryRoot, "project");
let completed = false;

try {
  const packed = runNpm([
    "pack",
    "--json",
    "--ignore-scripts",
    "--pack-destination",
    temporaryRoot
  ]);
  const [metadata] = JSON.parse(packed);
  const tarball = join(temporaryRoot, basename(metadata.filename));

  await mkdir(projectRoot, { recursive: true });
  await writeFile(
    join(projectRoot, "package.json"),
    `${JSON.stringify(
      {
        name: "ui-style-kit-icons-consumer-check",
        private: true,
        type: "module"
      },
      null,
      2
    )}\n`
  );
  runNpm(
    ["install", "--ignore-scripts", "--no-audit", "--no-fund", tarball],
    projectRoot
  );

  const consumerRequire = createRequire(join(projectRoot, "package.json"));
  const monochromeSpecifier =
    "ui-style-kit-icons/slices/style/neo-noir/category/navigation/monochrome";
  const entrypoints = [
    "ui-style-kit-icons",
    "ui-style-kit-icons/element",
    "ui-style-kit-icons/registry",
    "ui-style-kit-icons/registry.json",
    "ui-style-kit-icons/contract.json",
    "ui-style-kit-icons/css.css",
    "ui-style-kit-icons/css/all.css",
    "ui-style-kit-icons/css/neo-noir.css",
    "ui-style-kit-icons/inline-svg",
    "ui-style-kit-icons/sprite.svg",
    "ui-style-kit-icons/sprites/organic-modern.svg",
    "ui-style-kit-icons/inline-sprites/organic-modern.inline.svg",
    "ui-style-kit-icons/svg/organic-modern/home.svg",
    "ui-style-kit-icons/monochrome/organic-modern/home.svg",
    "ui-style-kit-icons/bold/svg/organic-modern/home.svg",
    "ui-style-kit-icons/bold/monochrome/organic-modern/home.svg",
    "ui-style-kit-icons/bold/sprites/organic-modern.svg",
    "ui-style-kit-icons/bold/inline-sprites/organic-modern.monochrome.inline.svg",
    monochromeSpecifier,
    "ui-style-kit-icons/slices/style/neo-noir/category/navigation/themed"
  ];

  for (const entrypoint of entrypoints) {
    await access(consumerRequire.resolve(entrypoint));
  }

  const runtime = await import(
    pathToFileURL(consumerRequire.resolve("ui-style-kit-icons")).href
  );
  const registry = await import(
    pathToFileURL(consumerRequire.resolve("ui-style-kit-icons/registry")).href
  );

  assert.equal(registry.packs.length, 20);
  assert.equal(registry.packageVersion, packageJson.version);
  assert.equal(runtime.packageVersion, registry.packageVersion);
  assert.equal(runtime.contractVersion, registry.contractVersion);
  assert.equal(runtime.getPack().id, "organic-modern");
  assert.equal(runtime.getPack("editorial").id, "editorial-luxe");
  assert.equal(runtime.getPack("retrofuturism").id, "retrofuturism");
  assert.match(
    runtime.resolveIconUrl("home", "organic-modern"),
    /svg\/organic-modern\/home\.svg$/u
  );
  assert.match(
    runtime.resolveIconUrl("chart", "technical-blueprint"),
    /svg\/technical-blueprint\/chart-bar\.svg$/u
  );
  assert.match(
    runtime.resolveIconUrl(
      "home",
      "organic-modern",
      undefined,
      "monochrome"
    ),
    /monochrome\/organic-modern\/home\.svg$/u
  );
  assert.throws(() => runtime.getPack("synthwave"), RangeError);

  const monochrome = await import(
    pathToFileURL(consumerRequire.resolve(monochromeSpecifier)).href
  );
  assert.equal(monochrome.iconNames().length, 12);
  await access(new URL(monochrome.resolveIconUrl("home")));
  await access(new URL(monochrome.resolveIconUrl("home", undefined, undefined, undefined, "bold")));
  assert.throws(
    () => monochrome.resolveIconUrl("home", undefined, undefined, "themed"),
    RangeError
  );

  // The optional peer must not be required for a clean standalone install.
  await assert.rejects(
    access(join(projectRoot, "node_modules", "ui-style-kit-css"))
  );

  console.log("Fresh standalone tarball install and public entrypoints passed.");
  if (process.argv.includes("--serve")) {
    const fixture = await startScopedFixture(
      join(projectRoot, "node_modules", packageJson.name)
    );
    console.log(`Packed scoped icon fixture running at ${fixture.url}`);
    await new Promise((resolve) => {
      process.once("SIGINT", resolve);
      process.once("SIGTERM", resolve);
    });
    await fixture.close();
  }
  completed = true;
} finally {
  if (completed) {
    await removeSafeTemporaryDirectory(temporaryRoot);
  } else {
    console.error(`Consumer-check artifacts retained at ${temporaryRoot}`);
  }
}

/**
 * Runs npm using the current npm launcher when available.
 *
 * @param {string[]} args npm arguments.
 * @param {string} [cwd=root] Working directory.
 * @returns {string} Standard output.
 */
function runNpm(args, cwd = root) {
  const npmExecPath = process.env.npm_execpath;
  const command = npmExecPath
    ? process.execPath
    : process.platform === "win32"
      ? "npm.cmd"
      : "npm";
  const commandArgs = npmExecPath ? [npmExecPath, ...args] : args;
  const result = spawnSync(command, commandArgs, {
    cwd,
    encoding: "utf8",
    maxBuffer: 4_000_000,
    shell: process.platform === "win32" && !npmExecPath
  });

  if (result.status !== 0) {
    throw new Error(
      [result.error?.message, result.stdout, result.stderr]
        .filter(Boolean)
        .join("\n")
    );
  }

  return result.stdout;
}

/**
 * Removes only the temporary consumer project created by this check.
 *
 * @param {string} directory Temporary project directory.
 * @returns {Promise<void>}
 */
async function removeSafeTemporaryDirectory(directory) {
  const expectedRoot = `${tmpdir()}${sep}${prefix}`;

  if (!directory.startsWith(expectedRoot)) {
    throw new Error(`Refusing to remove unexpected consumer-check path: ${directory}`);
  }

  await rm(directory, { recursive: true, force: true });
}
