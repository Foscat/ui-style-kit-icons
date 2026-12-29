# UI Style Kit Icons

UI Style Kit Icons 2.1.0 publishes 174 canonical icons across 20 theme-aware families.
Every family includes themed and monochrome SVGs on a 24 × 24 grid.
Collection 01 has 6,960 Regular source SVGs and a generated Bold counterpart
for each one.

- Package version: `2.1.0`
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
<usk-icon name="warehouse" pack="industrial-utility" variant="monochrome" weight="bold"></usk-icon>
```

The runtime resolves supported icon aliases such as `chart` to
`chart-bar`. Unknown icon families fail with a `RangeError` instead of
silently substituting unrelated artwork.

## Using copied icons

Select an icon in the Icon Studio and choose **HTML**, **React**, or **SVG** to
preview its code. **Copy** copies the displayed snippet. HTML gives you a
`<usk-icon>` element, and the React component can be saved as `StudioIcon.jsx`.
Choose **Bold** under **Icon weight** to preview heavier artwork at the same
size. HTML and React snippets include `weight="bold"` when selected, along
with the selected family, variant, size, and accessible label. Check
**Inherit style from app** to omit the family attribute from either snippet.
The inspector lists registered aliases alongside the canonical name. Search
by name, label, keyword, or alias, and use **Clear filters** to restore the
full catalog.

### Let icons follow your app's style

The full runtime resolves the family from an explicit `pack`, the nearest
`data-icon-pack` (including on the icon), the nearest `data-ui`, then its
default family, Organic Modern. For example, this icon follows Minimal SaaS
and inherits its text color.

```html
<section data-ui="minimal-saas" data-theme="midnight-gold" data-mode="dark">
  <button type="button">
    <usk-icon name="save" variant="monochrome"></usk-icon>
    Save changes
  </button>
</section>
```

### Deploy the assets

Register the custom element once at your app's entry point. Copy the artwork
you use from the installed package to a public directory. Preserve the
`svg/<family>/` and `monochrome/<family>/` paths for Regular artwork and the
`bold/svg/<family>/` and `bold/monochrome/<family>/` paths for Bold artwork.
Set the runtime's asset base to the public package root.

```js
import { setAssetBaseUrl } from "ui-style-kit-icons/element";

setAssetBaseUrl("/vendor/ui-style-kit-icons/");
```

Load the [paint stylesheet](#install) for themed icons. For a smaller runtime,
register a [matching slice](#scoped-imports) at the same app boundary. If an
icon fails to render, confirm `customElements.get("usk-icon")` returns the
registered element class and the URL from `resolveIconUrl(name, family)`
serves the SVG. Use `iconNames(family)` or the [icon contract](contract/icon-contract.md)
to check names and aliases.

For standalone HTML, choose **SVG** and copy the inline markup, or download
it with **Download SVG**. Themed SVG exports capture the active palette and
mode. Monochrome SVGs inherit `currentColor` when embedded inline.

## Scoped imports

Choose a style, an icon category, an artwork variant, or a combination under
`ui-style-kit-icons/slices/`. Use canonical IDs and place the selectors in style,
category, variant order. An omitted selector includes all values for that dimension.

| Selection | Import |
| --- | --- |
| One style | `ui-style-kit-icons/slices/style/neo-noir` |
| One category | `ui-style-kit-icons/slices/category/navigation` |
| One variant | `ui-style-kit-icons/slices/monochrome` or `ui-style-kit-icons/slices/themed` |
| Style, category, and variant | `ui-style-kit-icons/slices/style/neo-noir/category/navigation/monochrome` |

```js
import {
  defineUiStyleIcon,
  resolveIconUrl,
  setAssetBaseUrl
} from "ui-style-kit-icons/slices/style/neo-noir/category/navigation/monochrome";

setAssetBaseUrl("/vendor/ui-style-kit-icons/");
defineUiStyleIcon();

const homeUrl = resolveIconUrl("home");
const boldHomeUrl = resolveIconUrl("home", undefined, undefined, "monochrome", "bold");
```

```html
<usk-icon name="home" label="Home"></usk-icon>
```

Use `defineUiStyleIcon("usk-navigation-icon")` when another runtime already owns
`usk-icon`. Each imported slice has its own asset base. The element defaults to
its selected family and variant, or to Organic Modern and themed artwork when
those selectors are omitted. It can inherit a supported family from `data-ui`.
Explicit `pack`, `data-icon-pack`, and `variant` selections must belong to the slice.

For a single themed style, import its paint with
`import "ui-style-kit-icons/css/neo-noir.css"`. That stylesheet supplies shared
paint tokens and Neo-Noir overrides. Monochrome SVGs inherit `currentColor`.
Direct SVG imports such as `ui-style-kit-icons/monochrome/neo-noir/home.svg` work
without registering an element.

The npm tarball contains the full collection. A scoped entry loads the selected
metadata and fetches SVGs on demand. When bundling the runtime for the web, host
the SVG files used by the app under its asset base, keeping their
package-relative paths. Use `iconNames()` to list the
canonical IDs in a slice. See the [generated scoped API](contract/scoped-api.md)
for the supported runtime functions. Both weights are available inside every
slice.

## Public package surface

- `ui-style-kit-icons/element` — runtime and `<usk-icon>` custom element
- `ui-style-kit-icons/registry` — generated ESM registry
- `ui-style-kit-icons/contract.json` — generated semantic contract
- `ui-style-kit-icons/css.css` — combined family paint layer
- `ui-style-kit-icons/css/<style>.css` — one style's paint layer
- `ui-style-kit-icons/slices/*` — scoped element and SVG URL helpers
- `ui-style-kit-icons/inline-svg` — browser-safe inline SVG normalization
- `ui-style-kit-icons/svg/<family>/<icon-id>.svg` — themed artwork
- `ui-style-kit-icons/monochrome/<family>/<icon-id>.svg` — one-ink artwork
- `ui-style-kit-icons/bold/svg/<family>/<icon-id>.svg` — bold themed artwork
- `ui-style-kit-icons/bold/monochrome/<family>/<icon-id>.svg` — bold one-ink artwork

Bold sprite files are available under `ui-style-kit-icons/bold/sprites/` and
`ui-style-kit-icons/bold/inline-sprites/`. For example, use
`neo-noir.monochrome.svg` for the external one-ink sprite or
`neo-noir.monochrome.inline.svg` for its inline counterpart. Reference a bold
symbol as `#usk-icon-<icon-id>-bold`. The registry lists both paint choices
in `getPack(family).boldSprites`.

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
- `weight` — `regular` (the default) or `bold` for either paint variant.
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
