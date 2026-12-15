import { expect, test } from "./support/test";

const JAMMIES = [
  {
    name: "マッピー",
    jam: "マーマレード",
    role: "Sitemap Maker",
    trait: "みんなの位置関係を整理するのが得意",
    motto:
      "まずは、使う人が何をしたいか。そこから順番に、迷子ゼロの道をボクが引くよ！",
  },
  {
    name: "ジェニティ",
    jam: "いちご",
    role: "Entity Maker",
    trait: "失敗しても3秒で立ち直る",
    motto:
      "君は、同じことを2回書いちゃった？いいのいいの、よくある！データを1か所にまとめれば、直すのも1回だよ！",
  },
  {
    name: "アールビー",
    jam: "ブルーベリー",
    role: "Request & Response Maker",
    trait: "ロジカル思考で無駄が嫌い",
    motto:
      "何がほしいか、先に聞く。……あとは、必要なものだけを、決まった形で返す。",
  },
];

test("[3001][7209] 3人の名前、ジャム、性格、担当、考え方が表示される", async ({
  page,
}) => {
  await page.goto("/jammies");

  await expect(
    page.getByRole("heading", { level: 1, name: /^ジャミー\s*たち$/ }),
  ).toBeVisible();
  const profiles = page.getByRole("article");
  await expect(profiles).toHaveCount(3);
  for (const [index, { name, jam, role, trait, motto }] of JAMMIES.entries()) {
    const profile = profiles.nth(index);
    await expect(profile.getByRole("heading", { level: 2 })).toHaveText(name);
    await expect(profile.getByRole("img", { name })).toBeVisible();
    await expect(profile).toContainText(jam);
    await expect(profile).toContainText(new RegExp(role, "i"));
    await expect(profile.getByRole("listitem")).toHaveCount(3);
    await expect(profile.getByRole("listitem")).toContainText([trait]);
    await expect(profile).toContainText(`大事にしていること：${motto}`);
  }
});

test("[3002] 最後の「アイデアを書く」で、ホームへ移れる", async ({ page }) => {
  await page.goto("/jammies");

  await page.getByRole("link", { name: "アイデアを書く" }).click();

  await expect(page).toHaveURL("/");
});

for (const width of [320, 768, 1024]) {
  test(`[3001] 幅 ${width}px でも、横にはみ出さない`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/jammies");
    await expect(page.getByRole("article")).toHaveCount(3);

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });
}
