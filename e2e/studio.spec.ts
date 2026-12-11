import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { seedWork, WORK, workWith } from "./support/works";

const STUDIO = `/studio/${WORK.id}`;

function steps(page: Page) {
  return page.getByRole("navigation", { name: "ステップ" });
}

async function expectJammy(page: Page, name: string) {
  await expect(
    page
      .getByRole("complementary", { name: `${name}と話す` })
      .getByRole("heading", { name }),
  ).toBeVisible();
}

test("[2001] 始めたばかりの作品では、マッピーだけ開ける", async ({ page }) => {
  await seedWork(page, WORK);
  await page.goto(STUDIO);

  const items = steps(page).getByRole("listitem");
  await expect(items).toHaveText([
    /画面.*いまここ/,
    /データ.*まだ/,
    /API.*まだ/,
    /設計書.*さいご/,
  ]);
  await expect(steps(page).getByRole("link")).toHaveCount(1);
  await expect(steps(page).getByRole("link")).toHaveAttribute(
    "aria-current",
    "step",
  );
});

test("[2001] 確定したステップは「できた」、次に開けるステップは「つぎ」になる", async ({
  page,
}) => {
  await seedWork(page, workWith("mappy", "jenity"));
  await page.goto(`${STUDIO}?step=jenity`);

  await expect(steps(page).getByRole("listitem")).toHaveText([
    /画面.*できた/,
    /データ.*いまここ/,
    /API.*つぎ/,
    /設計書.*さいご/,
  ]);
  await expect(steps(page).getByRole("link", { name: "設計書" })).toHaveCount(
    0,
  );
});

test("[2001] 3つとも確定すると、設計書へ移れる", async ({ page }) => {
  await seedWork(page, workWith("mappy", "jenity", "rb"));
  await page.goto(`${STUDIO}?step=rb`);

  await steps(page).getByRole("link", { name: "設計書" }).click();

  await expect(page).toHaveURL(`/toast/${WORK.id}`);
});

test("[2002] ステップを選ぶと、ジャミーと提案の列が替わり、今のステップが保存される", async ({
  page,
}) => {
  await seedWork(page, workWith("mappy"));
  await page.goto(STUDIO);
  await expectJammy(page, "マッピー");

  await steps(page).getByRole("link", { name: "データ" }).click();

  await expect(page).toHaveURL(`${STUDIO}?step=jenity`);
  await expectJammy(page, "ジェニティ");
  await expect(
    page.getByRole("heading", { name: /^データ\s*のかたち$/ }),
  ).toBeVisible();

  // クエリなしで開き直すと、保存した今のステップが開く
  await page.goto(STUDIO);
  await expectJammy(page, "ジェニティ");
});

test("[2002] ブラウザの「戻る」で、前のステップに戻る", async ({ page }) => {
  await seedWork(page, workWith("mappy"));
  await page.goto(`${STUDIO}?step=mappy`);
  await steps(page).getByRole("link", { name: "データ" }).click();
  await expectJammy(page, "ジェニティ");

  await page.goBack();

  await expectJammy(page, "マッピー");
});

test("[2003] 開けないステップの URL では、確定していない最初のステップへ移る", async ({
  page,
}) => {
  await seedWork(page, workWith("mappy"));
  await page.goto(`${STUDIO}?step=rb`);

  await expect(page).toHaveURL(`${STUDIO}?step=jenity`);
  await expectJammy(page, "ジェニティ");

  // 履歴を置き換えるため、「戻る」で開けないステップに戻らない
  await page.goBack();
  await expect(page).toHaveURL("/");
});

test("[2004] 提案の列の上に、ダミーのサンプルであることが表示される", async ({
  page,
}) => {
  await seedWork(page, WORK);
  await page.goto(STUDIO);

  await expect(
    page
      .getByRole("region", { name: /^画面\s*のつながり$/ })
      .getByText("これはダミーのサンプルです。書いたアイデアは反映されません"),
  ).toBeVisible();
});

for (const width of [320, 768, 1024]) {
  test(`[2002] 幅${width}px の画面でも、横にはみ出さない`, async ({ page }) => {
    await seedWork(page, workWith("mappy"));
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`${STUDIO}?step=jenity`);
    await expectJammy(page, "ジェニティ");

    const overflow = await page.evaluate(() => {
      const items = document.querySelectorAll("nav[aria-label=ステップ] li");
      return [document.documentElement, ...items].map(
        ({ scrollWidth, clientWidth }) => scrollWidth - clientWidth,
      );
    });
    expect(Math.max(...overflow)).toBe(0);
  });
}

for (const step of ["mappy", "jenity", "rb"]) {
  test(`[2002] スタジオの ${step} は WCAG 2.2 AA を満たす @a11y`, async ({
    page,
  }) => {
    await seedWork(page, workWith("mappy", "jenity"));
    await page.goto(`${STUDIO}?step=${step}`);
    await expect(steps(page)).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
