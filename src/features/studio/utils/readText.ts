/** フォームの値を、前後の空白を除いて返す */
export function readText(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
}
