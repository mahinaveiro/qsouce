import { expect, test } from "@playwright/test";

test("auth page is the logged-out entry point", async ({ page }) => {
  await page.goto("/auth");
  await expect(page.getByRole("heading", { name: "Study communities for Bangladeshi students." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
});

test("dev seed feed is responsive and has no horizontal overflow", async ({ page }) => {
  await page.goto("/feed");
  await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});

test("create post requires a target subspace", async ({ page }) => {
  await page.goto("/create");
  await expect(page.getByRole("heading", { name: "Create post" })).toBeVisible();
  await expect(page.getByText("Every post must belong to a subspace.")).toBeVisible();
});

test("offline page explains cache policy", async ({ page }) => {
  await page.goto("/offline");
  await expect(page.getByRole("heading", { name: "You are offline" })).toBeVisible();
  await expect(page.getByText("Posts, PDFs, resources, and Supabase responses are not available offline.")).toBeVisible();
});

