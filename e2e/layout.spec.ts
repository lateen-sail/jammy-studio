import type { Locator } from "@playwright/test";

import { expect, test } from "./support/test";

const PATHS = ["/", "/works", "/jammies", "/studio/missing", "/no-such-page"];
const FOOTER_TEXT =
  "ジャミーの提案は、あらかじめ用意したダミーのサンプルです。書いたアイデアは提案に反映されません。作品はこのブラウザにだけ保存し、外部には送りません。";
/** variables.css の --jam（--ref-color-pink-400） */
const JAM = "rgb(255, 122, 182)";

function underline(link: Locator) {
  return link.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      image: style.backgroundImage,
      position: style.backgroundPosition,
      size: style.backgroundSize,
      duration: style.transitionDuration,
    };
  });
}

async function box(locator: Locator) {
  const found = await locator.boundingBox();
  if (!found) throw new Error("要素が表示されていない");
  return { top: found.y, bottom: found.y + found.height };
}

for (const path of PATHS) {
  test(`[1401] ${path} の上にヘッダー、下にフッターが表示される`, async ({
    page,
  }) => {
    await page.goto(path);

    const header = page.getByRole("banner");
    const footer = page.getByRole("contentinfo");
    await expect(header).toBeVisible();
    await expect(footer).toBeVisible();
    const [headerBox, mainBox, footerBox] = await Promise.all(
      [header, page.getByRole("main"), footer].map(box),
    );
    expect(headerBox.top).toBe(0);
    expect(mainBox.top).toBeGreaterThanOrEqual(headerBox.bottom);
    expect(footerBox.top).toBeGreaterThanOrEqual(mainBox.bottom);
  });
}

test("[1402] フッターに、サンプルであることと保存の扱いが表示される", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("contentinfo")).toHaveText(FOOTER_TEXT);
});

test("[1403] リンクにホバーかフォーカスすると、ジャムの色の下線が左から塗られる", async ({
  page,
}) => {
  await page.goto("/");
  const jammies = page
    .getByRole("navigation")
    .getByRole("link", { name: "ジャミー" });
  const works = page
    .getByRole("navigation")
    .getByRole("link", { name: "作品" });

  const before = await underline(jammies);
  expect(before.image).toContain(JAM);
  expect(before.position).toMatch(/^0(%|px) 100%$/);
  expect(before.size).toMatch(/^0(%|px) /);

  await jammies.hover();
  await expect
    .poll(async () => (await underline(jammies)).size)
    .toMatch(/^100% /);

  await page.mouse.move(0, 400);
  await works.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect
    .poll(async () => (await underline(works)).size)
    .toMatch(/^100% /);
});

test("[1404] 動きを減らす設定では、下線がすぐに出る", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const jammies = page
    .getByRole("navigation")
    .getByRole("link", { name: "ジャミー" });

  expect(
    Number.parseFloat((await underline(jammies)).duration),
  ).toBeLessThanOrEqual(0.001);
  await jammies.hover();
  // 0.4秒の動きなら、2フレームでは塗り終わらない
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }),
  );
  expect((await underline(jammies)).size).toMatch(/^100% /);
});
