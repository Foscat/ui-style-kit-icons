import { inlineSvg } from "../paint/inline-svg.mjs";

const svgCache = new Map();
const moduleBaseUrl = new URL("../", import.meta.url);
const HTMLElementBase = globalThis.HTMLElement ?? class {};

const elementStyle = `
<style>
  :host {
    display: inline-block;
    inline-size: var(--usk-icon-size, 1.25em);
    block-size: var(--usk-icon-size, 1.25em);
    color: inherit;
    line-height: 1;
    vertical-align: -0.125em;
  }
  svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
  }
</style>
`;

/**
 * Normalizes a public icon, family, or alias key.
 *
 * @param {unknown} value User-supplied key.
 * @returns {string} Lowercase kebab-case key.
 */
export function normalizeKey(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replaceAll("_", "-")
    .replace(/\s+/gu, "-");
}

/**
 * Resolves a path-like value to a directory URL.
 *
 * @param {string | URL | undefined} value Directory value.
 * @param {URL} [baseUrl] Resolution base.
 * @returns {URL} URL with a trailing slash.
 */
export function directoryUrl(value, baseUrl = moduleBaseUrl) {
  if (value instanceof URL) {
    return new URL(value.href.endsWith("/") ? value.href : `${value.href}/`);
  }

  const text = String(value ?? "").trim();
  const directory = text ? (text.endsWith("/") ? text : `${text}/`) : "./";

  return new URL(directory, globalThis.document?.baseURI ?? baseUrl);
}

/**
 * Selects the published artwork path for the requested weight.
 *
 * @param {string} relativePath Regular SVG path relative to the package root.
 * @param {"regular" | "bold"} weight Requested artwork weight.
 * @returns {string} SVG path relative to the package root.
 * @throws {RangeError} When the weight is outside Collection 01.
 */
export function weightedIconPath(relativePath, weight) {
  if (weight === "regular") return relativePath;
  if (weight === "bold") return `bold/${relativePath}`;
  throw new RangeError(`Unknown icon weight "${weight}".`);
}

/**
 * Detects unsafe CSS resource references inside SVG text.
 *
 * @param {string} value CSS or attribute text.
 * @returns {boolean} Whether the text can execute or load an external resource.
 */
function containsUnsafeCssReference(value) {
  if (/@import\b|expression\s*\(/iu.test(value)) {
    return true;
  }

  return [...value.matchAll(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/giu)].some(
    ([, , target]) => !target.trim().startsWith("#")
  );
}

/**
 * Sanitizes supplied SVG markup for insertion into a shadow root.
 *
 * @param {string} svgText Complete SVG document.
 * @returns {string} Sanitized inline SVG markup.
 */
function sanitizeSvg(svgText) {
  const normalized = inlineSvg(svgText);
  const documentNode = new DOMParser().parseFromString(normalized, "image/svg+xml");
  const svg = documentNode.documentElement;

  if (
    svg.nodeName.toLowerCase() !== "svg" ||
    documentNode.querySelector("parsererror")
  ) {
    throw new TypeError("The icon response was not a valid SVG document.");
  }

  svg
    .querySelectorAll(
      [
        "a",
        "animate",
        "animateMotion",
        "animateTransform",
        "audio",
        "discard",
        "embed",
        "foreignObject",
        "iframe",
        "image",
        "object",
        "script",
        "set",
        "source",
        "track",
        "video"
      ].join(",")
    )
    .forEach((node) => node.remove());

  for (const style of svg.querySelectorAll("style")) {
    if (containsUnsafeCssReference(style.textContent ?? "")) {
      style.remove();
    }
  }

  for (const node of [svg, ...svg.querySelectorAll("*")]) {
    for (const attribute of [...node.attributes]) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim();

      if (
        name.startsWith("on") ||
        (["href", "xlink:href", "src"].includes(name) &&
          !value.startsWith("#")) ||
        containsUnsafeCssReference(value)
      ) {
        node.removeAttribute(attribute.name);
      }
    }
  }

  svg.removeAttribute("width");
  svg.removeAttribute("height");
  svg.removeAttribute("role");
  svg.removeAttribute("aria-label");
  svg.removeAttribute("aria-labelledby");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("part", "svg");

  return svg.outerHTML;
}

/**
 * Loads and caches a sanitized SVG document.
 *
 * @param {string} url SVG URL.
 * @returns {Promise<string>} Sanitized inline SVG markup.
 */
