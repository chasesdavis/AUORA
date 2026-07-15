import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { CONSUMER_VERSIONS, PACKED_PACKAGE_NAMES, type PackedPackageName } from "./constants.js";
import { prettyJson } from "./canonical.js";

export interface PackedArchiveReference {
  readonly name: PackedPackageName;
  readonly archivePath: string;
  readonly digest: string;
}

export interface ConsumerTemplateResult {
  readonly root: string;
  readonly appRoot: "app" | "src/app";
  readonly files: readonly string[];
}

async function write(root: string, relativePath: string, contents: string): Promise<void> {
  const destination = path.join(root, relativePath);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, contents, "utf8");
}

export function consumerPackageManifest(archives: readonly PackedArchiveReference[]): Record<string, unknown> {
  const byName = new Map(archives.map((archive) => [archive.name, archive]));
  if (byName.size !== PACKED_PACKAGE_NAMES.length || PACKED_PACKAGE_NAMES.some((name) => !byName.has(name))) {
    throw new Error("The clean consumer requires exactly the four AUORA packed archives.");
  }
  const auoraDependencies = Object.fromEntries(PACKED_PACKAGE_NAMES.map((name) => [name, `file:${byName.get(name)!.archivePath}`]));
  return {
    name: "auora-technical-preview-consumer",
    version: "0.0.0",
    private: true,
    type: "module",
    packageManager: `pnpm@${CONSUMER_VERSIONS.pnpm}`,
    engines: { node: `>=${CONSUMER_VERSIONS.nodeMajor} <${CONSUMER_VERSIONS.nodeMajor + 1}` },
    scripts: {
      build: "next build",
      start: "next start",
      typecheck: "tsc --noEmit",
    },
    dependencies: {
      ...auoraDependencies,
      next: CONSUMER_VERSIONS.next,
      react: CONSUMER_VERSIONS.react,
      "react-dom": CONSUMER_VERSIONS.reactDom,
    },
    devDependencies: {
      "@types/node": CONSUMER_VERSIONS.typesNode,
      "@types/react": CONSUMER_VERSIONS.typesReact,
      "@types/react-dom": CONSUMER_VERSIONS.typesReactDom,
      "@playwright/test": CONSUMER_VERSIONS.playwright,
      typescript: CONSUMER_VERSIONS.typescript,
    },
    pnpm: { overrides: auoraDependencies },
  };
}

export async function writeConsumerTemplate(input: {
  root: string;
  archives: readonly PackedArchiveReference[];
  appRoot?: "app" | "src/app";
}): Promise<ConsumerTemplateResult> {
  const appRoot = input.appRoot ?? "app";
  const files: Record<string, string> = {
    "package.json": prettyJson(consumerPackageManifest(input.archives)),
    "next.config.mjs": "const nextConfig = { poweredByHeader: false, reactStrictMode: true };\nexport default nextConfig;\n",
    "next-env.d.ts": "/// <reference types=\"next\" />\n/// <reference types=\"next/image-types/global\" />\n",
    "tsconfig.json": prettyJson({
      compilerOptions: {
        target: "ES2022",
        lib: ["dom", "dom.iterable", "es2022"],
        allowJs: false,
        skipLibCheck: true,
        strict: true,
        noEmit: true,
        esModuleInterop: true,
        module: "esnext",
        moduleResolution: "bundler",
        resolveJsonModule: true,
        isolatedModules: true,
        jsx: "react-jsx",
        incremental: true,
        plugins: [{ name: "next" }],
      },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
      exclude: ["node_modules"],
    }),
    [`${appRoot}/globals.css`]: "html { color-scheme: dark; background: #080a09; } body { margin: 0; } * { box-sizing: border-box; }\n",
    [`${appRoot}/layout.tsx`]: "import type { Metadata } from 'next';\nimport './globals.css';\nexport const metadata: Metadata = { title: 'AUORA technical preview' };\nexport default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang=\"en\"><body>{children}</body></html>; }\n",
    [`${appRoot}/page.tsx`]: "import Link from 'next/link';\nexport default function Home() { return <main><h1>AUORA clean consumer</h1><p>Technical preview test-only.</p><Link href=\"/auora/nacre-control-plane\">Open Nacre</Link></main>; }\n",
  };
  for (const [relativePath, contents] of Object.entries(files)) await write(input.root, relativePath, contents);
  return { root: input.root, appRoot, files: Object.keys(files).sort() };
}
