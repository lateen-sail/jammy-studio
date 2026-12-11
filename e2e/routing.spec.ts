import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";

// src/types/work.ts の Work の形。e2e は @/ の別名を解決しないため型を写さない
const WORK = {
  id: "0b6e2f4a-6b1c-4c2e-9d0a-2f7f3c1a5e01",
  idea: "読んだ本の感想を記録して、友だちにすすめたい",
  title: "読んだ本の感想を記録して、友だちにすすめ",
  sampleId: "reading",
  current: "mappy",
  proposals: {},
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

/** workStorage と同じ形で、idb-keyval の既定の置き場所へ作品を入れる */
async function seedWork(page: Page, work: typeof WORK) {
  await page.goto("/");
  await page.evaluate(
    (stored) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("keyval-store");
        open.onupgradeneeded = () => open.result.createObjectStore("keyval");
        open.onerror = () => {
          reject(new Error("IndexedDB を開けない"));
        };
        open.onsuccess = () => {
          const transaction = open.result.transaction("keyval", "readwrite");
          transaction
            .objectStore("keyval")
            .put({ version: 1, work: stored }, `work:${stored.id}`);
          transaction.oncomplete = () => {
            open.result.close();
            resolve();
          };
        };
      }),
    work,
  );
}

const PAGES = [
  {
    path: "/",
    heading: /^アイデアを入れたら、\s*ジャミー\s*と設計しよう$/,
    title: "ホーム | Jammy Studio",
  },
  { path: "/works", heading: "作品", title: "作品 | Jammy Studio" },
  { path: "/jammies", heading: "ジャミー", title: "ジャミー | Jammy Studio" },
  {
    path: `/studio/${WORK.id}`,
    heading: WORK.title,
    title: "スタジオ | Jammy Studio",
  },
  {
    path: `/toast/${WORK.id}`,
    heading: `${WORK.title}の設計書`,
    title: "設計書 | Jammy Studio",
  },
];

for (const { path, heading, title } of PAGES) {
  test(`[1301] ${path} を直接開くと、その画面が表示される`, async ({
    page,
  }) => {
    await seedWork(page, WORK);

    const response = await page.goto(path);

    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: heading }),
    ).toBeVisible();
    await expect(page).toHaveTitle(title);
  });

  test(`[1302] ${path} を再読み込みしても、その画面が表示される`, async ({
    page,
  }) => {
    await seedWork(page, WORK);
    await page.goto(path);

    await page.reload();

    await expect(
      page.getByRole("heading", { level: 1, name: heading }),
    ).toBeVisible();
  });
}

test("[1301] スタジオは step のクエリのステップを開き、ないときは作品の今のステップを開く", async ({
  page,
}) => {
  await seedWork(page, WORK);

  await page.goto(`/studio/${WORK.id}`);
  await expect(page.getByText("マッピーのステップ")).toBeVisible();

  await page.goto(`/studio/${WORK.id}?step=jenity`);
  await expect(page.getByText("ジェニティのステップ")).toBeVisible();

  await page.goto(`/studio/${WORK.id}?step=unknown`);
  await expect(page.getByText("マッピーのステップ")).toBeVisible();
});

test("[1303] 知らないURLでは、見つからないことを伝え、ホームへ戻れる", async ({
  page,
}) => {
  await page.goto("/no-such-page");

  await expect(
    page.getByRole("heading", { level: 1, name: "ページが見つかりません" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "ホームへ戻る" }).click();
  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /^アイデアを入れたら、\s*ジャミー\s*と設計しよう$/,
    }),
  ).toBeVisible();
});

for (const screen of ["studio", "toast"]) {
  test(`[1304] 保存されていない作品の /${screen} では、作品の一覧へ移れる`, async ({
    page,
  }) => {
    await page.goto(`/${screen}/missing`);

    await expect(
      page.getByRole("heading", { level: 1, name: "作品が見つかりません" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "作品の一覧へ" }).click();
    await expect(page).toHaveURL("/works");
    await expect(
      page.getByRole("heading", { level: 1, name: "作品" }),
    ).toBeVisible();
  });
}
