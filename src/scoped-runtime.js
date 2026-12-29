import {
  createIconElementRuntime,
  directoryUrl,
  normalizeKey,
  weightedIconPath
} from "./icon-element.js";

/** @typedef {"regular" | "bold"} IconWeight Artwork weight available in every slice. */

/**
 * The runtime exported by every scoped icon entry point.
 *
 * @typedef {object} ScopedIconApi
 * @property {function(string=): (CustomElementConstructor|undefined)} defineUiStyleIcon Registers the selected icons under `usk-icon` or a supplied tag. A tag owned by another runtime reports an error.
 * @property {function(string=): string[]} iconNames Lists canonical names from the slice in manifest order. An optional family must belong to the slice.
 * @property {function(string, string=, (string|URL)=, string=, IconWeight=): string} resolveIconUrl Resolves artwork from a canonical name or alias. The fifth argument selects weight and defaults to regular. Explicit families, icon names, and variants must belong to the slice.
 * @property {function((string|URL)): string} setAssetBaseUrl Sets the package-root URL for this slice and refreshes its connected icons.
 * @property {function(): string} getAssetBaseUrl Returns the slice's normalized asset base URL.
 */

/**
 * Instantiates a runtime from generated selection data.
 *
 * @private
 * @param {object} selection Generated slice metadata.
 * @param {string[]} selection.styles Canonical family IDs.
 * @param {string[]} selection.icons Canonical icon names.
 * @param {string[]} selection.variants Included artwork variants.
 * @param {Record<string, string>} selection.aliases Icon aliases targeting the slice.
 * @param {Record<string, string>} selection.styleAliases Family aliases targeting the slice.
 * @returns {ScopedIconApi} Runtime functions bound to the slice.
 */
export function createScopedIconRuntime({
  styles,
  icons,
  variants,
  aliases,
  styleAliases
}) {
  const styleIds = new Set(styles);
  const iconIds = new Set(icons);
  const defaultPack = styles.length === 1 ? styles[0] : "organic-modern";
  const defaultVariant = variants[0];
  const { defineUiStyleIcon, getAssetBaseUrl, setAssetBaseUrl } =
    createIconElementRuntime({
      normalizeIconName,
      getPackId,
      resolveIconUrl,
      getUiPackId: (style) => findPackId(style) ?? defaultPack,
      defaultVariant,
      strictSelection: true
    });

  /**
   * Resolves an icon alias included in the selection.
   *
   * @param {string} name Public icon name or alias.
   * @returns {string} Normalized canonical name.
   */
  function normalizeIconName(name) {
    const key = normalizeKey(name);
    return Object.hasOwn(aliases, key) ? aliases[key] : key;
  }

  /**
   * Finds a canonical family in this slice.
   *
   * @param {string} [packOrStyle] Family ID or alias.
   * @returns {string | undefined} Matching family ID.
   */
  function findPackId(packOrStyle) {
    const key = normalizeKey(packOrStyle);
    if (styleIds.has(key)) {
      return key;
    }
    return Object.hasOwn(styleAliases, key) ? styleAliases[key] : undefined;
  }

  /**
   * Resolves a requested family or the slice default.
   *
   * @param {string} [packOrStyle] Family ID or alias.
   * @returns {string} Selected family ID.
   * @throws {RangeError} When the family is outside the slice.
   */
  function getPackId(packOrStyle = defaultPack) {
    const id = findPackId(packOrStyle);
    if (id === undefined) {
      throw new RangeError(`Icon family "${packOrStyle}" is outside this slice.`);
    }
    return id;
  }

  /**
   * Lists the canonical names available for a family in the slice.
   *
   * @param {string} [packOrStyle] Family ID or alias.
   * @returns {string[]} Canonical names in manifest order.
   */
  function iconNames(packOrStyle) {
    getPackId(packOrStyle);
    return [...icons];
  }

  /**
   * Resolves an included icon to its published SVG URL.
   *
   * @param {string} name Canonical icon name or alias.
   * @param {string} [packOrStyle] Family ID or alias.
   * @param {string | URL} [baseUrl] Override for the package-root URL.
   * @param {string} [variant] Included artwork variant.
   * @param {IconWeight} [weight="regular"] Artwork weight.
   * @returns {string} Absolute SVG URL.
   * @throws {RangeError} When a requested selector is outside the slice or the weight is unknown.
   */
  function resolveIconUrl(
    name,
    packOrStyle,
    baseUrl = getAssetBaseUrl(),
    variant = defaultVariant,
    weight = "regular"
  ) {
    const pack = getPackId(packOrStyle);
    const icon = normalizeIconName(name);

    if (!iconIds.has(icon)) {
      throw new RangeError(`Icon "${name}" is outside this slice.`);
    }
    if (!variants.includes(variant)) {
      throw new RangeError(`Icon variant "${variant}" is outside this slice.`);
    }

    const directory = variant === "monochrome" ? "monochrome" : "svg";
    const relativePath = weightedIconPath(`${directory}/${pack}/${icon}.svg`, weight);
    return new URL(relativePath, directoryUrl(baseUrl)).href;
  }

  return {
    defineUiStyleIcon,
    iconNames,
    resolveIconUrl,
    setAssetBaseUrl,
    getAssetBaseUrl
  };
}
