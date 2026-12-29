import {
  createIconElementRuntime,
  directoryUrl,
  normalizeKey,
  weightedIconPath
} from "./icon-element.js";
import {
  aliases,
  contractVersion,
  coreIconIds,
  packageName,
  packageVersion,
  packCount,
  packs,
  packRegistry,
  requiredIconCount,
  styleAliases,
  uiStyleKitCssCompatibility
} from "./registry.js";

let fallbackPack = "organic-modern";
const {
  UiStyleIconElement,
  defineUiStyleIcon,
  getAssetBaseUrl,
  setAssetBaseUrl,
  refreshIcons
} = createIconElementRuntime({
  normalizeIconName,
  getPackId: (packOrStyle) => getPack(packOrStyle).id,
  resolveIconUrl
});

/**
 * Resolves a supported icon alias to its canonical Collection 01 name.
 *
 * @param {string} name Icon name or alias.
 * @returns {string} Canonical icon name when an alias exists.
 */
export function normalizeIconName(name) {
  const normalized = normalizeKey(name);
  return aliases[normalized] ?? normalized;
}

/**
 * Returns a registered Collection 01 family.
 *
 * @param {string} [packOrStyle] Family ID or supported style alias.
 * @returns {Record<string, unknown>} Registry family record.
 * @throws {RangeError} When the family is not part of Collection 01.
 */
export function getPack(packOrStyle = fallbackPack) {
  const normalized = normalizeKey(packOrStyle);
  const id = packRegistry[normalized]
    ? normalized
    : styleAliases[normalized];

  if (!id || !packRegistry[id]) {
    throw new RangeError(`Unknown icon family "${packOrStyle}".`);
  }

  return packRegistry[id];
}

/**
 * Changes the fallback family used when no family is specified.
 *
 * @param {string} packOrStyle Family ID or supported style alias.
 * @returns {string} Canonical family ID.
 */
export function setDefaultPack(packOrStyle) {
  fallbackPack = getPack(packOrStyle).id;

  refreshIcons();

  return fallbackPack;
}

/**
 * Resolves a themed or monochrome SVG URL.
 *
 * @param {string} name Icon name.
 * @param {string} [packOrStyle] Family ID or style alias.
 * @param {string | URL} [baseUrl] Package-root URL.
 * @param {"themed" | "monochrome"} [variant="themed"] Artwork variant.
 * @param {"regular" | "bold"} [weight="regular"] Artwork weight.
 * @returns {string} Absolute SVG URL.
 * @throws {RangeError} When the family, icon, variant, or weight is unknown.
 */
export function resolveIconUrl(
  name,
  packOrStyle,
  baseUrl = getAssetBaseUrl(),
  variant = "themed",
  weight = "regular"
) {
  const iconName = normalizeIconName(name);
  const pack = getPack(packOrStyle);
  const icon = pack.coreIcons.find((candidate) => candidate.id === iconName);

  if (!icon) {
    throw new RangeError(`Unknown icon "${name}" for family "${pack.id}".`);
  }

  if (!["themed", "monochrome"].includes(variant)) {
    throw new RangeError(`Unknown icon variant "${variant}".`);
  }

  const relativePath = variant === "monochrome" ? icon.monochromeFile : icon.file;
  return new URL(weightedIconPath(relativePath, weight), directoryUrl(baseUrl)).href;
}

/**
 * Returns the canonical icon names for a family.
 *
 * @param {string} [packOrStyle] Family ID or style alias.
 * @returns {string[]} Canonical icon names in manifest order.
 */
export function iconNames(packOrStyle = fallbackPack) {
  return getPack(packOrStyle).coreIcons.map(({ id }) => id);
}

defineUiStyleIcon();

export {
  UiStyleIconElement,
  defineUiStyleIcon,
  getAssetBaseUrl,
  setAssetBaseUrl,
  aliases,
  contractVersion,
  coreIconIds,
  packageName,
  packageVersion,
  packCount,
  packs,
  packRegistry,
  requiredIconCount,
  styleAliases,
  uiStyleKitCssCompatibility
};
