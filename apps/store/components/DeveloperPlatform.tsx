import type { ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import { CodePanel } from "@/components/CodePanel";
import styles from "@/components/DeveloperPlatform.module.css";

const routes = [
  ["Framework", "/framework"],
  ["SDK", "/sdk"],
  ["CLI", "/cli"],
  ["HTTP API", "/api"],
  ["MCP", "/mcp"],
  ["Studio", "/studio"],
] as const;

export type DeveloperRoute = (typeof routes)[number][1];

export function DeveloperNav({ active }: { active: DeveloperRoute }) {
  return (
    <nav className={styles.subnav} aria-label="Developer platform">
      {routes.map(([label, href]) => (
        <Link href={href as Route} aria-current={active === href ? "page" : undefined} key={href}>
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function PlatformHero({
  status,
  title,
  description,
  install,
  action,
  code,
  codeTitle,
  codeStatus = "Implemented",
}: {
  status: ReactNode;
  title: ReactNode;
  description: string;
  install: string;
  action?: { label: string; href: string };
  code: string;
  codeTitle: string;
  codeStatus?: string;
}) {
  return (
    <header className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.statusLine}>{status}</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className={styles.heroActions}>
          <div className={styles.install} aria-label={`Install command: ${install}`}>
            <code>{install}</code>
            <span aria-hidden="true">pnpm</span>
          </div>
          {action ? <Link className={styles.button} href={action.href as Route}>{action.label}</Link> : null}
        </div>
      </div>
      <div className={styles.heroProof}>
        <div className={styles.proofHeader}><span>{codeTitle}</span><span>{codeStatus}</span></div>
        <div className={styles.codeFrame}><CodePanel code={code} language="ts" lineNumbers={true} /></div>
      </div>
    </header>
  );
}

export function PlatformSection({
  index,
  title,
  description,
  children,
  id,
}: {
  index: string;
  title: string;
  description: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section className={styles.section} id={id}>
      <header className={styles.sectionCopy}>
        <p className={styles.sectionIndex}>{index}</p>
        <h2>{title}</h2>
        <p>{description}</p>
      </header>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}

export function CodeProof({ code, title, status = "Runnable" }: { code: string; title: string; status?: string }) {
  return (
    <div className={styles.heroProof}>
      <div className={styles.proofHeader}><span>{title}</span><span>{status}</span></div>
      <div className={styles.codeFrame}><CodePanel code={code} language="ts" lineNumbers={true} /></div>
    </div>
  );
}

export { styles as developerStyles };
