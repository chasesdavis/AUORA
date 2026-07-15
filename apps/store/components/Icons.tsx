import type { SVGProps } from "react";

export type IconName = "arrow" | "check" | "copy" | "file" | "grid" | "search" | "terminal";

export function Icon({ name, size = 16, ...props }: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (name === "arrow") return <svg {...common} {...props}><path d="M7 17 17 7M8 7h9v9" /></svg>;
  if (name === "check") return <svg {...common} {...props}><path d="m5 12 4.2 4.2L19 6.5" /></svg>;
  if (name === "copy") return <svg {...common} {...props}><rect x="8" y="8" width="11" height="11" rx="1" /><path d="M16 8V5H5v11h3" /></svg>;
  if (name === "file") return <svg {...common} {...props}><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h4M9 13h6M9 17h4" /></svg>;
  if (name === "grid") return <svg {...common} {...props}><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><rect x="14" y="14" width="6" height="6" /></svg>;
  if (name === "search") return <svg {...common} {...props}><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 5 5" /></svg>;
  return <svg {...common} {...props}><path d="m5 7 4 5-4 5M12 17h7" /><rect x="2.5" y="3" width="19" height="18" rx="1" /></svg>;
}
