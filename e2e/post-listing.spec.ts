import path from "node:path";
import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";

test("a seller posts a listing with two photos", async ({ page }) => {
  await logIn(page, "leila@example.com");
  await page.getByRole("link", { name: "انشر إعلان" }).first().click();
  await expect(page.getByRole("heading", { name: "انشر إعلان" })).toBeVisible();

  const title = `آيفون للبيع ${Date.now()}`;
  await page.getByLabel("العنوان").fill(title);
  await page.getByLabel("السعر (USD)").fill("450");
  await page.getByLabel("المدينة").selectOption("دمشق");
  await page.getByLabel("التصنيف").selectOption({ label: "موبايلات" });
  await page.getByLabel("مستعمل").check();
  await page.getByLabel("الوصف").fill("موبايل بحالة ممتازة، البطارية 88 بالمية، مع الشاحن والعلبة.");

  // Drawn test images (no photos), uploaded straight to storage with presigned URLs.
  await page
    .locator("input[type=file]")
    .setInputFiles([
      path.join(__dirname, "fixtures/drawn-phone-1.png"),
      path.join(__dirname, "fixtures/drawn-phone-2.png"),
    ]);
  await expect(page.getByRole("progressbar")).toHaveCount(2);
  await expect(page.locator("[role=progressbar] .bg-green-500")).toHaveCount(2, { timeout: 20_000 });

  await page.getByRole("button", { name: "انشر الإعلان" }).click();

  await expect(page).toHaveURL(/\/listings\/lst_/);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByTestId("price")).toHaveText("450 $");
  await expect(page.getByTestId("gallery-main")).toBeVisible();
});
