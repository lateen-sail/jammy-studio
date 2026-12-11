import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { seedWork, WORK, workWith } from "./support/works";

const STUDIO = `/studio/${WORK.id}`;
const ITEMS = [
  { id: "home", name: "ホーム", purpose: "最初に見る", kind: "page" },
  {
    id: "books",
    name: "本を探す",
    purpose: "書名で探す",
    parentId: "home",
    kind: "list",
  },
];

/** サイトマップに2つの画面がある作品 */
function workWithPages(...confirmed: ("mappy" | "jenity")[]) {
  const work = workWith(...confirmed);
  return {
    ...work,
    proposals: {
      ...work.proposals,
      mappy: {
        jammy: "mappy",
        items: ITEMS,
        message: "考えたよ",
        status: confirmed.includes("mappy") ? "confirmed" : "proposed",
      },
    },
  };
}

async function open(page: Page, work = workWithPages()) {
  await seedWork(page, work);
  await page.goto(`${STUDIO}?step=mappy`);
  await expect(diagram(page)).toContainText("ホーム");
}

function diagram(page: Page) {
  return page.getByRole("img", { name: "サイトマップの図" });
}

function headings(page: Page) {
  return page
    .getByRole("region", { name: /^画面\s*のつながり$/ })
    .getByRole("heading", { level: 3 });
}

async function rename(page: Page, from: string, to: string) {
  await page.getByRole("button", { name: `「${from}」の名前を変える` }).click();
  await page.getByRole("textbox", { name: "名前" }).fill(to);
  await page.keyboard.press("Enter");
}

test("[2201][2205] 名前を変えると、一覧と図が変わり、再読み込みしても残る", async ({
  page,
}) => {
  await open(page);

  await rename(page, "本を探す", "図書室");

  await expect(headings(page)).toHaveText(["ホーム", "図書室"]);
  await expect(diagram(page)).toContainText("図書室");
  await expect(diagram(page)).not.toContainText("本を探す");
  await expect(
    page.getByRole("button", { name: "「図書室」の名前を変える" }),
  ).toBeFocused();

  await page.reload();
  await expect(headings(page)).toHaveText(["ホーム", "図書室"]);
});

test("[2201] 名前を変えるのを、Escape でやめられる", async ({ page }) => {
  await open(page);
  const button = page.getByRole("button", {
    name: "「ホーム」の名前を変える",
  });

  await button.click();
  await page.getByRole("textbox", { name: "名前" }).fill("トップ");
  await page.keyboard.press("Escape");

  await expect(headings(page)).toHaveText(["ホーム", "本を探す"]);
  await expect(button).toBeFocused();
});

for (const { label, name } of [
  { label: "空", name: " " },
  { label: "31文字", name: "あ".repeat(31) },
]) {
  test(`[2201] ${label}の名前には変えられず、理由が出る`, async ({ page }) => {
    await open(page);

    await rename(page, "ホーム", name);

    await expect(page.getByRole("alert")).toContainText("名前");
    await expect(page.getByRole("textbox", { name: "名前" })).toBeFocused();
  });
}

test("[2201][2205] 消すと、一覧と図から消え、再読み込みしても残る", async ({
  page,
}) => {
  await open(page);

  await page.getByRole("button", { name: "「本を探す」を消す" }).click();

  await expect(headings(page)).toHaveText(["ホーム"]);
  await expect(diagram(page)).not.toContainText("本を探す");

  await page.reload();
  await expect(headings(page)).toHaveText(["ホーム"]);
});

test("[2201] 消したすぐあとは、元に戻せる", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "「ホーム」を消す" }).click();
  await expect(page.getByText("「ホーム」を消しました")).toBeVisible();
  const undo = page.getByRole("button", { name: "元に戻す" });
  await expect(undo).toBeFocused();

  await undo.click();

  await expect(headings(page)).toHaveText(["ホーム", "本を探す"]);
  await expect(diagram(page)).toContainText("ホーム");
});

