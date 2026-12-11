import type { Locator, Page } from "@playwright/test";

import { loadPartsHtml, showParts } from "./support/parts";
import { expect, test } from "./support/test";

/** variables.css の --jam（--ref-color-pink-400） */
const JAM = "rgb(255, 122, 182)";
const BLACK = "rgb(0, 0, 0)";
const WHITE = "rgb(255, 255, 255)";
const TRANSPARENT = "rgba(0, 0, 0, 0)";

/** variables.css の --block-yellow（--ref-color-yellow-400） */
const YELLOW = "rgb(255, 209, 46)";

/** variables.css の --block-*-deep */
const SPREADS = [
  { color: "yellow", band: "rgb(235, 170, 0)" },
  { color: "orange", band: "rgb(229, 100, 26)" },
  { color: "pink", band: "rgb(238, 79, 152)" },
  { color: "blue", band: "rgb(29, 72, 201)" },
  { color: "green", band: "rgb(0, 148, 93)" },
] as const;

const PRESSABLES = [
  { role: "button", name: "主なボタン" },
  { role: "button", name: "線のボタン" },
  { role: "link", name: "リンクのボタン" },
  { role: "button", name: "名前を変える" },
  { role: "button", name: "「おすすめ」は、なぜテーブルにしたの？" },
] as const;

let html: string;

test.beforeAll(async () => {
  html = await loadPartsHtml();
});

test.beforeEach(async ({ page }) => {
  await showParts(page, html);
});

function part(page: Page, { role, name }: (typeof PRESSABLES)[number]) {
  return page.getByRole("main").getByRole(role, { name });
}

function fill(locator: Locator) {
  return locator.evaluate((element) => {
    const jam = getComputedStyle(element, "::before");
    return {
      color: jam.backgroundColor,
      origin: jam.transformOrigin.split(" ")[0],
      scale: jam.scale,
      duration: Number.parseFloat(jam.transitionDuration),
    };
  });
}

/** 直前の要素から Tab キーで移る */
async function focusByKeyboard(page: Page, locator: Locator) {
  await locator.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(locator).toBeFocused();
}

for (const pressable of PRESSABLES) {
  test(`[1501] ${pressable.name} にホバーすると、ジャムの色が左から塗り広がる`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "スマホにはホバーがない");
    const target = part(page, pressable);
    expect(await fill(target)).toMatchObject({
      color: JAM,
      origin: "0px",
      scale: "0 1",
    });

    await target.hover();

    await expect.poll(async () => (await fill(target)).scale).toBe("1");
    await expect(target).toHaveCSS("color", BLACK);
  });

  test(`[1501] ${pressable.name} にフォーカスすると、ジャムの色が塗り広がる`, async ({
    page,
  }) => {
    const target = part(page, pressable);

    await focusByKeyboard(page, target);

    await expect.poll(async () => (await fill(target)).scale).toBe("1");
    await expect(target).toHaveCSS("color", BLACK);
  });

  test(`[1503] ${pressable.name} は、キーボードで押せて、フォーカスの輪が見える`, async ({
    page,
  }) => {
    const target = part(page, pressable);
    await target.evaluate((element) => {
      element.addEventListener("click", () => {
        element.dataset.pressed = "true";
      });
    });

    await focusByKeyboard(page, target);

    await expect(target).toHaveCSS("outline-style", "solid");
    await expect(target).toHaveCSS("outline-width", "3px");
    await expect(target).toHaveCSS("outline-offset", "3px");
    await expect(target).toHaveCSS("outline-color", BLACK);
    await page.keyboard.press("Enter");
    await expect(target).toHaveAttribute("data-pressed", "true");
  });

  test(`[1504] 動きを減らす設定では、${pressable.name} の塗りがすぐに変わる`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const target = part(page, pressable);

    expect((await fill(target)).duration).toBeLessThanOrEqual(0.001);
    await focusByKeyboard(page, target);
    // 0.4秒の動きなら、2フレームでは塗り終わらない
    await page.evaluate(
      () =>
        new Promise((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        }),
    );
    expect((await fill(target)).scale).toBe("1");
  });
}

