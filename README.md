# UI Style Kit Icons

UI Style Kit Icons 2.0.1 publishes 174 canonical icons across 20 theme-aware families.
Every family includes themed and monochrome SVGs on a
24 × 24 grid, for 6,960 source assets in Collection 01.

- Package version: `2.0.1`
- Contract version: `1`
- UI Style Kit CSS compatibility: `ui-style-kit-css >=2.7.1 <3`
- [Interactive demo](https://foscat.github.io/ui-style-kit-icons/)

## Install

```sh
npm install ui-style-kit-icons
```

Import the custom element and the shared paint layer:

```js
import "ui-style-kit-icons/element";
import "ui-style-kit-icons/css.css";
```

```html
<usk-icon name="home" pack="organic-modern"></usk-icon>
<usk-icon name="chart" pack="technical-blueprint"></usk-icon>
<usk-icon name="warehouse" pack="industrial-utility" variant="monochrome"></usk-icon>
```

The runtime resolves supported icon aliases such as `chart` to
`chart-bar`. Unknown icon families fail with a `RangeError` instead of
silently substituting unrelated artwork.

### Consumer quick start

Choose a single icon family at the application root or let icons follow the
nearest UI Style Kit preset. Individual icons need only their semantic name
unless they need an explicit family override.

```html
<html data-ui="minimal-saas" data-theme="midnight-gold" data-mode="dark">
  <button type="button">
    <usk-icon name="save" variant="monochrome"></usk-icon>
    Save changes
  </button>
</html>
```

Family precedence is explicit `pack`, nearest `data-icon-pack`, nearest
`data-ui`, then the runtime default (Organic Modern). An unsupported family
or icon is an error, not a request for a substitute. Search the studio by
canonical name, label, keyword, category or registered alias. Its inspector
can copy the exact custom-element markup for the selected family and paint.

#### Deploy the assets once

The runtime fetches SVG files. Bundlers do not necessarily copy these assets
merely because the JavaScript is imported. For a fixed-family application,
copy the required `svg/<family>/` and/or `monochrome/<family>/` directories
from the installed package into a public directory, preserving their paths.
For a style-switching application, include the relevant families in both
variants as needed. Set the public package-root URL once:

```js
import "ui-style-kit-icons/css.css";
import { setAssetBaseUrl } from "ui-style-kit-icons/element";

setAssetBaseUrl(new URL("./vendor/ui-style-kit-icons/", document.baseURI));
```

The example assumes the deployed page and vendor directory share a parent.
Adjust the URL for routed applications and verify a resolved SVG returns
HTTP 200. Use `resolveIconUrl(name, family)` to inspect the effective URL.
For cross-origin hosting, the SVG host must permit the runtime's fetch.
Prefer a same-origin public directory for predictable deployments.

For fully offline single-file HTML, use the Studio's Copy SVG action and
embed the exported SVG directly; runtime fetches from `file:` are not
reliably supported. Themed exports are a snapshot of the chosen palette;
one-ink inline artwork can inherit `currentColor`.

### Common integration checks

| Symptom | First check |
| --- | --- |
| No icon element renders | Import the element module; inspect custom element registration. |
| Element exists but SVG does not load | Check the deployed asset root and the exact resolved URL. |
| Wrong visual family | Inspect explicit `pack`, scoped `data-icon-pack`, and nearest `data-ui`. |
| Unknown icon name | Search the canonical catalog or registered aliases; do not invent a path. |
| Wrong color | Check themed versus monochrome paint and inherited tokens. |
| Standalone HTML fails offline | Embed a copied inline SVG instead of fetching local files. |

Use `iconNames(family)`, `normalizeIconName(name)`, and the existing
`contract.json` export to discover supported names programmatically.
The published TypeScript declarations expose the current name, family and
runtime contracts; use editor autocomplete and inspect the exported types. The Studio can copy either an explicit family or a
scope-inherited element. Use explicit family markup for a fixed visual
identity and inherited markup when the application changes styles.

## Public package surface

- `ui-style-kit-icons/element` — runtime and `<usk-icon>` custom element
- `ui-style-kit-icons/registry` — generated ESM registry
- `ui-style-kit-icons/contract.json` — generated semantic contract
- `ui-style-kit-icons/css.css` — combined family paint layer
- `ui-style-kit-icons/inline-svg` — browser-safe inline SVG normalization
- `ui-style-kit-icons/svg/<family>/<icon-id>.svg` — themed artwork
- `ui-style-kit-icons/monochrome/<family>/<icon-id>.svg` — one-ink artwork

The default family is Organic Modern. Use `pack` or `data-icon-pack` to
select another family and `variant="monochrome"` for one-ink artwork.

## Runtime API

The package root and `ui-style-kit-icons/runtime` export the same runtime:

```js
import {
  getPack,
  iconNames,
  normalizeIconName,
  resolveIconUrl,
  setAssetBaseUrl,
  setDefaultPack
} from "ui-style-kit-icons";

setAssetBaseUrl(new URL("/vendor/ui-style-kit-icons/", location.origin));
setDefaultPack("technical-blueprint");

const family = getPack();
const names = iconNames(family.id);
const canonicalName = normalizeIconName("chart");
const iconUrl = resolveIconUrl(canonicalName, family.id);
```

`getAssetBaseUrl()` reads the current asset root. `defineUiStyleIcon()` registers
the custom element under an alternate tag name when an application cannot use
the default `usk-icon` name. Registry constants such as `packs`, `packRegistry`,
`aliases`, and `styleAliases` are also exported for build-time integration.

The custom element accepts these public attributes:

- `name` — canonical icon name or supported alias.
- `pack` — canonical family ID or supported family alias.
- `variant` — `themed` or `monochrome`.
- `label="Accessible name"` — exposes a meaningful icon to assistive technology;
  omit it when adjacent text already names the action.
- `asset-base` — overrides the asset root for one element.

## Families

| Family | ID | Family | ID |
| --- | --- | --- | --- |
| Minimal SaaS | `minimal-saas` | Industrial Utility | `industrial-utility` |
| Bento | `bento` | Technical Blueprint | `technical-blueprint` |
| Maximalist | `maximalist` | Art Deco | `art-deco` |
| Bauhaus | `bauhaus` | Clay | `clay` |
| Tactile | `tactile` | Data Terminal | `data-terminal` |
| Brutalism | `brutalism` | Paper Editorial | `paper-editorial` |
| Cyberpunk | `cyberpunk` | Neo-Noir | `neo-noir` |
| Y2K | `y2k` | Neumorphism | `neumorphism` |
| Retro Glass | `retro-glass` | Retrofuturism | `retrofuturism` |
| Editorial Lux | `editorial-luxe` | Organic Modern | `organic-modern` |

## Assets and compatibility

`manifest.json` is the source of truth for family metadata, canonical icon
names, and supported aliases. `reference/asset-hashes.json` locks all 6,960
SVGs. The paint layer supports 25 palettes in light, dark, and contrast modes.

Theme-aware SVGs use UI Style Kit paint tokens. Monochrome SVGs use
`currentColor`; inline them when they should inherit surrounding text color.
For accessible inline use, keep the SVG label when the icon conveys meaning,
or set `aria-hidden="true"` when adjacent text already provides the label.

The expanded collection adds 94 icons to the approved 80-icon baseline.
`reference/coverage-map.json` records the published-contract, SYS AppIcon,
and sampled Lucide mappings used to shape that expansion.

## Demo and development

```sh
npm run demo
npm run build
npm run contracts:write
npm run assets:check
npm run pages:build
```

The local demo and GitHub Pages artifact are self-contained. Motion Style CSS
is vendored only for the demo's transition choreography.

After changing generated artwork, rebuild and verify the expansion sources:

```sh
npm run coverage:build
npm run coverage:check
npm run demo:build
```

Use `npm run coverage:check -- --usage icon-names.json` to validate a consumer's
canonical icon names and published aliases.

Before release, run `npm run release:verify` and inspect
`npm pack --dry-run --json`. Local verification, package publication,
GitHub Actions, Pages deployment, and live-site acceptance are separate
evidence classes.
