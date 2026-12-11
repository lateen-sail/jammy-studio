import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { sampleWork, seedWork, WORK } from "./support/works";

const SAMPLE_CHUNK = /\/assets\/reading-[\w-]+\.js$/;
const JAMMIES = [
  { step: "mappy", name: "マッピー" },
  { step: "jenity", name: "ジェニティ" },
  { step: "rb", name: "アールビー" },
] as const;
const REVIEWS = "感想は、なぜ分けたの？";
const REVIEWS_ANSWER =
  "本のテーブルに感想を入れると、1冊に1つしか書けなくなっちゃうの。分けておけば、何人でも、何回でも書けるよ！";

type Step = (typeof JAMMIES)[number]["step"];

function talk(page: Page) {
  return page.getByRole("complementary", { name: /と話す$/ });
}

function questions(page: Page) {
  return talk(page).getByRole("group", { name: /に「なぜ？」を聞く$/ });
}

/** 会話の吹き出し。1つ目は提案のせりふ */
function bubbles(page: Page) {
  return talk(page).locator("p:has(> svg)");
}

async function open(page: Page, step: Step = "jenity") {
  await seedWork(page, sampleWork("mappy", "jenity"));
  await page.goto(`/studio/${WORK.id}?step=${step}`);
  await expect(page.getByRole("button", { name: "作り直す" })).toBeVisible();
}

for (const { step, name } of JAMMIES) {
  test(`[2601][2606] ${name}の「なぜ？」が3つ以上並び、自由に書く欄はない`, async ({
    page,
  }) => {
    await open(page, step);

    await expect(
      talk(page).getByRole("group", { name: `${name}に「なぜ？」を聞く` }),
    ).toBeVisible();
    expect(
      await questions(page).getByRole("button").count(),
    ).toBeGreaterThanOrEqual(3);
    await expect(talk(page).getByRole("textbox")).toHaveCount(0);
  });
}

test("[2602] 質問を選ぶと、利用者の吹き出しのあと、答えが少しずつ表示される", async ({
  page,
}) => {
  await open(page);
  const chip = questions(page).getByRole("button", { name: REVIEWS });
  await expect(chip).toHaveAttribute("aria-pressed", "false");

  await chip.click();

  await expect(bubbles(page).filter({ hasText: REVIEWS })).toBeVisible();
  await expect(chip).toBeDisabled();
  const answer = bubbles(page).filter({ hasText: "本のテーブルに" });
  await expect(answer).toHaveText(REVIEWS_ANSWER);
  await expect(chip).toBeEnabled();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect(chip).toBeFocused();
  // 利用者の吹き出しは右、ジャミーの吹き出しは左に寄る
  const learner = await bubbles(page)
    .filter({ hasText: REVIEWS })
    .boundingBox();
  const jammy = await answer.boundingBox();
  expect(learner?.x).toBeGreaterThan(jammy?.x ?? Infinity);
});

test("[2602] 続けて聞け、ステップを移って戻っても会話が残る", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await questions(page).getByRole("button").nth(0).click();
  await questions(page).getByRole("button").nth(1).click();
  await expect(bubbles(page)).toHaveCount(5);

  const steps = page.getByRole("navigation", { name: "ステップ" });
  await steps.getByRole("link", { name: "画面" }).click();
  await expect(bubbles(page)).toHaveCount(1);
  await steps.getByRole("link", { name: "データ" }).click();
  await expect(bubbles(page)).toHaveCount(5);

  // 会話は保存しない
  await page.reload();
  await expect(questions(page)).toBeVisible();
  await expect(bubbles(page)).toHaveCount(1);
});

test("[2603] 項目の「なぜ？」で、その項目の質問が選ばれる", async ({
  page,
}) => {
  await open(page);

  await page
    .getByRole("button", { name: "「感想」の「なぜ？」を聞く" })
    .click();

  await expect(
    questions(page).getByRole("button", { name: REVIEWS }),
  ).toHaveAttribute("aria-pressed", "true");
  const turn = talk(page).getByRole("group", { name: REVIEWS });
  await expect(turn).toBeFocused();
  await expect(turn).toBeInViewport({ ratio: 1 });
  await expect(turn).toContainText(REVIEWS_ANSWER);
});

test("[2603] 質問のない項目には「なぜ？」が出ない", async ({ page }) => {
  await open(page);

  await expect(
    page.getByRole("button", { name: /^「.+」の「なぜ？」を聞く$/ }),
  ).toHaveCount(3);
  await expect(
    page.getByRole("button", { name: "「利用者」の「なぜ？」を聞く" }),
  ).toHaveCount(0);
});

test("[2604] 答えが、読み上げで1回だけ全文伝わる", async ({ page }) => {
  await open(page);

  await questions(page).getByRole("button", { name: REVIEWS }).click();

  // 1文字ずつ読まれないよう、表示の途中から全文を伝える
  await expect(talk(page).getByRole("status")).toHaveText(REVIEWS_ANSWER, {
    timeout: 500,
  });
});

test("[2604] 動きを減らす設定では、すぐに全文が出る", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  const chip = questions(page).getByRole("button", { name: REVIEWS });

  await chip.click();

  await expect(chip).toBeEnabled({ timeout: 200 });
  await expect(bubbles(page).filter({ hasText: "本のテーブルに" })).toHaveText(
    REVIEWS_ANSWER,
  );
});

test("[2605] 質問の読み込みに失敗すると謝り、「もう一度」で読み直せる", async ({
  page,
}) => {
  await page.route(SAMPLE_CHUNK, (route) => route.abort());
  await open(page);
  await expect(talk(page).getByRole("alert")).toContainText("ごめんね");
  await page.unroute(SAMPLE_CHUNK);

  await talk(page).getByRole("button", { name: "もう一度" }).click();

  await expect(questions(page)).toBeVisible();
  await expect(talk(page).getByRole("alert")).toHaveCount(0);
});

for (const width of [320, 1024]) {
  test(`[2601] 幅 ${width}px でも、会話と質問がはみ出さない`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 600 });
    await open(page);
    for (const index of [0, 1, 2]) {
      const chip = questions(page).getByRole("button").nth(index);
      await chip.click();
      await expect(chip).toBeEnabled();
    }

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
    expect(
      await talk(page).evaluate((aside) =>
        Math.max(
          ...[...aside.querySelectorAll("button, p, h2")].map(
            (element) =>
              element.getBoundingClientRect().right -
              aside.getBoundingClientRect().right,
          ),
        ),
      ),
    ).toBeLessThanOrEqual(0);
  });
}

test("[2601] 広い画面では、一覧の下まで進んでも話す列が見える", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, "rb");

  await page.getByRole("button", { name: "確定して設計書へ" }).focus();

  await expect(
    talk(page).getByRole("heading", { name: "アールビー" }),
  ).toBeInViewport();
});

test("[2601][2605] 会話と失敗の表示は WCAG 2.2 AA を満たす @a11y", async ({
  page,
}) => {
  const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
  await open(page);
  await questions(page).getByRole("button", { name: REVIEWS }).click();
  await expect(
    questions(page).getByRole("button", { name: REVIEWS }),
  ).toBeEnabled();
  const asked = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(asked.violations).toEqual([]);

  await page.route(SAMPLE_CHUNK, (route) => route.abort());
  await page.reload();
  await expect(talk(page).getByRole("alert")).toBeVisible();
  const failed = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(failed.violations).toEqual([]);
});
