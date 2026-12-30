import { expect, test, type Page } from "@playwright/test";

async function expectTheme(page: Page, theme: "dark" | "light") {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  const name = theme === "dark" ? "Attiva tema giorno" : "Attiva tema notte";
  await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
}

async function expectNoOverflow(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);
}

test("Il tema segue il sistema finché non viene scelto manualmente", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("./");
  await expectTheme(page, "dark");

  await page.emulateMedia({ colorScheme: "light" });
  await expectTheme(page, "light");
  expect(await page.evaluate(() => localStorage.getItem("dieta-v2.theme"))).toBeNull();
});

test("Il tema scelto resta attivo nella spesa e al ricaricamento anche a 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./");
  await expectTheme(page, "light");

  await page.getByRole("button", { name: "Attiva tema notte" }).click();
  await expectTheme(page, "dark");
  expect(await page.evaluate(() => localStorage.getItem("dieta-v2.theme"))).toBe("dark");
  await expectNoOverflow(page);

  await page.emulateMedia({ colorScheme: "dark" });
  await page.getByRole("link", { name: "Spesa", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Lista della spesa" })).toBeVisible();
  await page.emulateMedia({ colorScheme: "light" });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
  await expectTheme(page, "dark");
  await expectNoOverflow(page);

  await page.reload();
  await expectTheme(page, "dark");
  await page.getByRole("button", { name: "Attiva tema giorno" }).click();
  await expectTheme(page, "light");
  expect(await page.evaluate(() => localStorage.getItem("dieta-v2.theme"))).toBe("light");
});

test("Il cambio tema funziona anche se il browser blocca il salvataggio", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Accesso negato", "SecurityError");
      },
    });
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("./");
  await expectTheme(page, "dark");
  await page.getByRole("button", { name: "Attiva tema giorno" }).click();
  await expectTheme(page, "light");
  await page.getByRole("link", { name: "Spesa", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Lista della spesa" })).toBeVisible();
  await expectTheme(page, "light");
});
