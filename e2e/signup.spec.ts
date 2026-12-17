import { expect, test } from "@playwright/test";
import { DEMO_PASSWORD } from "./helpers";

test("a visitor signs up, lands logged in, and logs out", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;
  await page.goto("/signup");
  await page.getByLabel("الاسم").fill("ريم");
  await page.getByLabel("الإيميل").fill(email);
  await page.getByLabel("كلمة السر").fill(DEMO_PASSWORD);
  await page.getByLabel("المدينة").selectOption("حمص");
  await page.getByRole("button", { name: "إنشاء الحساب" }).click();

  await expect(page.getByTestId("user-name")).toContainText("ريم");

  await page.getByRole("button", { name: "تسجيل الخروج" }).click();
  await expect(page.getByRole("link", { name: "تسجيل الدخول" })).toBeVisible();
});
