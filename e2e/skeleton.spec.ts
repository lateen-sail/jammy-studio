import { expect, test } from "./support/test";

const READING_IDEA =
  "読んだ本の感想を記録して、友だちにおすすめの本をすすめられるアプリ";

const SAMPLE_CHUNK = /\/assets\/(reading|circle|recipe|common)-[\w-]+\.js$/;

test("[1102] 見本の文を送ると、見本のサンプルの画面が1件表示される", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByLabel("どんなアプリを作りたい？").fill(READING_IDEA);
  await page.getByRole("button", { name: "ジャミーに渡す" }).click();

  const proposal = page.getByRole("region", { name: "マッピーの提案" });
  await expect(proposal.getByRole("listitem")).toHaveCount(1);
  await expect(proposal).toContainText(
    "最近の感想と、すすめられた本の数を見る",
  );
});

test("[1102] ほかの文を送ると、共通のサンプルの画面が1件表示される", async ({
  page,
}) => {
  await page.goto("/");

  await page
    .getByLabel("どんなアプリを作りたい？")
    .fill("ペットの散歩を記録するアプリ");
  await page.getByRole("button", { name: "ジャミーに渡す" }).click();

  const proposal = page.getByRole("region", { name: "マッピーの提案" });
  await expect(proposal.getByRole("listitem")).toHaveCount(1);
  await expect(proposal).toContainText("最近の記録を見る");
});

test("[1103] サンプルは初回に読み込まず、送ったときに結び付けた1つだけを読み込む", async ({
  page,
}) => {
  const sampleRequests: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (SAMPLE_CHUNK.test(pathname)) sampleRequests.push(pathname);
  });

  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(sampleRequests).toEqual([]);

  await page.getByLabel("どんなアプリを作りたい？").fill(READING_IDEA);
  await page.getByRole("button", { name: "ジャミーに渡す" }).click();
  await expect(
    page.getByRole("region", { name: "マッピーの提案" }).getByRole("listitem"),
  ).toHaveCount(1);

  expect(sampleRequests).toHaveLength(1);
  expect(sampleRequests[0]).toMatch(/\/reading-/);
});
