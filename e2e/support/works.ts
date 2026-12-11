import { readFileSync } from "node:fs";

import type { Page } from "@playwright/test";

type Confirmed = "mappy" | "jenity" | "rb";

// src/types/work.ts の Work の形。e2e は @/ の別名を解決しないため型を写さない
export const WORK = {
  id: "0b6e2f4a-6b1c-4c2e-9d0a-2f7f3c1a5e01",
  idea: "読んだ本の感想を記録して、友だちにすすめたい",
  title: "読んだ本の感想を記録して、友だちにすすめ",
  sampleId: "reading",
  current: "mappy",
  proposals: {},
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

type SeedWork = typeof WORK;

/** 渡したステップの提案が確定した作品 */
export function workWith(...confirmed: Confirmed[]): SeedWork {
  return {
    ...WORK,
    proposals: Object.fromEntries(
      confirmed.map((jammy) => [
        jammy,
        { jammy, items: [], message: `${jammy}の提案`, status: "confirmed" },
      ]),
    ),
  };
}

type Sample = {
  proposals: Record<Confirmed, { message: string; items: unknown[] }>;
};

/** 見本の提案が3つとも入り、渡したステップが確定した作品 */
export function sampleWork(...confirmed: Confirmed[]): SeedWork {
  const { proposals } = JSON.parse(
    readFileSync("fixtures/samples/reading.json", "utf8"),
  ) as Sample;
  return {
    ...WORK,
    proposals: Object.fromEntries(
      (["mappy", "jenity", "rb"] as const).map((jammy) => [
        jammy,
        {
          jammy,
          ...proposals[jammy],
          status: confirmed.includes(jammy) ? "confirmed" : "proposed",
        },
      ]),
    ),
  };
}

/** workStorage と同じ形で、idb-keyval の既定の置き場所へ作品を入れる */
export async function seedWork(page: Page, work: SeedWork) {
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
