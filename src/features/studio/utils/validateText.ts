export const NAME_MAX_LENGTH = 30;

/** 入力できない理由を返す。できるときは undefined を返す。絵文字も1文字と数える */
export function validateText(label: string, text: string, maxLength?: number) {
  if (text === "") return `${label}を入力してください`;
  if (maxLength !== undefined && Array.from(text).length > maxLength)
    return `${label}は${maxLength}文字以内で入力してください`;
  return undefined;
}
