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

const INFO_NOTICES = [
  "ダミーのサンプルです",
  "書いたアイデアは反映されません",
  "作品はこのブラウザにだけ保存し、外部には送りません",
];

const PAGES = [
  { label: "ホーム", path: "/" },
  {
    label: "情報の扱い",
    path: "/privacy",
  },
  {
    label: "スタジオ",
    path: null,
  },
  {
    label: "作品の一覧",
    path: "/works",
  },
];

for (const { label, path } of PAGES) {
  test(`[3303][7202] ${label}の右下の案内から、サンプルと保存の扱いが読める`, async ({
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

    const info = page.getByRole("complementary", { name: "提案について" });
    await info.getByRole("button", { name: "提案について" }).click();
    for (const text of INFO_NOTICES) {
      await expect(info.getByText(text)).toBeVisible();
    }
  });
}

test("[3303][7202] 情報の扱いに、個人情報、提案、保存の案内が出る", async ({
  page,
}) => {
  await page.goto("/privacy");

  for (const text of [
    "アイデアには、名前、住所、連絡先などの個人情報を書かないでください。",
    "ジャミーの提案は、あらかじめ用意したダミーのサンプルです。",
    "作品はこのブラウザにだけ保存し、外部には送りません。",
  ]) {
    await expect(page.getByRole("main").getByText(text)).toBeVisible();
  }
});
