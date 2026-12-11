import { expect, test } from "./support/test";
import { sampleWork, seedWork, WORK } from "./support/works";

type VrtPage = { taskId: string; name: string; path: string };

// 画面を完成させる Issue で足す。作っている途中の画面は足さない
const PAGES: VrtPage[] = [{ taskId: "1906", name: "home", path: "/" }];

test.skip(
  !process.env.CI,
  "基準の画像は CI の Linux で作るため、手元では比べない",
);

for (const { taskId, name, path } of PAGES) {
  test(`[${taskId}] ${path} の見た目が基準の画像と同じ @vrt`, async ({
    page,
  }) => {
    await page.goto(path);

    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });
}

const STEPS = [
  { step: "mappy", diagram: "サイトマップの図" },
  { step: "jenity" },
  { step: "rb" },
];

for (const { step, diagram } of STEPS) {
  test(`[2504] スタジオの ${step} の見た目が基準の画像と同じ @vrt`, async ({
    page,
  }) => {
    await seedWork(page, sampleWork("mappy", "jenity"));
    await page.goto(`/studio/${WORK.id}?step=${step}`);
    await expect(page.getByRole("button", { name: "作り直す" })).toBeVisible();
    await expect(
      page.getByRole("group", { name: /に「なぜ？」を聞く$/ }),
    ).toBeVisible();
    if (diagram)
      await expect(page.getByRole("img", { name: diagram })).toBeVisible();

    await expect(page).toHaveScreenshot(`studio-${step}.png`, {
      fullPage: true,
    });
  });
}

test("[2705] 設計書の見た目が基準の画像と同じ @vrt", async ({ page }) => {
  await seedWork(page, sampleWork("mappy", "jenity", "rb"));
  await page.goto(`/toast/${WORK.id}`);
  await expect(page.getByRole("article")).toHaveCount(3);

  await expect(page).toHaveScreenshot("toast.png", { fullPage: true });
});
