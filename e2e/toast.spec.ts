import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { sampleWork, seedWork, WORK, workWith } from "./support/works";

const TOAST = `/toast/${WORK.id}`;
const SAMPLE_CHUNK = /\/assets\/reading-[\w-]+\.js$/;
const POINTS = [
  { name: "マッピー", text: "まず画面、次にデータ！" },
  { name: "ジェニティ", text: "君も、友だちの感想が読みたいよね？" },
  { name: "アールビー", text: "APIは、画面の操作から決める。" },
];

function title(page: Page) {
  return page.getByRole("heading", { level: 1, name: /の\s*設計書$/ });
}

function points(page: Page) {
  return page.getByRole("region", { name: /今日のポイント$/ });
}

function contents(page: Page, name: string) {
  return page.getByRole("region", { name, exact: true }).getByRole("listitem");
}

async function open(page: Page) {
  await seedWork(page, sampleWork("mappy", "jenity", "rb"));
  await page.goto(TOAST);
  await expect(title(page)).toBeVisible();
}

async function expectContents(page: Page) {
  await expect(contents(page, "画面")).toHaveText([
    "ホーム",
    "本を探す",
    "本を探す ＞ 本の詳細",
    "本を探す ＞ 本の詳細 ＞ 感想を書く",
    "マイページ",
    "マイページ ＞ すすめられた本",
  ]);
  await expect(contents(page, "データ")).toHaveText([
    /^users\s*利用者$/,
    /^books\s*本$/,
    /^reviews\s*感想$/,
    /^recommendations\s*おすすめ$/,
  ]);
  await expect(contents(page, "API")).toHaveCount(8);
  await expect(contents(page, "API").first()).toHaveText(
    /^GET \/books\s*書名や著者名で本を探す$/,
  );
}

test("[2701] 画面、データ、APIが1枚にまとまって表示される", async ({
  page,
}) => {
  await open(page);

  await expect(title(page)).toHaveText(`${WORK.title}の設計書`);
  for (const tag of ["画面 6", "テーブル 4", "API 8"]) {
    await expect(page.getByText(tag, { exact: true })).toBeVisible();
  }
  await expectContents(page);
});

test("[2701] スタジオで確定すると設計書の頭が見え、ステップに戻れる", async ({
  page,
}) => {
  await seedWork(page, sampleWork("mappy", "jenity"));
  await page.goto(`/studio/${WORK.id}?step=rb`);

  await page.getByRole("button", { name: "確定して設計書へ" }).click();
  await expect(title(page)).toBeInViewport();

  await page.getByRole("link", { name: "ステップに戻る" }).click();
  await expect(page).toHaveURL(`/studio/${WORK.id}?step=rb`);
});

test("[2702][7207] 考え中のあと、3人の学んだポイントが表示され、作品に残る", async ({
  page,
}) => {
  await open(page);
  await expect(points(page).getByRole("status")).toContainText(
    "学んだポイントをまとめているよ",
  );

  const articles = points(page).getByRole("article");
  await expect(articles).toHaveCount(3);
  for (const [index, { name, text }] of POINTS.entries()) {
    await expect(articles.nth(index)).toContainText(text);
    const jammy = articles.nth(index).getByRole("img", { name });
    await expect(jammy).toBeVisible();
    // ジャミーは、吹き出しのしっぽの下の中央に立つ
    const [card, jar] = await Promise.all([
      articles.nth(index).boundingBox(),
      jammy.boundingBox(),
    ]);
    expect(
      Math.abs(
        (card?.x ?? 0) +
          (card?.width ?? 0) / 2 -
          ((jar?.x ?? Infinity) + (jar?.width ?? 0) / 2),
      ),
    ).toBeLessThan(3);
  }

  // 作品に残るため、サンプルを読み込めなくても出る
  await page.route(SAMPLE_CHUNK, (route) => route.abort());
  await page.reload();
  await expect(articles).toHaveCount(3);
});

test("[2703] 学んだポイントを読み込めなくても中身は表示され、読み直せる", async ({
  page,
}) => {
  await page.route(SAMPLE_CHUNK, (route) => route.abort());
  await open(page);

  await expect(points(page).getByRole("alert")).toContainText("ごめんね");
  await expectContents(page);

  await page.unroute(SAMPLE_CHUNK);
  await points(page).getByRole("button", { name: "もう一度" }).click();
  await expect(points(page)).toBeFocused();
  await expect(points(page).getByRole("article")).toHaveCount(3);
});

for (const { confirmed, step } of [
  { confirmed: [], step: "mappy" },
  { confirmed: ["mappy"], step: "jenity" },
  { confirmed: ["mappy", "jenity"], step: "rb" },
] as const) {
  test(`[2704] ${step} を確定していない作品では、そのステップへ移る`, async ({
    page,
  }) => {
    await seedWork(page, workWith(...confirmed));

    await page.goto(TOAST);

    await expect(page).toHaveURL(`/studio/${WORK.id}?step=${step}`);
    // 履歴を置き換えるため、「戻る」で設計書に戻らない
    await page.goBack();
    await expect(page).toHaveURL("/");
  });
}

for (const width of [320, 768, 1024]) {
  test(`[2701] 幅 ${width}px でも、横にはみ出さない`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    await expect(points(page).getByRole("article")).toHaveCount(3);

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });
}

test("[2701] 設計書は WCAG 2.2 AA を満たす @a11y", async ({ page }) => {
  await open(page);
  await expect(points(page).getByRole("article")).toHaveCount(3);

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
