import type { BrowserContext, Page, Request } from "@playwright/test";

import { expect, test } from "./support/test";

const IDEA =
  "読んだ本の感想を記録して、友だちにおすすめの本をすすめられるアプリ";
const SAMPLE_CHUNK = /\/assets\/(reading|circle|recipe|common)-[\w-]+\.js$/;

/** ブラウザから出たリクエストをすべて残す。止めた外部への通信も残る */
function recordRequests(context: BrowserContext) {
  const requests: Request[] = [];
  context.on("request", (request) => requests.push(request));
  return requests;
}

function otherOrigins(requests: Request[], appOrigin: string) {
  return requests
    .map((request) => request.url())
    .filter((url) => !url.startsWith("data:") && !url.startsWith("blob:"))
    .filter((url) => new URL(url).origin !== appOrigin);
}

async function confirmStep(page: Page, name: string) {
  await page.getByRole("button", { name }).click();
}

test("[3301] ホームから設計書の書き出しまで、自分のオリジンとだけ通信する", async ({
  page,
  context,
  baseURL,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const requests = recordRequests(context);

  await page.goto("/");
  await page.getByLabel("どんなアプリを作りたい？").fill(IDEA);
  await page.getByRole("button", { name: "ジャミーに渡す" }).click();
  await confirmStep(page, "確定してジェニティに渡す");
  await confirmStep(page, "確定してアールビーに渡す");
  await confirmStep(page, "確定して設計書へ");
  await expect(page).toHaveURL(/\/toast\//);

  for (const name of ["Markdown の設計書", "JSON"]) {
    const downloaded = page.waitForEvent("download");
    await page.getByRole("button", { name, exact: true }).click();
    await downloaded;
  }
  await page.getByRole("button", { name: "Mermaid をコピー" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "コピーしました" }),
  ).toBeVisible();
  await page.goto("/works");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const appOrigin = new URL(baseURL ?? "").origin;
  expect(requests.length).toBeGreaterThan(0);
  expect(otherOrigins(requests, appOrigin)).toEqual([]);
});

test("[3302] フォントとサンプルは、自分のオリジンから配信される", async ({
  page,
  context,
  baseURL,
}) => {
  const requests = recordRequests(context);

  await page.goto("/");
  await page.getByRole("button", { name: "読書記録" }).click();
  await page.getByRole("button", { name: "ジャミーに渡す" }).click();
  await expect(page).toHaveURL(/\/studio\//);
  await expect
    .poll(
      () =>
        requests.filter((request) => request.resourceType() === "font").length,
    )
    .toBeGreaterThan(0);
  await expect
    .poll(
      () =>
        requests.filter((request) =>
          SAMPLE_CHUNK.test(new URL(request.url()).pathname),
        ).length,
    )
    .toBeGreaterThan(0);

  const appOrigin = new URL(baseURL ?? "").origin;
  const served = requests.filter(
    (request) =>
      request.resourceType() === "font" ||
      SAMPLE_CHUNK.test(new URL(request.url()).pathname),
  );
  for (const request of served) {
    expect(new URL(request.url()).origin).toBe(appOrigin);
  }
});

const FOOTER_NOTICES = [
  "ダミーのサンプルです",
  "書いたアイデアは提案に反映されません",
  "作品はこのブラウザにだけ保存し、外部には送りません",
];

const PAGES = [
  {
    label: "ホーム",
    path: "/",
    notice:
      "提案はダミーのサンプルです。見本のほかのアイデアには、共通のサンプルを返します。入力した内容は外部に送りません。",
  },
  {
    label: "スタジオ",
    path: null,
    notice: "これはダミーのサンプルです。書いたアイデアは反映されません",
  },
  {
    label: "作品の一覧",
    path: "/works",
    notice: "作品はこのブラウザにだけ保存されます",
  },
];

for (const { label, path, notice } of PAGES) {
  test(`[3303] ${label}に、情報の扱いの案内と、フッターの案内が出る`, async ({
    page,
  }) => {
    if (path) {
      await page.goto(path);
    } else {
      await page.goto("/");
      await page.getByRole("button", { name: "読書記録" }).click();
      await page.getByRole("button", { name: "ジャミーに渡す" }).click();
      await expect(page).toHaveURL(/\/studio\//);
    }

    await expect(page.getByRole("main").getByText(notice)).toBeVisible();
    const footer = page.getByRole("contentinfo");
    for (const text of FOOTER_NOTICES) {
      await expect(footer).toContainText(text);
    }
  });
}
