/** JSON を整形する。JSON として読めないときは、そのまま返す */
export function formatJson(text: string) {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}
