import { del, entries, get, set } from "idb-keyval";

import type { SampleId } from "@/types/sample";
import type { Work } from "@/types/work";

/** 保存の形を変えたら上げる。読めない版の作品は一覧から外し、消さずに残す */
const VERSION = 1;
const KEY_PREFIX = "work:";

type StoredWork = { version: typeof VERSION; work: Work };

export type WorkStorage = {
  create: (idea: string, sampleId: SampleId) => Promise<Work>;
  get: (id: string) => Promise<Work | undefined>;
  list: () => Promise<Work[]>;
  save: (work: Work) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

function keyOf(id: string) {
  return `${KEY_PREFIX}${id}`;
}

function readWork(value: unknown): Work | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const stored = value as Partial<StoredWork>;
  return stored.version === VERSION ? stored.work : undefined;
}

export const workStorage: WorkStorage = {
  async create(idea, sampleId) {
    const now = new Date().toISOString();
    const work: Work = {
      id: crypto.randomUUID(),
      idea,
      title: Array.from(idea).slice(0, 20).join(""),
      sampleId,
      current: "mappy",
      proposals: {},
      createdAt: now,
      updatedAt: now,
    };
    await workStorage.save(work);
    return work;
  },

  async get(id) {
    return readWork(await get(keyOf(id)));
  },

  async list() {
    const works = (await entries())
      .filter(([key]) => typeof key === "string" && key.startsWith(KEY_PREFIX))
      .map(([, value]) => readWork(value))
      .filter((work) => work !== undefined);
    return works.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async save(work) {
    const stored: StoredWork = { version: VERSION, work };
    await set(keyOf(work.id), stored);
  },

  async remove(id) {
    await del(keyOf(id));
  },
};
