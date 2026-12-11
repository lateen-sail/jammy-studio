import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { sampleWork, seedWork, WORK } from "./support/works";

const STUDIO = `/studio/${WORK.id}`;
const NAMES = [
  "書名や著者名で本を探す",
  "1冊の本の情報を読む",
  "1冊の本への感想を読む",
  "感想を書いて残す",
  "自分の感想を消す",
  "自分の情報と、感想の数を読む",
  "すすめられた本の一覧を読む",
  "友だちに本をすすめる",
];

function list(page: Page) {
  return page.getByRole("list", { name: "APIの一覧" });
}

function headings(page: Page) {
  return list(page).getByRole("heading", { level: 3 });
}

async function open(page: Page) {
  const work = sampleWork("mappy", "jenity");
  const { mappy, jenity } = work.proposals as Record<string, unknown>;
  // API の提案だけ、まだない
  await seedWork(page, { ...work, proposals: { mappy, jenity } });
  await page.goto(`${STUDIO}?step=rb`);
  await expect(headings(page)).toHaveText(NAMES);
}

test("[2501] 考え中のあと、APIが一覧で表示される", async ({ page }) => {
  const work = sampleWork("mappy", "jenity");
  const { mappy, jenity } = work.proposals as Record<string, unknown>;
  await seedWork(page, { ...work, proposals: { mappy, jenity } });
  await page.goto(`${STUDIO}?step=rb`);

  await expect(
    page.getByRole("status").filter({ hasText: "APIの形を決めているんだ" }),
  ).toBeVisible();

  await expect(headings(page)).toHaveText(NAMES);
  await expect(page.getByText("APIを8つに決めたよ")).toBeVisible();
});

test("[2502] 各行に、メソッド、パス、使う画面、例、理由が出る", async ({
  page,
}) => {
  await open(page);

  const row = list(page).getByRole("listitem").nth(3);
  await expect(row).toContainText("メソッドPOSTパス/reviews使う画面感想を書く");
  await expect(
    row.getByRole("figure", { name: "リクエストの例" }),
  ).toContainText('"bookId": "b1"');
  await expect(
    row.getByRole("figure", { name: "レスポンスの例" }),
  ).toContainText('"id": "r2"');
  await expect(row).toContainText("なぜ？");

  // GET にはリクエストの例がない
  await expect(
    list(page)
      .getByRole("listitem")
      .first()
      .getByRole("figure", { name: "リクエストの例" }),
  ).toHaveCount(0);
});

test("[2502] 例を等幅の文字で表示し、コピーできる", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  const example = list(page)
    .getByRole("listitem")
    .nth(4)
    .getByRole("figure", { name: "レスポンスの例" });
  await expect(example.locator("code")).toHaveCSS("font-family", /monospace/);

  await page
    .getByRole("button", {
      name: "「自分の感想を消す」のレスポンスの例をコピー",
    })
    .click();

  await expect(example.getByRole("status")).toHaveText("コピーしました");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    '{\n  "deleted": true\n}',
  );
});

test("[2501] 名前を変える、消す、足すと一覧が変わり、再読み込みしても残る", async ({
  page,
}) => {
  await open(page);

  await page
    .getByRole("button", { name: "「感想を書いて残す」の名前を変える" })
    .click();
  await page.getByRole("textbox", { name: "名前" }).fill("感想を送る");
  await page.keyboard.press("Enter");
  await page
    .getByRole("button", { name: "「自分の感想を消す」を消す" })
    .click();
  await page.getByRole("button", { name: "APIを足す" }).click();
  await page.getByRole("textbox", { name: "目的" }).fill("感想を直す");
  await page.getByRole("combobox", { name: "メソッド" }).selectOption("PATCH");
  await page.getByRole("textbox", { name: "パス" }).fill("/reviews/{id}");
  await page.getByRole("checkbox", { name: "マイページ" }).check();
  await page.getByRole("button", { name: "足す", exact: true }).click();

  const edited = [
    ...NAMES.slice(0, 3),
    "感想を送る",
    ...NAMES.slice(5),
    "感想を直す",
  ];
  await expect(headings(page)).toHaveText(edited);
  await expect(list(page).getByRole("listitem").last()).toContainText(
    "メソッドPATCHパス/reviews/{id}使う画面マイページ",
  );

  await page.reload();
  await expect(headings(page)).toHaveText(edited);
});

test("[2501] 目的とパスがないと足せず、理由が出る", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "APIを足す" }).click();

  await page.getByRole("button", { name: "足す", exact: true }).click();

  await expect(page.getByRole("alert")).toHaveText([
    "目的を入力してください",
    "パスを入力してください",
  ]);
  await expect(page.getByRole("textbox", { name: "目的" })).toBeFocused();
});

test("[2501] 作り直すと、直した名前が残り、消したAPIが戻る", async ({
  page,
}) => {
  await open(page);
  await page
    .getByRole("button", { name: "「感想を書いて残す」の名前を変える" })
    .click();
  await page.getByRole("textbox", { name: "名前" }).fill("感想を送る");
  await page.keyboard.press("Enter");
  await page
    .getByRole("button", { name: "「自分の感想を消す」を消す" })
    .click();
  await expect(headings(page)).toHaveCount(7);

  await page.getByRole("button", { name: "作り直す" }).click();

  await expect(headings(page)).toHaveText([
    ...NAMES.slice(0, 3),
    "感想を送る",
    ...NAMES.slice(4),
  ]);
});

test("[2503] 確定すると設計書が開き、スタジオから設計書へのリンクが使える", async ({
  page,
}) => {
  await open(page);
  const link = page
    .getByRole("navigation", { name: "ステップ" })
    .getByRole("link", { name: "設計書" });
  await expect(link).toHaveCount(0);

  await page.getByRole("button", { name: "確定して設計書へ" }).click();

  await expect(page).toHaveURL(`/toast/${WORK.id}`);
  await page.goto(STUDIO);
  await link.click();
  await expect(page).toHaveURL(`/toast/${WORK.id}`);
});

test("[2501] 幅 320px でも、一覧がはみ出さない", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page);
  await page.getByRole("button", { name: "APIを足す" }).click();

  const overflows = await page.evaluate(() =>
    [document.documentElement, ...document.querySelectorAll("pre")].map(
      ({ scrollWidth, clientWidth }) => scrollWidth - clientWidth,
    ),
  );
  expect(Math.max(...overflows)).toBeLessThanOrEqual(0);
});

test("[2501] APIの提案は WCAG 2.2 AA を満たす @a11y", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "APIを足す" }).click();
  await page.getByRole("button", { name: "足す", exact: true }).click();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
