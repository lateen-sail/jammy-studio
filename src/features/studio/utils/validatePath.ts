import { validateText } from "@/features/studio/utils/validateText";
import type { EndpointItem } from "@/types/work";

type Endpoint = Pick<EndpointItem, "method" | "path">;

const PATH = /^\/[\w\-./{}:]*$/;

/** API のパスにできない理由を返す。できるときは undefined を返す */
export function validatePath(
  { method, path }: Endpoint,
  used: readonly Endpoint[],
) {
  const reason = validateText("パス", path);
  if (reason) return reason;
  if (!PATH.test(path))
    return "パスは / で始め、半角の英数字と記号で入力してください";
  const isUsed = used.some(
    (endpoint) => endpoint.method === method && endpoint.path === path,
  );
  return isUsed
    ? "同じメソッドとパスのAPIがあります。別のパスを入力してください"
    : undefined;
}
