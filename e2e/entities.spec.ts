import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { seedWork, WORK } from "./support/works";

const STUDIO = `/studio/${WORK.id}`;
const LABELS = ["利用者", "本", "感想", "おすすめ"];
/** サイトマップを確定し、名前を1つ変え、「本の詳細」を消した作品 */
const CONFIRMED = {
  ...WORK,
  current: "jenity",
  proposals: {
    mappy: {
      jammy: "mappy",
      items: [
        { id: "home", name: "ホーム", purpose: "見る", kind: "page" },
        {
          id: "book-search",
          name: "図書室",
          purpose: "探す",
          kind: "list",
          parentId: "home",
        },
        { id: "mypage", name: "マイページ", purpose: "見る", kind: "page" },
      ],
      message: "考えたよ",
      status: "confirmed",
    },
  },
};

function list(page: Page) {
  return page.getByRole("list", { name: "データの一覧" });
}

function headings(page: Page) {
  return list(page).getByRole("heading", { level: 3 });
}

function figure(page: Page) {
  return page.getByRole("figure");
}

async function open(page: Page) {
  await seedWork(page, CONFIRMED);
  await page.goto(`${STUDIO}?step=jenity`);
  await expect(headings(page)).toHaveText(LABELS);
}

test("[2401] 考え中のあと、データが ER図と一覧で表示される", async ({
  page,
}) => {
  await seedWork(page, CONFIRMED);
  await page.goto(`${STUDIO}?step=jenity`);

  await expect(
    page.getByRole("status").filter({ hasText: "データを分けているの" }),
  ).toBeVisible();

  await expect(headings(page)).toHaveText(LABELS);
  for (const name of ["users", "books", "reviews", "recommendations"]) {
    await expect(
      figure(page).getByRole("list", { name: `${name} の項目` }),
    ).toBeVisible();
  }
  await expect(page.getByText("データを4つに分けたよ")).toBeVisible();
});

test("[2402] 各行に、項目、関係、使う画面、理由が出る", async ({ page }) => {
  await open(page);

  const row = list(page).getByRole("listitem").nth(1);
  // サイトマップで変えた名前で出し、消した「本の詳細」は出さない
  await expect(row).toHaveText(
    /本\s*books\s*(?:なぜ？)?\s*項目\s*id, title, author, isbn\s*関係\s*books 1 対 多 reviews、books 1 対 多 recommendations\s*使う画面\s*図書室\s*なぜ？/,
  );
});

test("[2403] 「Mermaid をコピー」で、ER図のコードがコピーされる", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);

  await page.getByRole("button", { name: "Mermaid をコピー" }).click();

  await expect(
    page.getByRole("status").filter({ hasText: "コピーしました" }),
  ).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('erDiagram\n  "users"["利用者"] {');
  expect(copied).toContain('"users" ||--o{ "reviews" : "user_id"');
});

test("[2403] コピーできないときは、そのことを伝える", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("拒否"));
  });
  await open(page);

  await page.getByRole("button", { name: "Mermaid をコピー" }).click();

  await expect(page.getByText("コピーできませんでした")).toBeVisible();
});

test("[2404] 名前を変える、消す、足すと、ER図と一覧が変わり、再読み込みしても残る", async ({
  page,
}) => {
  await open(page);

  await page.getByRole("button", { name: "「本」の名前を変える" }).click();
  await page.getByRole("textbox", { name: "名前" }).fill("書籍");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "「おすすめ」を消す" }).click();
  await expect(page.getByText("「おすすめ」を消しました")).toBeVisible();
  await page.getByRole("button", { name: "テーブルを足す" }).click();
  await page.getByRole("textbox", { name: "名前", exact: true }).fill("タグ");
  await page.getByRole("textbox", { name: "テーブル名" }).fill("tags");
  await page.getByRole("checkbox", { name: "図書室" }).check();
  await page.getByRole("button", { name: "足す", exact: true }).click();

  const edited = ["利用者", "書籍", "感想", "タグ"];
  await expect(headings(page)).toHaveText(edited);
  await expect(figure(page)).toContainText("books書籍");
  await expect(figure(page)).toContainText("tagsタグ");
  await expect(figure(page)).not.toContainText("recommendations");
  await expect(list(page).getByRole("listitem").last()).toContainText(
    "項目id関係なし使う画面図書室",
  );

  await page.reload();
  await expect(headings(page)).toHaveText(edited);
});

test("[2404] 同じテーブル名は足せず、理由が出る", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "テーブルを足す" }).click();
  await page.getByRole("textbox", { name: "名前", exact: true }).fill("本棚");
  await page.getByRole("textbox", { name: "テーブル名" }).fill("books");

  await page.getByRole("button", { name: "足す", exact: true }).click();

  await expect(page.getByRole("alert")).toContainText("同じテーブル名");
  await expect(page.getByRole("textbox", { name: "テーブル名" })).toBeFocused();
});

test("[2404] 作り直すと、直した名前が残り、消したデータが戻る", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("button", { name: "「本」の名前を変える" }).click();
  await page.getByRole("textbox", { name: "名前" }).fill("書籍");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "「感想」を消す" }).click();
  await expect(headings(page)).toHaveCount(3);

  await page.getByRole("button", { name: "作り直す" }).click();

  await expect(headings(page)).toHaveText([
    "利用者",
    "書籍",
    "感想",
    "おすすめ",
  ]);
});

test("[2404] 確定すると、アールビーのステップが開く", async ({ page }) => {
  await open(page);

  await page.getByRole("button", { name: "確定してアールビーに渡す" }).click();

  await expect(page).toHaveURL(`${STUDIO}?step=rb`);
  await expect(page.getByRole("heading", { name: "アールビー" })).toBeVisible();
});

test("[2404] 前のステップを直したあとに作り直すと、知らせが消える", async ({
  page,
}) => {
  await open(page);
  const steps = page.getByRole("navigation", { name: "ステップ" });
  await steps.getByRole("link", { name: "画面" }).click();
  await page.getByRole("button", { name: "「図書室」を消す" }).click();
  await steps.getByRole("link", { name: "データ" }).click();
  const notice = page.getByText("前のステップが変わったよ");
  await expect(notice).toBeVisible();

  await page.getByRole("button", { name: "作り直す" }).click();

  await expect(notice).toHaveCount(0);
  // 消した画面は、作り直しても使う画面に出ない
  await expect(list(page).getByRole("listitem").nth(1)).toContainText(
    "使う画面なし",
  );
});

test("[2401] 幅 320px でも、ER図と一覧がはみ出さない", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page);
  await page.getByRole("button", { name: "テーブルを足す" }).click();

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
  const overflows = await figure(page)
    .locator("*")
    .evaluateAll((elements) =>
      elements
        .filter((element) => element.scrollWidth > element.clientWidth + 1)
        .filter((element) => getComputedStyle(element).display !== "inline")
        .map((element) => element.textContent),
    );
  expect(overflows).toEqual([]);
});

test("[2401] データの提案は WCAG 2.2 AA を満たす @a11y", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "テーブルを足す" }).click();
  await page.getByRole("button", { name: "足す", exact: true }).click();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
