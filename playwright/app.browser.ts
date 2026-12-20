import { test, expect } from "@playwright/test";

test.describe("PasarKarya Nusantara Browser E2E", () => {
  test("homepage renders marketplace heading, vendor links, and health endpoint", async ({
    page,
    request,
  }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.ok()).toBe(true);
    const healthJson = await healthRes.json();
    expect(["ok", "degraded"]).toContain(healthJson.status);

    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="/produk"]').first()).toBeVisible();
    await expect(page.locator('a[href="/toko"]').first()).toBeVisible();
    await expect(page.locator('a[href="/seller"]').first()).toBeVisible();
  });

  test("404 fallback page renders cleanly for unknown routes", async ({
    page,
  }) => {
    const response = await page.goto("/route-does-not-exist-404");
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="/"]')).toBeVisible();
  });

  test("catalog, storefront, cart, and seller center routes render", async ({
    page,
  }) => {
    await page.goto("/produk");
    await expect(page.locator("h1")).toBeVisible();

    await page.goto("/toko/tenun-sari-ntt");
    await expect(page.locator("h1")).toBeVisible();

    await page.goto("/keranjang");
    await expect(page.locator("h1")).toBeVisible();

    await page.goto("/seller");
    await expect(page.locator("h1")).toBeVisible();
  });
});
