import {
  NAME_MAX_LENGTH,
  validateText,
} from "@/features/studio/utils/validateText";

const SNAKE_CASE = /^[a-z][a-z0-9_]*$/;

/** テーブル名にできない理由を返す。できるときは undefined を返す */
export function validateTableName(name: string, usedNames: string[]) {
  const reason = validateText("テーブル名", name, NAME_MAX_LENGTH);
  if (reason) return reason;
  if (!SNAKE_CASE.test(name))
    return "テーブル名は小文字で始め、半角の小文字、数字、_で入力してください";
  if (usedNames.includes(name))
    return "同じテーブル名があります。別の名前を入力してください";
  return undefined;
}
