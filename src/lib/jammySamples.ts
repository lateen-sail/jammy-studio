import { prefersReducedMotion } from "@/lib/prefersReducedMotion";
import {
  type Sample,
  type SampleId,
  sampleSchema,
  type WhyQuestion,
} from "@/types/sample";
import type { JammyKey, Proposal, ProposalItems, Takeaway } from "@/types/work";

/** 見本の文。各サンプルの Sample.idea と同じ文にする */
export const SAMPLE_IDEAS = {
  reading: "読んだ本の感想を記録して、友だちにおすすめの本をすすめられるアプリ",
  circle: "サークルの活動日を知らせて、メンバーが出欠を返せるアプリ",
  recipe: "作った料理のレシピを共有して、気に入ったレシピを保存できるアプリ",
} as const satisfies Record<Exclude<SampleId, "common">, string>;

/** ジャミーが考える様子を見せる時間 */
const THINKING_MS = 1000;

const ERROR_DETAILS = {
  load: "サンプルを読み込めませんでした",
  invalid: "サンプルの中身を読み取れませんでした",
} as const;

export class SampleError extends Error {
  readonly kind: keyof typeof ERROR_DETAILS;
  /** 画面に出してよい文 */
  readonly detail: string;

  constructor(kind: keyof typeof ERROR_DETAILS, options?: ErrorOptions) {
    const detail = ERROR_DETAILS[kind];
    super(detail, options);
    this.name = "SampleError";
    this.kind = kind;
    this.detail = detail;
  }
}

/** 読み込みで起きたエラーを、画面に出せる SampleError にそろえる */
export function toSampleError(caught: unknown) {
  return caught instanceof SampleError
    ? caught
    : new SampleError("load", { cause: caught });
}

export type SampleLoaders = Record<SampleId, () => Promise<unknown>>;

/** 前後の空白を除いた文が見本と一致すれば見本の ID を、そうでなければ common を返す */
export function pickSample(idea: string): SampleId {
  const text = idea.trim();
  const entry = Object.entries(SAMPLE_IDEAS).find(
    ([, sample]) => sample === text,
  );
  return entry ? (entry[0] as SampleId) : "common";
}

/** サンプルの項目を、利用者が直した項目に置き換え、足した項目を後ろに残す */
function mergeItems<T extends { id: string }>(
  items: readonly T[],
  keep: readonly T[] = [],
): T[] {
  const edited = new Map(keep.map((item) => [item.id, item]));
  const sampleIds = new Set(items.map(({ id }) => id));
  return [
    ...items.map((item) => edited.get(item.id) ?? item),
    ...keep.filter(({ id }) => !sampleIds.has(id)),
  ];
}

function think(signal?: AbortSignal): Promise<void> {
  signal?.throwIfAborted();
  if (prefersReducedMotion()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      const reason: unknown = signal?.reason;
      reject(
        reason instanceof Error
          ? reason
          : new DOMException("取り消しました", "AbortError"),
      );
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, THINKING_MS);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export function createSampleClient(loaders: SampleLoaders) {
  async function loadSample(sampleId: SampleId): Promise<Sample> {
    let data: unknown;
    try {
      data = await loaders[sampleId]();
    } catch (cause) {
      throw new SampleError("load", { cause });
    }
    const result = sampleSchema.safeParse(data);
    if (!result.success)
      throw new SampleError("invalid", { cause: result.error });
    return result.data;
  }

  async function loadAfterThinking(sampleId: SampleId, signal?: AbortSignal) {
    const [sample] = await Promise.all([loadSample(sampleId), think(signal)]);
    signal?.throwIfAborted();
    return sample;
  }

  async function requestProposal<K extends JammyKey>(
    input: { sampleId: SampleId; jammy: K; keep?: ProposalItems[K] },
    signal?: AbortSignal,
  ): Promise<Proposal<K>> {
    const sample = await loadAfterThinking(input.sampleId, signal);
    const { message, items } = sample.proposals[input.jammy];
    // サンプルの項目は理由が必須なだけで、ProposalItems[K] と同じ形
    const merged = mergeItems<ProposalItems[K][number]>(items, input.keep);
    return {
      jammy: input.jammy,
      message,
      items: merged,
      status: "proposed",
    } as Proposal<K>;
  }

  async function requestQuestions(input: {
    sampleId: SampleId;
    jammy: JammyKey;
  }): Promise<WhyQuestion[]> {
    const sample = await loadSample(input.sampleId);
    return sample.questions.filter(({ jammy }) => jammy === input.jammy);
  }

  async function requestTakeaways(
    sampleId: SampleId,
    signal?: AbortSignal,
  ): Promise<Takeaway[]> {
    const sample = await loadAfterThinking(sampleId, signal);
    return sample.takeaways;
  }

  return { requestProposal, requestQuestions, requestTakeaways };
}

// サンプルは分けて読み込み、初回の JavaScript に入れない
const sampleFiles = import.meta.glob<unknown>("/fixtures/samples/*.json", {
  import: "default",
});

function fileLoader(sampleId: SampleId) {
  return () => {
    const load = sampleFiles[`/fixtures/samples/${sampleId}.json`];
    return load
      ? load()
      : Promise.reject(new Error(`サンプルのファイルがない：${sampleId}`));
  };
}

export const { requestProposal, requestQuestions, requestTakeaways } =
  createSampleClient({
    reading: fileLoader("reading"),
    circle: fileLoader("circle"),
    recipe: fileLoader("recipe"),
    common: fileLoader("common"),
  });
