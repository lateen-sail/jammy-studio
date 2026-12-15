import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { sampleWork, seedWork, WORK, workWith } from "./support/works";

type Screen = {
  name: string;
  path: string;
  seed?: ReturnType<typeof sampleWork>;
  /** 表示し終えたことがわかる文 */
  ready: string | RegExp;
};

const SCREENS: Screen[] = [
  { name: "ホーム", path: "/", ready: "ジャミーに渡す" },
  { name: "ジャミーの紹介", path: "/jammies", ready: "アイデアを書く" },
  { name: "作品の一覧（0件）", path: "/works", ready: "アイデアを書く" },
  {
    name: "作品の一覧",
    path: "/works",
    seed: sampleWork("mappy"),
    ready: "マッピーのステップ",
  },
  ...(["mappy", "jenity", "rb"] as const).map((step) => ({
    name: `スタジオの ${step}`,
    path: `/studio/${WORK.id}?step=${step}`,
    seed: sampleWork("mappy", "jenity"),
    ready: "作り直す",
  })),
  {
    name: "設計書",
    path: `/toast/${WORK.id}`,
    seed: sampleWork("mappy", "jenity", "rb"),
    ready: "Markdown の設計書",
  },
  {
    name: "作品が見つからない",
    path: "/studio/missing",
    ready: "作品の一覧へ",
  },
  {
    name: "ページが見つからない",
    path: "/no-such-page",
    ready: "ホームへ戻る",
  },
];

async function open(page: Page, { path, seed, ready }: Screen) {
  if (seed) await seedWork(page, seed);
  await page.goto(path);
  await expect(page.getByText(ready, { exact: true }).first()).toBeVisible();
}

/** フォーカスの輪が見えるか。行いっぱいのリンクは ::after に輪を描く */
function hasFocusRing(page: Page) {
  return page.evaluate(() => {
    const element = document.activeElement;
    if (!(element instanceof HTMLElement)) return false;
    return [null, "::after"].some((pseudo) => {
      const style = getComputedStyle(element, pseudo);
      return (
        style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0
      );
    });
  });
}

/** Tab で移れる、見えている部品の数 */
function countFocusable(page: Page) {
  return page.evaluate(
    () =>
      [
        ...document.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((element) => element.checkVisibility()).length,
  );
}

for (const screen of SCREENS) {
  test(`[3202] ${screen.name} は、幅 360px でも画面の幅に収まる @compat`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await open(page, screen);

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });

  test(`[3203] ${screen.name} は、Tab ですべての部品に移れ、フォーカスが見える @compat`, async ({
    page,
    browserName,
  }) => {
    await open(page, screen);
    // Safari は、設定を変えないと Tab でリンクへ移らない。Option + Tab ですべてに移る
    const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
    const total = await countFocusable(page);
    const visited = new Set<string>();

    for (let index = 0; index < total; index += 1) {
      await page.keyboard.press(tab);
      const id = await page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body) return "";
        element.setAttribute("data-visited", "");
        return [...document.querySelectorAll("[data-visited]")]
          .indexOf(element)
          .toString();
      });
      expect(id, `${index + 1}回目の Tab でフォーカスが外れた`).not.toBe("");
      expect(
        await hasFocusRing(page),
        `${index + 1}回目の Tab の先にフォーカスの輪がない`,
      ).toBe(true);
      visited.add(id);
    }

    expect(visited.size).toBe(total);
  });
}

test("[3204] 動きを減らす設定では、ホバーしても塗り、傾き、ジャミーの動きがない @compat", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, SCREENS[0]);

  for (const target of [
    page.getByRole("button", { name: "ジャミーに渡す" }),
    page.getByRole("img", { name: "ジェニティ" }).first(),
    page.getByRole("link", { name: "ジャミーのことを知る" }),
  ]) {
    await target.hover();
    expect(
      await page.evaluate(
        () =>
          document
            .getAnimations()
            .filter(
              (animation) =>
                animation.playState === "running" &&
                Number(animation.effect?.getComputedTiming().duration) > 1,
            ).length,
      ),
    ).toBe(0);
  }
});

for (const { motion, isWaiting } of [
  { motion: "reduce", isWaiting: false },
  { motion: "no-preference", isWaiting: true },
] as const) {
  test(`[3204] 動きの設定が ${motion} なら、考え中の待ちが${isWaiting ? "ある" : "ない"} @compat`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await seedWork(page, workWith());
    // 時計を止め、待ちの setTimeout が進まないようにする
    await page.clock.install({ time: new Date("2026-12-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2026-12-01T00:00:01Z"));

    await page.goto(`/studio/${WORK.id}?step=mappy`);

    const proposal = page.getByRole("button", { name: "作り直す" });
    if (isWaiting) {
      await expect(page.getByText("画面を並べているよ")).toBeVisible();
      await expect(proposal).toBeHidden();
      await page.clock.runFor(1000);
    }
    await expect(proposal).toBeVisible();
  });
}

/** 開いている入力欄の文字の大きさ（px） */
function inputFontSizes(page: Page) {
  return page
    .locator("input:visible, textarea:visible, select:visible")
    .evaluateAll((fields) =>
      fields.map((field) => parseFloat(getComputedStyle(field).fontSize)),
    );
}

test("[3202] 入力欄の文字は 16px 以上で、iOS Safari が選んだときに拡大しない @compat", async ({
  page,
}) => {
  await open(page, SCREENS[0]);
  const sizes = await inputFontSizes(page);

  await open(page, SCREENS[4]);
  await page.getByRole("button", { name: "画面を足す" }).click();
  sizes.push(...(await inputFontSizes(page)));
  await page.getByRole("button", { name: "「ホーム」の名前を変える" }).click();
  sizes.push(...(await inputFontSizes(page)));

  expect(sizes.length).toBeGreaterThanOrEqual(4);
  expect(sizes.filter((size) => size < 16)).toEqual([]);
});
