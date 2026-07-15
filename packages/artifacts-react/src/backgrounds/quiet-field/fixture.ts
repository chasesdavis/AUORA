export const quietFieldFixtures = [
  { id: "editorial-left", title: "Left reading zone", safeZone: "left", intensity: "medium", heading: "Design with evidence." },
  { id: "editorial-center", title: "Centered reading zone", safeZone: "center", intensity: "low", heading: "Clarity before decoration." },
  { id: "product-right", title: "Right reading zone", safeZone: "right", intensity: "high", heading: "State should be legible." },
] as const;

export type QuietFieldFixture = (typeof quietFieldFixtures)[number];
