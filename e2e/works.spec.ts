import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { sampleWork, seedWork, WORK, workWith } from "./support/works";

const OLD = {
  ...workWith(),
  id: "0b6e2f4a-6b1c-4c2e-9d0a-2f7f3c1a5e02",
  idea: "サークルの活動日を知らせるアプリ",
  title: "サークルの活動日を知らせるアプリ",
  updatedAt: "2026-11-10T03:00:00.000Z",
};
const MIDDLE = {
  ...sampleWork("mappy"),
  current: "jenity",
  updatedAt: "2026-11-14T03:00:00.000Z",
};
const NEW = {
  ...sampleWork("mappy", "jenity", "rb"),
  id: "0b6e2f4a-6b1c-4c2e-9d0a-2f7f3c1a5e03",
  idea: "作った料理のレシピを共有するアプリ",
  title: "作った料理のレシピを共有するアプリ",
  current: "rb",
  updatedAt: "2026-12-02T03:00:00.000Z",
};

function rows(page: Page) {
  return page.getByRole("main").getByRole("listitem");
}

function deleteButton(page: Page, title: string) {
  return page.getByRole("button", { name: `「${title}」を消す` });
}

async function open(page: Page) {
  for (const work of [MIDDLE, NEW, OLD]) await seedWork(page, work);
  await page.goto("/works");
  await expect(rows(page)).toHaveCount(3);
}

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

test("[2901] アイデア、進んだステップ、更新日が、新しい順に並ぶ", async ({
  page,
}) => {
  await open(page);

  await expect(rows(page)).toContainText([NEW.title, WORK.title, OLD.title]);
  await expect(rows(page)).toContainText([
    "設計書ができました",
    "ジェニティのステップ",
    "マッピーのステップ",
  ]);
  await expect(rows(page)).toContainText([
    "2026-12-02",
    "2026-11-14",
    "2026-11-10",
  ]);
  await expect(rows(page).nth(1)).toContainText(WORK.idea);
});

for (const { title, url } of [
  { title: OLD.title, url: `/studio/${OLD.id}?step=mappy` },
  { title: MIDDLE.title, url: `/studio/${MIDDLE.id}?step=jenity` },
  { title: NEW.title, url: `/toast/${NEW.id}` },
]) {
  test(`[2902] 「${title}」を選ぶと、${url} が開く`, async ({ page }) => {
    await open(page);

    await page.getByRole("link", { name: title }).click();

    await expect(page).toHaveURL(url);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(title);
  });
}

test("[2902] 行の空いた所を押しても開く", async ({ page }) => {
  await open(page);

  await rows(page)
    .nth(1)
    .click({ position: { x: 8, y: 8 } });

  await expect(page).toHaveURL(`/studio/${MIDDLE.id}?step=jenity`);
});

test("[2903] 確かめたあとに消せて、再読み込みしても戻らない", async ({
  page,
}) => {
  await open(page);

  await deleteButton(page, MIDDLE.title).click();
  const dialog = page.getByRole("alertdialog", {
    name: `「${MIDDLE.title}」を消しますか？`,
  });
  await expect(dialog).toContainText("消すと元に戻せません");
  await dialog.getByRole("button", { name: "消す" }).click();

  const message = page.getByText(`「${MIDDLE.title}」を消しました`);
  await expect(message).toBeVisible();
  // 押したボタンがなくなるため、結果の文へフォーカスを移す
  await expect(message).toBeFocused();
  await expect(rows(page)).toContainText([NEW.title, OLD.title]);
  await expect(page).toHaveURL("/works");

  await page.reload();
  await expect(rows(page)).toHaveCount(2);
});

for (const how of ["やめる", "Escape"]) {
  test(`[2903] ${how} では消えず、フォーカスが元のボタンに戻る`, async ({
    page,
  }) => {
    await open(page);

    await deleteButton(page, OLD.title).click();
    await expect(page.getByRole("button", { name: "やめる" })).toBeFocused();
    if (how === "Escape") await page.keyboard.press("Escape");
    else await page.getByRole("button", { name: how }).click();

    await expect(page.getByRole("alertdialog")).toBeHidden();
    await expect(deleteButton(page, OLD.title)).toBeFocused();
    await expect(rows(page)).toHaveCount(3);
  });
}

