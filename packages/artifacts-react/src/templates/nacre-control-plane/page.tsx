"use client";

import { NacreControlPlane } from "./source";

/** Signed Next App Router entry that mounts the exact exported Nacre candidate. */
export default function NacreControlPlanePage() {
  return <NacreControlPlane initialState="awaiting-approval" />;
}
