// Generated from src/bold-artwork.mjs by npm run build.
(() => {
  "use strict";

  const defaultPaint = {
    fill: "black",
    fillFallback: "black",
    fillOpacity: "1",
    stroke: "none",
    strokeWidth: "1"
  };

  /**
   * Finds the authored CSS paint on a normalized SVG tag.
   *
   * @param {string} style Inline CSS declarations emitted by the artwork.
   * @param {"fill" | "stroke"} property Paint property to read.
   * @returns {string | undefined} Paint value, including any CSS variable.
   */
  function inlinePaint(style, property) {
    const declaration = style.split(";").find((part) =>
      part.slice(0, part.indexOf(":")).trim() === property
    );
    return declaration?.slice(declaration.indexOf(":") + 1).trim();
  }

  /**
   * Resolves presentation attributes and inline paint through SVG containers.
   *
   * @param {Record<string, string>} attributes Attributes on the current tag.
   * @param {typeof defaultPaint} inherited Paint inherited from its container.
   * @returns {typeof defaultPaint} Effective paint before the bold treatment.
   */
  function resolvePaint(attributes, inherited) {
    const style = attributes.style ?? "";

    return {
      fill: inlinePaint(style, "fill") ?? attributes.fill ?? inherited.fill,
      fillFallback: attributes.fill ?? inherited.fillFallback,
      fillOpacity: attributes["fill-opacity"] ?? inherited.fillOpacity,
      stroke: inlinePaint(style, "stroke") ?? attributes.stroke ?? inherited.stroke,
      strokeWidth: attributes["stroke-width"] ?? inherited.strokeWidth
    };
  }

  /**
   * Strengthens the visible ink on a shape while retaining its paint roles.
   *
   * @param {Record<string, string>} attributes Attributes of the painted shape.
   * @param {typeof defaultPaint} paint Effective paint before the bold treatment.
   * @returns {void}
   */
  function emboldenShape(attributes, paint) {
    if (paint.stroke !== "none") {
      const width = Number(paint.strokeWidth);
      // Contrast-only keylines use a variable width controlled by the theme.
      if (Number.isFinite(width) && width > 0) {
        const extra = Math.min(width * 0.3, 0.65);
        attributes["stroke-width"] = String(Math.round((width + extra) * 100) / 100);
      }
      return;
    }

    // Leave translucent details and contrast-only cutout paint at their authored size.
    if (paint.fill === "none" || paint.fillFallback === "none" || Number(paint.fillOpacity) < 1) {
      return;
    }

    attributes.stroke = paint.fillFallback;
    attributes["stroke-width"] = "0.66";
    attributes["stroke-linejoin"] = "bevel";
    attributes["paint-order"] = "stroke fill";
    const style = attributes.style ?? "";
    if (paint.fill !== paint.fillFallback || inlinePaint(style, "stroke")) {
      attributes.style = [style, `stroke:${paint.fill}`].filter(Boolean).join(";");
    }
  }

  /**
   * Derives bold artwork from a trusted Collection 01 SVG.
   *
   * Collection SVGs contain SVG and group containers with primitive shapes.
   * Resolve their inherited paint before widening strokes or growing filled
   * shapes, so the same geometry can use themed paint or inherit currentColor.
   *
   * @param {string} svg Collection artwork after inline paint normalization.
   * @returns {string} Bold SVG with the original viewport and semantic markup.
   */
  function createBoldSvg(svg) {
    const paintStack = [defaultPaint];

    return svg.replace(
      /<(\/?)(svg|g|path|circle|rect|ellipse|polygon)\b([^<>]*)>/gu,
      (tag, closing, name, sourceAttributes) => {
        const container = name === "svg" || name === "g";
        if (closing) {
          if (container) paintStack.pop();
          return tag;
        }

        const attributes = Object.fromEntries(
          [...sourceAttributes.matchAll(/([\w:-]+)="([^"]*)"/gu)]
            .map(([, key, value]) => [key, value])
        );
        const paint = resolvePaint(attributes, paintStack.at(-1));
        const selfClosing = sourceAttributes.endsWith("/");
        if (container && !selfClosing) paintStack.push(paint);
        if (name === "g") return tag;
        if (name === "svg") attributes["data-icon-weight"] = "bold";
        else emboldenShape(attributes, paint);

        const serialized = Object.entries(attributes)
          .map(([key, value]) => `${key}="${value}"`)
          .join(" ");
        return `<${name} ${serialized}${selfClosing ? "/" : ""}>`;
      }
    );
  }

  window.IconWeight = { createBoldSvg };
})();