test("[1501] 塗る前の primary は黒の面に白い文字、line は枠だけになる", async ({
  page,
}) => {
  const primary = part(page, PRESSABLES[0]);
  await expect(primary).toHaveCSS("background-color", BLACK);
  await expect(primary).toHaveCSS("color", WHITE);

  // OS が暗い配色でも、見た目を変えない
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const line = part(page, PRESSABLES[1]);
    await expect(line).toHaveCSS("background-color", TRANSPARENT);
    await expect(line).toHaveCSS("border-color", BLACK);
    await expect(line).toHaveCSS("border-width", "2px");
  }
});

test("[1501] 長い質問のチップは、画面の幅で折り返す", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test("[1502] JamTag が少し傾いた白い札で表示される", async ({ page }) => {
  const tag = page.getByRole("main").getByText("マーマレード");

  await expect(tag).toHaveCSS("background-color", WHITE);
  await expect(tag).toHaveCSS("border-width", "2px");
  await expect(tag).toHaveCSS("border-color", BLACK);
  await expect(tag).toHaveCSS("rotate", "-2deg");
});

function bubble(page: Page, text: string) {
  return page.getByRole("main").getByText(text);
}

/** しっぽが、吹き出しの各辺からはみ出した長さ */
function tailOverhang(locator: Locator) {
  return locator.evaluate((element) => {
    const tail = element.querySelector("svg");
    if (!tail) throw new Error("しっぽがない");
    const box = element.getBoundingClientRect();
    const tip = tail.getBoundingClientRect();
    return {
      bottom: Math.max(0, tip.bottom - box.bottom),
      right: Math.max(0, tip.right - box.right),
      left: Math.max(0, box.left - tip.left),
      top: Math.max(0, box.top - tip.top),
    };
  });
}

for (const tail of ["bottom", "right", "left"] as const) {
  test(`[1601] tail が ${tail} の吹き出しは、しっぽがその向きにだけ出る`, async ({
    page,
  }) => {
    const overhang = await tailOverhang(bubble(page, `しっぽが${tail}の`));

    for (const [side, length] of Object.entries(overhang)) {
      if (side === tail) expect(length).toBeGreaterThan(5);
      else expect(length).toBe(0);
    }
  });
}

test("[1601] 吹き出しは白い面、learner は黄の面で、しっぽも同じ色になる", async ({
  page,
}) => {
  for (const [text, color] of [
    ["しっぽがbottomの", WHITE],
    ["利用者の質問", YELLOW],
  ] as const) {
    const target = bubble(page, text);
    await expect(target).toHaveCSS("background-color", color);
    await expect(target).toHaveCSS("border-color", BLACK);
    await expect(target).toHaveCSS("border-width", "2px");
    await expect(target.locator("svg")).toHaveCSS("fill", color);
    await expect(target.locator("svg")).toHaveCSS("stroke", BLACK);
  }
});

function spread(page: Page, color: string) {
  return page.getByRole("heading", { name: `${color}の帯` }).locator("span");
}

function band(locator: Locator) {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element, "::before");
    return {
      color: style.backgroundColor,
      origin: style.transformOrigin.split(" ")[0],
      scale: style.scale,
      isShown:
        Number.parseFloat(style.width) > 0 &&
        Number.parseFloat(style.height) > 0,
    };
  });
}

for (const { color, band: bandColor } of SPREADS) {
  test(`[1602] ${color} の帯が、開いたときに1回だけ左から塗られる`, async ({
    page,
  }) => {
    const target = spread(page, color);

    const iterations = await target.evaluate((element) => {
      const animations = element.getAnimations({ subtree: true });
      const animation = animations.at(0);
      if (!animation || animations.length > 1) {
        throw new Error("動きが1つではない");
      }
      animation.pause();
      animation.currentTime = 0;
      return animation.effect?.getComputedTiming().iterations;
    });
    expect(iterations).toBe(1);
    expect(await band(target)).toMatchObject({
      color: bandColor,
      origin: "0px",
      scale: "0 1",
    });

    await target.evaluate((element) => {
      for (const animation of element.getAnimations({ subtree: true })) {
        animation.finish();
      }
    });
    expect((await band(target)).scale).toBe("1");
  });

  test(`[1603] 動きを減らす設定では、${color} の帯が塗られた状態で表示される`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await showParts(page, html);
    const target = spread(page, color);

    const count = await target.evaluate(
      (element) => element.getAnimations({ subtree: true }).length,
    );
    expect(count).toBe(0);
    expect(await band(target)).toMatchObject({
      color: bandColor,
      scale: "none",
      isShown: true,
    });
  });
}
