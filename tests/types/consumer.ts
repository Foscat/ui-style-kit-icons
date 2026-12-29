import {
  contractVersion,
  getPack,
  packRegistry,
  packageVersion,
  type IconLoadDetail,
  type IconPack,
  type IconVariant,
  type IconWeight,
  type UiStyleKitCssMode,
  type UiStyleKitCssTheme
} from "ui-style-kit-icons";
import {
  defineUiStyleIcon as defineScopedIcon,
  iconNames as scopedIconNames,
  resolveIconUrl as resolveScopedIcon,
  type IconName as NavigationIcon,
  type IconVariant as NavigationVariant,
  type IconWeight as NavigationWeight
} from "ui-style-kit-icons/slices/style/neo-noir/category/navigation/monochrome";

const pack = getPack("organic-modern");
const packId: IconPack = pack.id;
const packVersion: string = pack.version;
const packTags: string[] = pack.tags;
const mode: UiStyleKitCssMode = "light";
const theme: UiStyleKitCssTheme = "arctic-indigo";
const variant: IconVariant = "monochrome";
const weight: IconWeight = "bold";
const icon = document.createElement("usk-icon");

icon.name = "home";
icon.variant = variant;
icon.weight = weight;
icon.addEventListener("usk-icon-load", (event) => {
  const detail: IconLoadDetail = event.detail;

  console.log(detail.name, detail.pack, detail.variant, detail.url);
});

const navigationName: NavigationIcon = scopedIconNames()[0];
const navigationVariant: NavigationVariant = "monochrome";
const navigationWeight: NavigationWeight = "bold";
const scopedUrl: string = resolveScopedIcon(
  navigationName,
  "neo-noir",
  undefined,
  navigationVariant,
  navigationWeight
);
const scopedElement: CustomElementConstructor | undefined =
  defineScopedIcon("usk-navigation-icon");
// @ts-expect-error The monochrome slice excludes the themed variant.
resolveScopedIcon(navigationName, "neo-noir", undefined, "themed");
// @ts-expect-error Collection 01 only supports Regular and Bold.
resolveScopedIcon(navigationName, "neo-noir", undefined, navigationVariant, "heavy");

console.log(
  packageVersion,
  contractVersion,
  packRegistry[packId],
  packVersion,
  packTags,
  mode,
  theme,
  variant,
  scopedUrl,
  scopedElement
);
