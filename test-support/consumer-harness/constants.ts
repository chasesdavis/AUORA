export const TECHNICAL_PREVIEW_SCOPE = "technical-preview-test-only" as const;
export const TECHNICAL_PREVIEW_CLOCK = "2026-07-14T14:32:00.000Z" as const;
export const PUBLIC_RELEASE_CLAIM = false as const;

export const CONSUMER_VERSIONS = Object.freeze({
  nodeMajor: 22,
  pnpm: "9.15.9",
  next: "16.2.10",
  react: "19.2.4",
  reactDom: "19.2.4",
  typescript: "5.9.3",
  typesNode: "22.20.1",
  typesReact: "19.2.17",
  typesReactDom: "19.2.3",
  playwright: "1.61.1",
} as const);

export const PACKED_PACKAGE_NAMES = Object.freeze([
  "@auora/catalog-contracts",
  "@auora/release-engine",
  "@auora/design-ci",
  "@auora/cli",
] as const);

export const PACKED_PACKAGE_DIRECTORIES = Object.freeze({
  "@auora/catalog-contracts": "packages/catalog-contracts",
  "@auora/release-engine": "packages/release-engine",
  "@auora/design-ci": "packages/design-ci",
  "@auora/cli": "packages/taste-cli",
} as const);

export type PackedPackageName = (typeof PACKED_PACKAGE_NAMES)[number];