test("[2201][2205] 手で足すと、一覧と図に出て、再読み込みしても残る", async ({
  page,
}) => {
  await open(page);
  const add = page.getByRole("button", { name: "画面を足す" });

  await add.click();
  await page.getByRole("textbox", { name: "名前" }).fill("設定");
  await page.getByRole("textbox", { name: "目的" }).fill("通知を切り替える");
  await page
    .getByRole("combobox", { name: "親の画面" })
    .selectOption("本を探す");
  await page.getByRole("combobox", { name: "種類" }).selectOption("ページ");
  await page.getByRole("button", { name: "足す", exact: true }).click();

  await expect(headings(page)).toHaveText(["ホーム", "本を探す", "設定"]);
  await expect(diagram(page)).toContainText("設定");
  await expect(add).toBeFocused();

  await page.reload();
  await expect(headings(page)).toHaveText(["ホーム", "本を探す", "設定"]);
  await expect(page.getByRole("listitem").last()).toContainText(
    "目的通知を切り替える親の画面本を探す種類ページ",
  );
});

test("[2201] 名前と目的がないと足せず、理由が出る", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "画面を足す" }).click();

  await page.getByRole("button", { name: "足す", exact: true }).click();

  await expect(page.getByRole("alert")).toHaveText([
    "名前を入力してください",
    "目的を入力してください",
  ]);
  await expect(page.getByRole("textbox", { name: "名前" })).toBeFocused();
  await expect(headings(page)).toHaveCount(2);
});

test("[2202] 「確定」で、次のジャミーのステップが開く", async ({ page }) => {
  await open(page);

  await page.getByRole("button", { name: "確定してジェニティに渡す" }).click();

  await expect(page).toHaveURL(`${STUDIO}?step=jenity`);
  await expect(
    page.getByRole("navigation", { name: "ステップ" }).getByRole("listitem"),
  ).toHaveText([/画面.*できた/, /データ.*いまここ/, /API.*まだ/, /設計書/]);
  const talk = page.getByRole("group", { name: "ジェニティのステップ" });
  await expect(talk).toBeFocused();
  await expect(talk.getByRole("heading").first()).toBeInViewport();

  // 確定したことと、今のステップが保存されている
  await page.goto(STUDIO);
  await expect(page.getByRole("heading", { name: "ジェニティ" })).toBeVisible();
});

test("[2202] 画面が1つもないと、確定できない", async ({ page }) => {
  await open(page);
  for (const name of ["本を探す", "ホーム"]) {
    await page.getByRole("button", { name: `「${name}」を消す` }).click();
  }

  await expect(
    page.getByRole("button", { name: "確定してジェニティに渡す" }),
  ).toBeDisabled();
  await expect(page.getByText("1つ以上あると確定できます")).toBeVisible();
});

test("[2203] 確定したステップを直すと、後ろのステップが作り直しを勧める", async ({
  page,
}) => {
  await open(page, workWithPages("mappy", "jenity"));
  const notice = page.getByText("前のステップが変わったよ");
  const steps = page.getByRole("navigation", { name: "ステップ" });
  await steps.getByRole("link", { name: "データ" }).click();
  await expect(page.getByRole("heading", { name: "ジェニティ" })).toBeVisible();
  await expect(notice).toHaveCount(0);

  await steps.getByRole("link", { name: "画面" }).click();
  await rename(page, "ホーム", "トップ");
  await expect(notice).toHaveCount(0);
  await steps.getByRole("link", { name: "データ" }).click();

  await expect(notice).toBeVisible();
});

test("[2201] 直している間も WCAG 2.2 AA を満たす @a11y", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "「本を探す」を消す" }).click();
  await page.getByRole("button", { name: "画面を足す" }).click();
  await page.getByRole("button", { name: "足す", exact: true }).click();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("[2201][2202] 幅 320px でも、入力欄とボタンがはみ出さない", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page);
  await page.getByRole("button", { name: "「ホーム」の名前を変える" }).click();
  await page.getByRole("button", { name: "画面を足す" }).click();

  const confirm = page.getByRole("button", {
    name: "確定してジェニティに渡す",
  });
  const padding = await confirm.evaluate((button) => {
    const icon = button.querySelector("svg");
    return (
      button.getBoundingClientRect().right -
      (icon?.getBoundingClientRect().right ?? Infinity)
    );
  });
  expect(padding).toBeGreaterThanOrEqual(12);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
});
