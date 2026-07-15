import Link from "next/link";
export default function NotFound() { return <main className="page content-page"><h1>Not in this system.</h1><p className="intro">The requested AUORA route or product does not exist.</p><Link className="button primary" href="/library">Return to the library</Link></main>; }