async function loadSvg(url) {
  if (!svgCache.has(url)) {
    const request = fetch(url).then(async (response) => {
      if (!response.ok) {
        throw new Error(`Unable to load icon (${response.status}).`);
      }

      return sanitizeSvg(await response.text());
    });

    svgCache.set(url, request);
    request.catch(() => {
      if (svgCache.get(url) === request) {
        svgCache.delete(url);
      }
    });
  }

  return svgCache.get(url);
}

/**
 * Creates an icon element runtime for a caller's artwork selection.
 *
 * @param {object} options Runtime configuration.
 * @param {function(string): string} options.normalizeIconName Canonical icon lookup.
 * @param {function(string=): string} options.getPackId Explicit family lookup.
 * @param {function(string, string, (string|URL), string, string): string} options.resolveIconUrl Artwork URL resolver.
 * @param {function(string=): string} [options.getUiPackId] Ambient style lookup.
 * @param {string} [options.defaultVariant="themed"] Default artwork variant.
 * @param {boolean} [options.strictSelection=false] Enforce the scoped selection on explicit attributes.
 * @returns {object} Element constructor, registration, and asset base controls.
 */
export function createIconElementRuntime({
  normalizeIconName,
  getPackId,
  resolveIconUrl,
  getUiPackId = getPackId,
  defaultVariant = "themed",
  strictSelection = false
}) {
  const liveIcons = new Set();
  let fallbackAssetBaseUrl = moduleBaseUrl;
  let observer;

  /**
   * Sets the package root used to load SVG artwork.
   *
   * @param {string | URL} value Package-root URL.
   * @returns {string} Normalized absolute URL.
   */
  function setAssetBaseUrl(value) {
    fallbackAssetBaseUrl = directoryUrl(value);

    refreshIcons();

    return fallbackAssetBaseUrl.href;
  }

  /**
   * Returns the active package-root URL.
   *
   * @returns {string} Absolute asset base URL.
   */
  function getAssetBaseUrl() {
    return fallbackAssetBaseUrl.href;
  }

  /**
   * Refreshes connected elements after this runtime's settings change.
   *
   * @returns {void}
   */
  function refreshIcons() {
    for (const icon of liveIcons) {
      icon.refresh();
    }
  }

  /**
   * Installs the shared observer for contextual family and asset-root changes.
   *
   * @returns {void}
   */
  function ensureObserver() {
    if (observer || typeof MutationObserver === "undefined") {
      return;
    }

    observer = new MutationObserver(refreshIcons);

    observer.observe(document.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-ui", "data-icon-pack", "data-icon-base"]
    });
  }

  /**
   * Resolves the closest family scope for an icon element.
   *
   * @param {Element} element Icon element.
   * @returns {string} Canonical family ID.
   */
  function contextualPackId(element) {
    const explicit = element.getAttribute("pack");

    if (explicit) {
      return getPackId(explicit);
    }

    const packScope = element.closest("[data-icon-pack]");

    if (packScope?.dataset.iconPack) {
      return getPackId(packScope.dataset.iconPack);
    }

    const uiScope = element.closest("[data-ui]");
    return getUiPackId(uiScope?.dataset.ui);
  }

  /**
   * Resolves the closest package-root scope for an icon element.
   *
   * @param {Element} element Icon element.
   * @returns {URL} Package-root URL.
   */
  function contextualAssetBaseUrl(element) {
    const explicit = element.getAttribute("asset-base");

    if (explicit) {
      return directoryUrl(explicit);
    }

    const scope = element.closest("[data-icon-base]");
    return scope?.dataset.iconBase
      ? directoryUrl(scope.dataset.iconBase)
      : fallbackAssetBaseUrl;
  }

  /**
   * Theme-aware custom element for Collection 01 artwork.
   */
  class UiStyleIconElement extends HTMLElementBase {
    static observedAttributes = [
      "name",
      "pack",
      "label",
      "size",
      "asset-base",
      "variant",
      "weight"
    ];

    #renderId = 0;
    #root;

    /** Creates the shadow root and reserves the icon's space during loading. */
    constructor() {
      super();
      this.#root = this.attachShadow({ mode: "open" });
      this.#root.innerHTML = elementStyle;
    }

    /** Starts rendering and observes contextual changes while connected. */
    connectedCallback() {
      liveIcons.add(this);
      ensureObserver();
      this.refresh();
    }

    /** Removes the element from the runtime's connected instances. */
    disconnectedCallback() {
      liveIcons.delete(this);
    }

    /** Updates the artwork when a public attribute changes. */
    attributeChangedCallback() {
      if (this.isConnected) {
        this.refresh();
      }
    }

    get name() {
      return this.getAttribute("name") ?? "";
    }

    set name(value) {
      this.setAttribute("name", value);
    }

    get pack() {
      return contextualPackId(this);
    }

    /** @returns {string} Requested artwork variant or the configured default. */
    get variant() {
      const variant = this.getAttribute("variant");
      if (strictSelection) {
        return variant ?? defaultVariant;
      }
      return variant === "monochrome" ? variant : defaultVariant;
    }

    /** @param {string} value Requested variant, or an empty value to use the default. */
    set variant(value) {
      if (!value || (!strictSelection && value === "themed")) {
        this.removeAttribute("variant");
      } else {
        this.setAttribute("variant", value);
      }
    }

    /** @returns {string} Requested artwork weight or the regular default. */
    get weight() {
      return this.getAttribute("weight") ?? "regular";
    }

    /** @param {string} value Artwork weight, or an empty value to restore the default. */
    set weight(value) {
      if (value) {
        this.setAttribute("weight", value);
      } else {
        this.removeAttribute("weight");
      }
    }

    /**
     * Reloads artwork after a public property or contextual scope changes.
     *
     * @returns {void}
     */
    refresh() {
      const renderId = ++this.#renderId;
      const name = normalizeIconName(this.name);
      const variant = this.variant;
      const weight = this.weight;
      const label = this.getAttribute("label")?.trim();
      const size = this.getAttribute("size")?.trim();
      let packId;
      let url;

      try {
        packId = contextualPackId(this);
        url = resolveIconUrl(
          name,
          packId,
          contextualAssetBaseUrl(this),
          variant,
          weight
        );
      } catch (error) {
        this.#renderError(error, name, variant);
        return;
      }

      this.dataset.pack = packId;
      this.dataset.variant = variant;
      this.dataset.weight = weight;
      this.toggleAttribute("data-loading", true);
      this.removeAttribute("data-error");

      if (label) {
        this.setAttribute("role", "img");
        this.setAttribute("aria-label", label);
        this.removeAttribute("aria-hidden");
      } else {
        this.removeAttribute("role");
        this.removeAttribute("aria-label");
        this.setAttribute("aria-hidden", "true");
      }

      if (size) {
        this.style.setProperty("--usk-icon-size", size);
      } else {
        this.style.removeProperty("--usk-icon-size");
      }

      loadSvg(url)
        .then((svg) => {
          if (renderId !== this.#renderId || !this.isConnected) {
            return;
          }

          this.#root.innerHTML = `${elementStyle}${svg}`;
          this.toggleAttribute("data-loading", false);
          this.dispatchEvent(
            new CustomEvent("usk-icon-load", {
              bubbles: true,
              composed: true,
              detail: { name, pack: packId, variant, url }
            })
          );
        })
        .catch((error) => {
          if (renderId === this.#renderId && this.isConnected) {
            this.#renderError(error, name, variant);
          }
        });
    }

    /**
     * Renders an empty fallback and reports a load or contract error.
     *
     * @param {unknown} error Failure value.
     * @param {string} [name] Requested icon name.
     * @param {string} [variant] Requested variant.
     * @returns {void}
     */
    #renderError(error, name = this.name, variant = this.variant) {
      this.toggleAttribute("data-loading", false);
      this.setAttribute("data-error", "");
      this.#root.innerHTML = elementStyle;
      this.dispatchEvent(
        new CustomEvent("usk-icon-error", {
          bubbles: true,
          composed: true,
          detail: { name, pack: this.getAttribute("pack") ?? "", variant, error }
        })
      );
    }
  }

  /**
   * Registers this runtime's custom element under the requested tag.
   *
   * @param {string} [tagName="usk-icon"] Custom-element tag name.
   * @returns {CustomElementConstructor | undefined} Registered constructor.
   */
  function defineUiStyleIcon(tagName = "usk-icon") {
    const registry = globalThis.customElements;
    if (!registry) {
      return undefined;
    }

    const registered = registry.get(tagName);
    if (registered) {
      if (strictSelection && !(registered.prototype instanceof UiStyleIconElement)) {
        throw new Error(
          `The custom element "${tagName}" is already registered. Choose another tag for this icon slice.`
        );
      }
      return registered;
    }

    const elementClass = strictSelection
      ? class extends UiStyleIconElement {}
      : UiStyleIconElement;
    registry.define(tagName, elementClass);
    return elementClass;
  }

  return {
    UiStyleIconElement,
    defineUiStyleIcon,
    getAssetBaseUrl,
    setAssetBaseUrl,
    refreshIcons
  };
}
