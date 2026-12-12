/// <reference lib="dom" />
import { expect, test } from "./support/test";

const FAMILIES = ["Noto Sans JP", "Mochiy Pop One", "Anton"];

test("[805] 3つの書体をアプリのオリジンから読み込み、外部のフォントのサーバーへ送らない", async ({
  page,
  baseURL,
}) => {
  const appOrigin = new URL(baseURL ?? "").origin;
  const fontRequests: string[] = [];
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (request.resourceType() === "font") fontRequests.push(request.url());
    if (url.origin !== appOrigin) externalRequests.push(request.url());
  });

  await page.goto("/");
  // 書体の定義は、最初の画面を描いてから読み込む
  await expect
    .poll(() =>
      page.evaluate(
        (families) =>
          families.every((family) =>
            [...document.fonts].some(
              (face) => face.family === `"${family}"` || face.family === family,
            ),
          ),
        FAMILIES,
      ),
    )
    .toBe(true);
  const loaded = await page.evaluate(
    (families) =>
      Promise.all(
        families.map(async (family) => {
          const faces = await document.fonts.load(`16px "${family}"`, "あA");
          return faces.some((face) => face.status === "loaded");
        }),
      ),
    FAMILIES,
  );

  expect(loaded).toEqual(FAMILIES.map(() => true));
  expect(fontRequests.length).toBeGreaterThan(0);
  expect(fontRequests.every((url) => new URL(url).origin === appOrigin)).toBe(
    true,
  );
  expect(externalRequests).toEqual([]);
});
