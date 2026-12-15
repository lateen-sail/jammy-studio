import { readFileSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { seedWork, WORK } from "./support/works";

const STUDIO = `/studio/${WORK.id}?step=mappy`;
const SAMPLE_CHUNK = /\/assets\/reading-[\w-]+\.js$/;
/** mermaid の本体にだけある文 */
const MERMAID_MARK = "suppressErrorRendering";
const PAGE_NAMES = [
  "ホーム",
  "本を探す",
  "本の詳細",
  "感想を書く",
  "マイページ",
  "すすめられた本",
];

function diagram(page: Page) {
  return page.getByRole("img", { name: "サイトマップの図" });
}

function rows(page: Page) {
  return page
    .getByRole("region", { name: /^画面\s*のつながり$/ })
    .getByRole("listitem");
}

/** 本番と同じ CSP を付けて開く */
async function applyCsp(page: Page) {
  const config = JSON.parse(readFileSync("vercel.json", "utf8")) as {
    headers: { headers: { key: string; value: string }[] }[];
  };
  const csp = config.headers
    .flatMap(({ headers }) => headers)
    .find(({ key }) => key === "Content-Security-Policy");
  if (!csp) throw new Error("vercel.json に CSP がない");
  await page.route("**/studio/**", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), [csp.key]: csp.value },
    });
  });
}

test("[2101] 考え中のあと、サイトマップが図と一覧で表示される", async ({
  page,
}) => {
  await seedWork(page, WORK);
  await page.goto(STUDIO);

  await expect(
    page.getByRole("status").filter({ hasText: "画面を並べているよ" }),
  ).toBeVisible();

  await expect(rows(page)).toHaveCount(PAGE_NAMES.length);
  for (const name of PAGE_NAMES) {
    await expect(diagram(page).getByText(name, { exact: true })).toBeVisible();
  }
});

test("[2101] 読み込んだ提案は作品に残り、開き直しても考え中にならない", async ({
  page,
}) => {
  await seedWork(page, WORK);
  await page.goto(STUDIO);
  await expect(rows(page)).toHaveCount(PAGE_NAMES.length);
  // 提案を読み込めなくても、保存した提案が出る
  await page.route(SAMPLE_CHUNK, (route) => route.abort());

  await page.reload();

  await expect(rows(page)).toHaveCount(PAGE_NAMES.length);
  await expect(page.getByText("画面を並べているよ")).toHaveCount(0);
});

test("[2101] 本番の CSP でも図が表示される", async ({ page }) => {
  await seedWork(page, WORK);
  await applyCsp(page);
  await page.goto(STUDIO);

  await expect(diagram(page).getByText("すすめられた本")).toBeVisible();
});

test("[2103] 記号を含む名前も、図に全角で出る", async ({ page }) => {
  const name = '"A"#1&<b>[c](d)';
  await seedWork(page, {
    ...WORK,
    proposals: {
      mappy: {
        jammy: "mappy",
        items: [{ id: "home", name, purpose: "見る", kind: "page" }],
        message: "考えたよ",
        status: "proposed",
      },
    },
  });
  await page.goto(STUDIO);

  await expect(diagram(page)).toContainText("＂A＂＃1＆＜b＞［c］（d）");
});

test("[2104] 読み込みに失敗すると謝り、「もう一度」で読み直せる", async ({
  page,
}) => {
  await seedWork(page, WORK);
  await page.route(SAMPLE_CHUNK, (route) => route.abort());
  await page.goto(STUDIO);

  await expect(page.getByRole("alert")).toContainText("ごめんね");

  await page.unroute(SAMPLE_CHUNK);
  await page.getByRole("button", { name: "もう一度" }).click();
  await expect(rows(page)).toHaveCount(PAGE_NAMES.length);
});

test("[2105] 初回の JavaScript に mermaid が含まれない", async ({ page }) => {
  const urls = new Set<string>();
  page.on("request", (request) => {
    if (request.resourceType() === "script") urls.add(request.url());
  });
  const hasMermaid = async () => {
    const scripts = await Promise.all(
      [...urls].map(async (url) => (await page.request.get(url)).text()),
    );
    return scripts.some((script) => script.includes(MERMAID_MARK));
  };

  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(urls.size).toBeGreaterThan(0);
  expect(await hasMermaid()).toBe(false);

  // 目印が正しいことを、図を出したあとに確かめる
  await seedWork(page, WORK);
  await page.goto(STUDIO);
  await expect(diagram(page)).toBeVisible();
  expect(await hasMermaid()).toBe(true);
});

test("[2106] 図を読み込めなくても、一覧で確かめられる", async ({ page }) => {
  await seedWork(page, WORK);
  await page.route(/\/assets\/mermaid\.core-[\w-]+\.js$/, (route) =>
    route.abort(),
  );
  await page.goto(STUDIO);

  await expect(page.getByText("図を表示できませんでした")).toBeVisible();
  await expect(rows(page)).toHaveCount(PAGE_NAMES.length);
});

test("[2106] 図の文字が箱からはみ出さない", async ({ page }) => {
  await seedWork(page, WORK);
  await page.goto(STUDIO);
  await expect(diagram(page)).toBeVisible();

  const overflows = await diagram(page)
    .locator(".mindmap-node")
    .evaluateAll((nodes) =>
      nodes.map((node) => {
        const text = node.querySelector("text")?.getBoundingClientRect();
        const box = node
          .querySelector(".label-container, rect, path")
          ?.getBoundingClientRect();
        if (!text || !box) return Infinity;
        return Math.max(box.left - text.left, text.right - box.right);
      }),
    );
  expect(overflows).toHaveLength(PAGE_NAMES.length);
  expect(Math.max(...overflows)).toBeLessThanOrEqual(0);
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`[7211] 動きの設定が ${reducedMotion} でも、図の箱がすべて図の中に収まる`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await seedWork(page, WORK);
    await page.goto(STUDIO);
    await expect(diagram(page)).toBeVisible();

    const overflows = await diagram(page)
      .locator("svg")
      .first()
      .evaluate((svg) => {
        const frame = svg.getBoundingClientRect();
        return [...svg.querySelectorAll(".mindmap-node")].map((node) => {
          const box = node.getBoundingClientRect();
          return Math.max(
            frame.left - box.left,
            box.right - frame.right,
            frame.top - box.top,
            box.bottom - frame.bottom,
          );
        });
      });
    expect(overflows).toHaveLength(PAGE_NAMES.length);
    expect(Math.max(...overflows)).toBeLessThanOrEqual(0);
  });
}

test("[2101] 提案を表示したスタジオは WCAG 2.2 AA を満たす @a11y", async ({
  page,
}) => {
  await seedWork(page, WORK);
  await page.goto(STUDIO);
  await expect(diagram(page)).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
