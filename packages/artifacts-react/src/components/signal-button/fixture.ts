import type { SignalButtonProps } from "./source.js";

export interface SignalButtonFixture {
  id: string;
  title: string;
  props: Pick<SignalButtonProps, "children" | "status" | "statusLabel" | "disabled">;
}

export const signalButtonFixtures: readonly SignalButtonFixture[] = [
  { id: "default", title: "Ready action", props: { children: "Compile design", status: "idle" } },
  { id: "pending", title: "Pending action", props: { children: "Compile design", status: "pending" } },
  { id: "success", title: "Completed action", props: { children: "Compile design", status: "success" } },
  { id: "error", title: "Recoverable failure", props: { children: "Retry compile", status: "error" } },
] as const;
