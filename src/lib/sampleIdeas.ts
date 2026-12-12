import type { SampleId } from "@/types/sample";

/** 見本の文。各サンプルの Sample.idea と同じ文にする */
export const SAMPLE_IDEAS = {
  reading: "読んだ本の感想を記録して、友だちにおすすめの本をすすめられるアプリ",
  circle: "サークルの活動日を知らせて、メンバーが出欠を返せるアプリ",
  recipe: "作った料理のレシピを共有して、気に入ったレシピを保存できるアプリ",
} as const satisfies Record<Exclude<SampleId, "common">, string>;

/** 前後の空白を除いた文が見本と一致すれば見本の ID を、そうでなければ common を返す */
export function pickSample(idea: string): SampleId {
  const text = idea.trim();
  const entry = Object.entries(SAMPLE_IDEAS).find(
    ([, sample]) => sample === text,
  );
  return entry ? (entry[0] as SampleId) : "common";
}
