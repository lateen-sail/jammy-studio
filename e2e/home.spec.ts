import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";

const READING_IDEA =
  "読んだ本の感想を記録して、友だちにおすすめの本をすすめられるアプリ";
const OTHER_IDEA = "ペットの散歩を記録するアプリ";

const SAMPLE_CHUNK = /\/assets\/(reading|circle|recipe|common)-[\w-]+\.js$/;

function ideaField(page: Page) {
  return page.getByLabel("どんなアプリを作りたい？");
}

async function submit(page: Page) {
  await page.getByRole("button", { name: "ジャミーに渡す" }).click();
}

/** 保存した作品を、idb-keyval の既定の置き場所から読む */
function savedWorks(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{ idea: string; sampleId: string }[]>((resolve, reject) => {
        const open = indexedDB.open("keyval-store");
        open.onerror = () => {
          reject(new Error("IndexedDB を開けない"));
        };
        open.onsuccess = () => {
          const request = open.result
            .transaction("keyval")
            .objectStore("keyval")
            .getAll();
          request.onsuccess = () => {
            const stored = request.result as {
              work: { idea: string; sampleId: string };
            }[];
            open.result.close();
            resolve(
              stored.map(({ work: { idea, sampleId } }) => ({
                idea,
                sampleId,
              })),
            );
          };
        };
      }),
  );
}

test("[402] ホームを開くとアプリの名前が出る", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("link", { name: "Jammy Studio" })).toBeVisible();
  await expect(
    page.getByRole("heading", {
      level: 1,
      // 折り返しの区切りと強調の帯で、読み上げる名前に空白が入る
      name: /^アイデアを入れたら、\s*ジャミー\s*と設計しよう$/,
    }),
  ).toBeVisible();
});

test("[1103] サンプルは初回に読み込まない", async ({ page }) => {
  const sampleRequests: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (SAMPLE_CHUNK.test(pathname)) sampleRequests.push(pathname);
  });

  await page.goto("/");
  await page.waitForLoadState("networkidle");

  expect(sampleRequests).toEqual([]);
});

test("[1901] アイデアを渡すと、作品ができてスタジオのマッピーのステップが開く", async ({
  page,
}) => {
  await page.goto("/");

  await ideaField(page).fill(OTHER_IDEA);
  await submit(page);

  await expect(page).toHaveURL(/\/studio\/[\w-]+\?step=mappy$/);
  await expect(page.getByRole("heading", { name: "マッピー" })).toBeVisible();
  expect(await savedWorks(page)).toHaveLength(1);
});

test("[1901] 保存できないブラウザでは、理由が表示され、入力が残る", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", { value: undefined });
  });
  await page.goto("/");

  await ideaField(page).fill(OTHER_IDEA);
  await submit(page);

  await expect(page.getByRole("alert")).toContainText("保存できませんでした");
  await expect(ideaField(page)).toHaveValue(OTHER_IDEA);
  await expect(
    page.getByRole("button", { name: "ジャミーに渡す" }),
  ).toBeEnabled();
});

for (const { label, idea } of [
  { label: "空", idea: "" },
  { label: "401文字", idea: "あ".repeat(401) },
]) {
  test(`[1902] ${label}のアイデアは送れず、理由が表示される`, async ({
    page,
  }) => {
    await page.goto("/");

    await ideaField(page).fill(idea);
    await submit(page);

    await expect(page.getByRole("alert")).toBeVisible();
    await expect(ideaField(page)).toBeFocused();
    await expect(page).toHaveURL("/");
  });
}

test("[1903][1904] 見本を選ぶと入力欄に文が入り、送ると見本のサンプルが結び付く", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "読書記録" }).click();
  await expect(ideaField(page)).toHaveValue(READING_IDEA);
  await submit(page);

  await expect(page).toHaveURL(/\/studio\//);
  expect(await savedWorks(page)).toEqual([
    { idea: READING_IDEA, sampleId: "reading" },
  ]);
});

test("[1904] ほかの文を送ると、共通のサンプルが結び付く", async ({ page }) => {
  await page.goto("/");

  await ideaField(page).fill(OTHER_IDEA);
  await submit(page);

  await expect(page).toHaveURL(/\/studio\//);
  expect(await savedWorks(page)).toEqual([
    { idea: OTHER_IDEA, sampleId: "common" },
  ]);
});

test("[1905] 入力欄の近くに、個人情報の注意とダミーのサンプルの案内がある", async ({
  page,
}) => {
  await page.goto("/");
  const form = page.getByRole("form", { name: "アイデアの入力" });

  await expect(form).toContainText("個人情報は書かないでください");
  await expect(form).toContainText(
    "提案はダミーのサンプルです。見本のほかのアイデアには、共通のサンプルを返します。入力した内容は外部に送りません。",
  );
});

test("[1906] ジャミーの吹き出しは、ホバーかフォーカスで出る。スマホでは常に出る", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const card = page.getByRole("article", { name: "マッピー" });
  const bubble = card.getByText("まずは画面を並べてみよう");

  if (isMobile) {
    await expect(bubble).toHaveCSS("opacity", "1");
    return;
  }
  await expect(bubble).toHaveCSS("opacity", "0");
  await card.hover();
  await expect(bubble).toHaveCSS("opacity", "1");

  await page.mouse.move(0, 0);
  await expect(bubble).toHaveCSS("opacity", "0");
  await page.getByRole("link", { name: "ジャミーのことを知る" }).focus();
  await page.keyboard.press("Tab");
  await expect(card).toBeFocused();
  await expect(bubble).toHaveCSS("opacity", "1");
});

for (const width of [320, 768, 1024]) {
  test(`[1906] 幅${width}px の画面でも、横にはみ出さない`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(ideaField(page)).toBeVisible();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}
