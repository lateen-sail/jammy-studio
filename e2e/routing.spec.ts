import { expect, test } from "./support/test";
import { sampleWork, seedWork, WORK, workWith } from "./support/works";

const PAGES = [
  {
    path: "/",
    heading: /^アイデアを入れて、\s*ジャミー\s*たちと\s*一緒に設計しよう$/,
    title: "ホーム | Jammy Studio",
  },
  { path: "/works", heading: "作品", title: "作品 | Jammy Studio" },
  {
    path: "/jammies",
    heading: /^ジャミー\s*たち$/,
    title: "ジャミー | Jammy Studio",
  },
  {
    path: "/privacy",
    heading: /^情報\s*の扱い$/,
    title: "情報の扱い | Jammy Studio",
  },
  {
    path: `/studio/${WORK.id}`,
    heading: WORK.title,
    title: "スタジオ | Jammy Studio",
  },
  {
    path: `/toast/${WORK.id}`,
    heading: /の\s*設計書$/,
    title: "設計書 | Jammy Studio",
  },
];

for (const { path, heading, title } of PAGES) {
  test(`[1301] ${path} を直接開くと、その画面が表示される`, async ({
    page,
  }) => {
    await seedWork(page, sampleWork("mappy", "jenity", "rb"));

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
    await seedWork(page, sampleWork("mappy", "jenity", "rb"));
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
  await seedWork(page, workWith("mappy"));

  await page.goto(`/studio/${WORK.id}`);
  await expect(page.getByRole("heading", { name: "マッピー" })).toBeVisible();

  await page.goto(`/studio/${WORK.id}?step=jenity`);
  await expect(page.getByRole("heading", { name: "ジェニティ" })).toBeVisible();

  await page.goto(`/studio/${WORK.id}?step=unknown`);
  await expect(page.getByRole("heading", { name: "ジェニティ" })).toBeVisible();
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
      name: /^アイデアを入れて、\s*ジャミー\s*たちと\s*一緒に設計しよう$/,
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
