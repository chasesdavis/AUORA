import type { Metadata } from "next";
import { IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import chrome from "@/components/v01/StoreChrome.module.css";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-instrument-sans",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: { default: "AUORA — Design CI for agents", template: "%s · AUORA" },
  description: "Pin the decisions that make an interface coherent. Detect and repair design drift without deleting the requested product change.",
};

const nav = [["Library", "/library"], ["Framework", "/framework"], ["Docs", "/docs"]] as const;

function Wordmark() {
  return <Link className={chrome.wordmark} href="/" aria-label="AUORA home"><span className={chrome.mark} aria-hidden="true" />AUORA</Link>;
}

function Navigation({ githubUrl }: { githubUrl?: string }) {
  return <>{nav.map(([label, href]) => <Link href={href} key={label}>{label}</Link>)}{githubUrl ? <a className={chrome.external} href={githubUrl} rel="noreferrer">GitHub</a> : <Link href="/docs/contributing">Contribute</Link>}</>;
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const githubUrl = process.env.NEXT_PUBLIC_GITHUB_URL;
  return <html lang="en" className={`${instrumentSans.variable} ${ibmPlexMono.variable}`}><body>
    <header className={chrome.header}><div className={chrome.headerInner}><Wordmark /><nav className={chrome.desktopNav} aria-label="Primary navigation"><Navigation githubUrl={githubUrl} /></nav><details className={chrome.mobileMenu}><summary>Menu</summary><nav className={chrome.mobileNav} aria-label="Mobile navigation"><Navigation githubUrl={githubUrl} /></nav></details></div></header>
    {children}
    <footer className={chrome.footer}><div className={chrome.footerInner}><div className={chrome.footerIntro}><Wordmark /><p>Open-source design infrastructure for agents that edit real products.</p><small>MIT licensed · v0.1 candidate · release evidence pending</small></div><div className={chrome.footerColumn}><b>Product</b><Link href="/library/nacre-control-plane">Nacre candidate</Link><Link href="/library">Library and Labs</Link><Link href="/framework">Framework</Link></div><div className={chrome.footerColumn}><b>Learn</b><Link href="/docs/quickstart">Quickstart</Link><Link href="/docs/intent-contract">Intent contract</Link><Link href="/docs/repair">Guarded repair</Link></div><div className={chrome.footerColumn}><b>Project</b><Link href="/docs/trust">Trust and security</Link><Link href="/docs/contributing">Contributing</Link>{githubUrl ? <a href={githubUrl} rel="noreferrer">GitHub</a> : null}</div><div className={chrome.footerBase}><span>Candidate interface. No public package release is claimed.</span><span>AUORA v0.1</span></div></div></footer>
  </body></html>;
}
