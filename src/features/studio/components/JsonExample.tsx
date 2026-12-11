import { Check, Copy } from "lucide-react";
import { useId } from "react";

import { IconButton } from "@/components/my/action/IconButton";
import { formatJson } from "@/features/studio/utils/formatJson";
import { useCopy } from "@/hooks/useCopy";

type JsonExampleProps = {
  label: string;
  json: string;
  /** 例を持つ API の名前。コピーのボタンを聞き分けるために使う */
  owner: string;
};

/** JSON の例と、コピーのボタン */
export function JsonExample({ label, json, owner }: JsonExampleProps) {
  const labelId = useId();
  const text = formatJson(json);
  const { copy, isCopied, message } = useCopy(text);

  return (
    <figure aria-labelledby={labelId} className="min-w-0 border-2 bg-input">
      <figcaption className="flex items-center gap-x-3 border-b-2 bg-block-pink py-1 pr-1 pl-3 text-body-sm">
        <span id={labelId} className="shrink-0 font-bold">
          {label}
        </span>
        <span role="status" className="min-w-0 flex-1 text-right text-caption">
          {message}
        </span>
        <IconButton
          icon={isCopied ? Check : Copy}
          aria-label={`「${owner}」の${label}をコピー`}
          className="size-8 shrink-0"
          onClick={() => void copy()}
        />
      </figcaption>
      <pre className="px-3 py-2 text-xs/relaxed wrap-anywhere whitespace-pre-wrap">
        <code className="font-mono">{text}</code>
      </pre>
    </figure>
  );
}
