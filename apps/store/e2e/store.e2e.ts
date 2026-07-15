import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const publicRoutes = ["/", "/library", "/library/nacre-control-plane", "/framework", "/docs"] as const;

test("the v0.1 Store exposes the approved product surfaces and closes legacy ones", async ({ page, request }) => {
  const headings: Record<(typeof publicRoutes)[number], RegExp> = {
    "/": /Design intent that survives the edit/i,
    "/library": /One system under review/i,
    "/library/nacre-control-plane": /Nacre Control Plane/i,
    "/framework": /Make design decisions inspectable/i,
    "/docs": /Keep the change\. Repair the drift\./i,
  };
  for (const route of publicRoutes) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1, name: headings[route] }).first()).toBeVisible();
  }

  await page.goto("/");
  const mobile = (page.viewportSize()?.width ?? 1280) <= 900;
  if (mobile) await page.getByText("Menu", { exact: true }).click();
  const navigation = page.getByRole("navigation", { name: mobile ? "Mobile navigation" : "Primary navigation" });
  await expect(navigation.getByRole("link", { name: "Library" })).toHaveAttribute("href", "/library");
  await expect(navigation.getByRole("link", { name: "Framework" })).toHaveAttribute("href", "/framework");
  await expect(navigation.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
  await expect(navigation.getByRole("link", { name: /SDK|API|MCP|Pricing/ })).toHaveCount(0);

  await page.goto("/sdk");
  await expect(page).toHaveURL(/\/framework$/);
  await page.goto("/product/intent-command");
  await expect(page).toHaveURL(/\/library$/);
  await page.goto("/library/components");
  await expect(page).toHaveURL(/\/library\?family=components$/);

  const api = await request.get("/api/v1/artifacts");
  expect(api.status()).toBe(404);
  await expect(api.json()).resolves.toMatchObject({ error: { code: "PUBLIC_API_DEFERRED" } });
  expect((await request.get("/pricing")).status()).toBe(404);
});

test("technical-preview proof, release gaps, and non-installable Labs remain explicit", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Candidate source is mounted below. Public installation is withheld until public signing, stable catalog generation, and named human approval exist.")).toBeVisible();
  const trust = page.getByLabel("Nacre candidate trust status");
  await expect(trust.getByText("Candidate", { exact: true })).toBeVisible();
  await expect(trust.getByText("Technical preview passed", { exact: true })).toBeVisible();
  await expect(page.getByText("Technical preview · test only", { exact: true })).toBeVisible();
  const boundary = page.getByLabel("Technical-preview release boundary");
  await expect(boundary.getByText("Unsigned candidate · release hold", { exact: true })).toBeVisible();
  await expect(boundary.getByText("publicReleaseClaim:false", { exact: true })).toBeVisible();
  await expect(page.getByText("Original", { exact: true })).toBeVisible();
  await expect(page.getByText("Requested contract", { exact: true })).toBeVisible();
  await expect(page.getByText("Behavior-complete drift", { exact: true })).toBeVisible();
  await expect(page.getByText("Partial repair", { exact: true })).toBeVisible();
  await expect(page.getByText("Full repair", { exact: true })).toBeVisible();
  await expect(page.getByText("Independent recheck", { exact: true })).toBeVisible();
  await expect(page.getByText("Exactly 3 hard failures and 2 soft drift findings were recorded while all 6 requested behaviors passed.", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Read the preservation contract/i })).toHaveAttribute("href", "/docs/nacre#preservation");
  const proofCopy = page.getByRole("button", { name: "Copy proof bundle digest" });
  await proofCopy.click();
  await expect(proofCopy).toHaveText("Copied");

  await page.goto("/library");
  await expect(page.getByRole("heading", { level: 2, name: "Nacre Control Plane" })).toBeVisible();
  await expect(page.getByText("Candidate · evidence pending", { exact: true })).toBeVisible();
  await expect(page.getByText("Preview only—not released", { exact: true })).toHaveCount(3);
  await expect(page.getByRole("button", { name: /install/i })).toHaveCount(0);
});

test("the exact Nacre candidate exposes real state, approval, offline, and retry behavior", async ({ page }) => {
  await page.goto("/library/nacre-control-plane");
  const artifact = page.locator(".nacreControlPlane");
  await expect(artifact).toHaveCount(1);
  await expect(artifact.getByRole("heading", { level: 1, name: "Let the run move. Keep the decision human." })).toBeVisible();
  const state = artifact.getByLabel("Sample state");

  await state.selectOption("offline-cached");
  await expect(artifact.getByRole("status").filter({ hasText: "Offline" })).toBeVisible();
  await expect(artifact.getByText("Cached sample evidence", { exact: true }).first()).toBeVisible();
  await expect(artifact.getByRole("button", { name: "Review approval" })).toHaveCount(0);

  await state.selectOption("failed-retryable");
  await artifact.getByRole("button", { name: "Retry readiness check" }).click();
  await expect(artifact.getByText("Attempt 2 is running. Attempt 1 remains available.", { exact: true })).toBeVisible();
  await artifact.getByRole("button", { name: "Record retry result" }).click();
  await expect(artifact).toHaveAttribute("data-run-state", "awaiting-approval");

  await artifact.getByRole("button", { name: "Review approval" }).click();
  await artifact.getByRole("button", { name: "Approve canary" }).click();
  await expect(artifact.getByText("Canary approved. Promotion has not started yet.", { exact: true })).toBeVisible({ timeout: 3_000 });
  await expect(artifact.getByText("Run complete", { exact: true })).toHaveCount(0);
});

test("documentation describes the real candidate workflow and fail-closed release boundary", async ({ page }) => {
  await page.goto("/docs");
  const chapters = page.getByLabel("Documentation chapters");
  await expect(chapters.getByRole("link")).toHaveCount(11);
  await page.goto("/docs/quickstart");
  await expect(page.getByRole("heading", { level: 1, name: "Quickstart" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Run the technical preview" })).toBeVisible();
  await expect(page.getByText("Technical preview—not a release", { exact: true })).toBeVisible();
  await expect(page.getByText("Fail-closed today", { exact: true })).toBeVisible();
  const previewCode = page.locator("figure").filter({ hasText: "technical-preview.sh" });
  await expect(previewCode).toContainText("pnpm consumer:preview");
  await expect(previewCode).toContainText("pnpm consumer:preview:validate");
  await expect(page.locator("figure").filter({ hasText: "future-public-install.sh" })).toContainText("Future public workflow—not available today");
  await page.goto("/docs/repair");
  await expect(page.locator("figure").filter({ hasText: "apply.sh" })).toContainText("apply .auora/proposals/nacre-01.json --url http://127.0.0.1:3000");
  await page.goto("/docs/intent-contract");
  await expect(page.getByText("Origin and current source are different bindings", { exact: true })).toBeVisible();
});

test("public pages have no automated accessibility violations", async ({ page }) => {
  test.setTimeout(120_000);
  for (const route of publicRoutes) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${route}: ${results.violations.map(({ id }) => id).join(", ")}`).toEqual([]);
  }
});

test("public pages stay inside the viewport", async ({ page }) => {
  test.setTimeout(120_000);
  for (const route of [...publicRoutes, "/docs/quickstart"] as const) {
    await page.goto(route);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, route).toBeLessThanOrEqual(1);
  }
});
