import { expect, test } from "./support/test";

test("[402] ホームを開くとアプリの名前が出る", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Jammy Studio" }),
  ).toBeVisible();
});