test("[2903] 消せなかったときは、そのことを伝えて残す", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    IDBObjectStore.prototype.delete = () => {
      throw new Error("消せない");
    };
  });

  await deleteButton(page, OLD.title).click();
  await page.getByRole("button", { name: "消す", exact: true }).click();

  await expect(page.getByRole("alert")).toContainText(
    `「${OLD.title}」を消せませんでした`,
  );
  await expect(rows(page)).toHaveCount(3);
});

test("[2903] 最後の作品を消すと、作品がないときの表示になる", async ({
  page,
}) => {
  await seedWork(page, OLD);
  await page.goto("/works");

  await deleteButton(page, OLD.title).click();
  await page.getByRole("button", { name: "消す", exact: true }).click();

  await expect(page.getByText(`「${OLD.title}」を消しました`)).toBeFocused();
  await expect(page.getByText("まだ作品がないみたい")).toBeVisible();
});

test("[2904] 作品がないとき、マッピーの案内からホームへ移れる", async ({
  page,
}) => {
  await page.goto("/works");

  await expect(page.getByRole("img", { name: "マッピー" })).toBeVisible();
  await expect(
    page.getByText("まだ作品がないみたい。アイデアを持ってきてね！"),
  ).toBeVisible();
  await page.getByRole("link", { name: "アイデアを書く" }).click();

  await expect(page).toHaveURL("/");
});

test("[7208] 見出しに説明と「新しい作品」のボタンがなく、更新日とステータスが題名の下に並ぶ", async ({
  page,
}) => {
  await open(page);

  const main = page.getByRole("main");
  await expect(main.getByText("このブラウザにだけ保存")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "新しい作品" })).toHaveCount(0);
  const row = rows(page).nth(1);
  const [title, date, status] = await Promise.all(
    [
      row.getByRole("heading"),
      row.getByText("2026-11-14"),
      row.getByText("ジェニティのステップ"),
    ].map((locator) => locator.boundingBox()),
  );
  expect(date?.y).toBeGreaterThan((title?.y ?? Infinity) + 20);
  expect(date?.x).toBe(title?.x);
  expect(Math.abs((status?.y ?? Infinity) - (date?.y ?? 0))).toBeLessThan(2);
});

test("[2901] 読み込めなかったときは、読み直せる", async ({ page }) => {
  await seedWork(page, OLD);
  await page.addInitScript(() => {
    const { prototype } = IDBObjectStore;
    const original = Object.getOwnPropertyDescriptor(prototype, "getAll") ?? {};
    // 1回だけ失敗させる
    prototype.getAll = () => {
      Object.defineProperty(prototype, "getAll", original);
      throw new Error("読めない");
    };
  });
  await page.goto("/works");

  await expect(page.getByRole("alert")).toContainText(
    "作品を読み込めませんでした",
  );
  await page.getByRole("button", { name: "再読み込みする" }).click();

  await expect(rows(page)).toHaveCount(1);
});

for (const width of [320, 768, 1024]) {
  test(`[2901] 幅 ${width}px でも、横にはみ出さない`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });
}

test("[2901] 作品の一覧と、消す前の確かめは WCAG 2.2 AA を満たす @a11y", async ({
  page,
}) => {
  await open(page);
  await expectAccessible(page);

  await deleteButton(page, OLD.title).click();
  await expect(page.getByRole("button", { name: "やめる" })).toBeFocused();
  // 開くときの動きの途中では、色の比べ方が変わるため、終わるのを待つ
  await page
    .getByRole("alertdialog")
    .evaluate((dialog) =>
      Promise.all(dialog.getAnimations().map(({ finished }) => finished)),
    );
  await expectAccessible(page);
});
