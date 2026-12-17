import { expect, type Page } from "@playwright/test";

export const DEMO_PASSWORD = "demo-pass-2026"; // the fictional seed password

export async function logIn(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("الإيميل").fill(email);
  await page.getByLabel("كلمة السر").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page.getByTestId("user-name")).toBeVisible();
}
