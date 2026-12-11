import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { seedWork, WORK } from "./support/works";

const STUDIO = `/studio/${WORK.id}?step=mappy`;
const SAMPLE_CHUNK = /\/assets\/reading-[\w-]+\.js$/;
const REASON = "最初の画面だよ";

/** サンプルの6画面のうち、1つの名前を変え、1つを足し、ほかを消したあとの作品 */
const EDITED = {
  ...WORK,
  current: "jenity",
  proposals: {
    mappy: {
      jammy: "mappy",
      items: [
        {
          id: "home",
          name: "トップ",
          purpose: "最初に見る",
          kind: "page",
          reason: REASON,
          isRenamed: true,
        },
        { id: "new", name: "設定", purpose: "切り替える", kind: "page" },
      ],
      message: "考えたよ",
      status: "confirmed",
    },
    jenity: {
      jammy: "jenity",
      items: [],
      message: "分けたの",
      status: "confirmed",
    },
  },
};
const EDITED_NAMES = ["トップ", "設定"];
const REGENERATED_NAMES = [
  "トップ",
  "本を探す",
  "本の詳細",
  "感想を書く",
  "マイページ",
  "すすめられた本",
  "設定",
];

/** 提案の列 */
function proposal(page: Page) {
  return page.getByRole("region", { name: /^画面\s*のつながり$/ });
}

function headings(page: Page) {
  return proposal(page).getByRole("heading", { level: 3 });
}

function regenerateButton(page: Page) {
  return page.getByRole("button", { name: "作り直す" });
}

async function open(page: Page) {
  await seedWork(page, EDITED);
  await page.goto(STUDIO);
  await expect(headings(page)).toHaveText(EDITED_NAMES);
}

/** サンプルの読み込みを、返した関数を呼ぶまで止める */
async function holdSample(page: Page) {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(SAMPLE_CHUNK, async (route) => {
    await held;
    await route.fallback();
  });
  return release;
}

test("[2301][2302] 直した項目と足した項目が残り、消した項目が戻る", async ({
  page,
}) => {
  await open(page);

  await regenerateButton(page).click();

  await expect(headings(page)).toHaveText(REGENERATED_NAMES);
  await expect(page.getByText("作り直しました")).toBeVisible();
  await expect(regenerateButton(page)).toBeFocused();
  // 提案が proposed に戻ると、次のステップは開けない
  const steps = page.getByRole("navigation", { name: "ステップ" });
  await expect(steps.getByRole("listitem").nth(1)).toContainText("まだ");

  await page.reload();
  await expect(headings(page)).toHaveText(REGENERATED_NAMES);
});

test("[2301][2302] 画面で直したあとに作り直しても、直した名前が残る", async ({
  page,
}) => {
  await seedWork(page, WORK);
  await page.goto(STUDIO);
  await expect(headings(page)).toHaveCount(6);
  await page
    .getByRole("button", { name: "「本を探す」の名前を変える" })
    .click();
  await page.getByRole("textbox", { name: "名前" }).fill("図書室");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "「ホーム」を消す" }).click();
  await expect(headings(page)).toHaveCount(5);

  await regenerateButton(page).click();

  await expect(headings(page)).toHaveText([
    "ホーム",
    "図書室",
    ...REGENERATED_NAMES.slice(2, 6),
  ]);
  await expect(page.getByRole("button", { name: "元に戻す" })).toHaveCount(0);
});

test("[2302] 作り直して確定すると、後ろのステップが作り直しを勧める", async ({
  page,
}) => {
  await open(page);
  await regenerateButton(page).click();
  await expect(headings(page)).toHaveText(REGENERATED_NAMES);

  await page.getByRole("button", { name: "確定してジェニティに渡す" }).click();

  await expect(page.getByText("前のステップが変わったよ")).toBeVisible();
});

test("[2303] 読み直しの間も前の提案が見え、直す操作はできない", async ({
  page,
}) => {
  // スタジオを開くと質問のためにサンプルを読むため、開く前に止める
  const release = await holdSample(page);
  await open(page);

  await regenerateButton(page).click();

  await expect(
    page.getByRole("status").filter({ hasText: "サンプルを読み直しています" }),
  ).toBeVisible();
  await expect(headings(page)).toHaveText(EDITED_NAMES);
  await expect(
    page.getByRole("img", { name: "サイトマップの図" }),
  ).toContainText("トップ");
  for (const name of [
    "「設定」を消す",
    "画面を足す",
    "確定してジェニティに渡す",
  ]) {
    await expect(page.getByRole("button", { name })).toBeDisabled();
  }

  release();
  await expect(headings(page)).toHaveText(REGENERATED_NAMES);
  await expect(page.getByRole("button", { name: "画面を足す" })).toBeEnabled();
});

test("[2304] 読み直しに失敗しても前の提案が残り、「もう一度」で読み直せる", async ({
  page,
}) => {
  await page.route(SAMPLE_CHUNK, (route) => route.abort());
  await open(page);

  await regenerateButton(page).click();

  await expect(proposal(page).getByRole("alert")).toContainText("ごめんね");
  await expect(headings(page)).toHaveText(EDITED_NAMES);
  await expect(
    page.getByRole("button", { name: "確定してジェニティに渡す" }),
  ).toBeEnabled();
  await page.unroute(SAMPLE_CHUNK);

  await proposal(page).getByRole("button", { name: "もう一度" }).click();

  await expect(regenerateButton(page)).toBeFocused();
  await expect(headings(page)).toHaveText(REGENERATED_NAMES);
  await expect(proposal(page).getByRole("alert")).toHaveCount(0);
});

test("[2304] 失敗したあとに開き直しても、直した内容が残る", async ({
  page,
}) => {
  await page.route(SAMPLE_CHUNK, (route) => route.abort());
  await open(page);
  await regenerateButton(page).click();
  await expect(proposal(page).getByRole("alert")).toBeVisible();

  await page.reload();

  await expect(headings(page)).toHaveText(EDITED_NAMES);
});

test("[2301] 幅 320px でも、作り直すボタンがはみ出さない", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page);
  await regenerateButton(page).click();
  await expect(headings(page)).toHaveText(REGENERATED_NAMES);

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
});

test("[2303][2304] 読み直し中も失敗したあとも WCAG 2.2 AA を満たす @a11y", async ({
  page,
}) => {
  const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
  // スタジオを開くと質問のためにサンプルを読むため、開く前に止める
  const release = await holdSample(page);
  await open(page);
  await regenerateButton(page).click();
  await expect(page.getByText("サンプルを読み直しています")).toBeVisible();
  const loading = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(loading.violations).toEqual([]);

  release();
  await page.route(SAMPLE_CHUNK, (route) => route.abort());
  await page.reload();
  await regenerateButton(page).click();
  await expect(proposal(page).getByRole("alert")).toBeVisible();
  const failed = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(failed.violations).toEqual([]);
});
