import { readFile } from "node:fs/promises";

import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { sampleWork, seedWork, WORK } from "./support/works";

const WORK_WITH_PROPOSALS = sampleWork("mappy", "jenity", "rb");

async function open(page: Page) {
  await seedWork(page, WORK_WITH_PROPOSALS);
  await page.goto(`/toast/${WORK.id}`);
  // 学んだポイントが作品に入るまで待つ
  await expect(page.getByRole("article")).toHaveCount(3);
}

async function downloadBy(page: Page, name: string) {
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name, exact: true }).click();
  const download = await downloaded;
  return {
    name: download.suggestedFilename(),
    text: await readFile(await download.path(), "utf8"),
  };
}

test("[2801] 「Markdown の設計書」で、設計書のファイルがダウンロードされる", async ({
  page,
}) => {
  await open(page);

  const { name, text } = await downloadBy(page, "Markdown の設計書");

  expect(name).toMatch(
    new RegExp(`^jammy-studio-${WORK.title}-\\d{4}-\\d{2}-\\d{2}\\.md$`),
  );
  expect(text).toContain(`# ${WORK.title}の設計書\n`);
  expect(text.match(/^## .+$/gm)).toEqual([
    "## 画面",
    "## データ",
    "## API",
    "## 学んだポイント",
  ]);
});

test("[2802] 「Mermaid をコピー」で、サイトマップと ER図のコードがコピーされる", async ({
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
  expect(copied).toContain('```mermaid\nmindmap\n  p0["ホーム"]');
  expect(copied).toContain('```mermaid\nerDiagram\n  "users"["利用者"] {');
});

test("[2802] コピーできないときは、そのことを伝える", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("拒否"));
  });
  await open(page);

  await page.getByRole("button", { name: "Mermaid をコピー" }).click();

  await expect(page.getByText("コピーできませんでした")).toBeVisible();
});

test("[2803] 「JSON」で、作品全体のファイルがダウンロードされる", async ({
  page,
}) => {
  await open(page);

  const { name, text } = await downloadBy(page, "JSON");

  expect(name).toMatch(/^jammy-studio-.+-\d{4}-\d{2}-\d{2}\.json$/);
  expect(JSON.parse(text)).toMatchObject({
    id: WORK.id,
    idea: WORK.idea,
    proposals: WORK_WITH_PROPOSALS.proposals,
    takeaways: [{ jammy: "mappy" }, { jammy: "jenity" }, { jammy: "rb" }],
  });
});
