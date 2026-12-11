import { Check, Copy, Download } from "lucide-react";
import { useId } from "react";

import { Button } from "@/components/my/action/Button";
import { Illustration } from "@/components/my/art/Illustration";
import {
  exportFileName,
  toJson,
  toMarkdown,
  toMermaidBlocks,
} from "@/features/toast/utils/toMarkdown";
import { useCopy } from "@/hooks/useCopy";
import { downloadFile } from "@/lib/downloadFile";
import type { Work } from "@/types/work";

type ExportActionsProps = { work: Work };

/** 設計書を書き出す3つのボタン */
export function ExportActions({ work }: ExportActionsProps) {
  const headingId = useId();
  const { copy, isCopied, message } = useCopy(toMermaidBlocks(work));

  return (
    <section
      aria-labelledby={headingId}
      className="relative isolate overflow-hidden bg-block-lavender px-6 pt-14 pb-28 md:px-10 md:pb-14"
    >
      <Illustration
        item="toast"
        size={80}
        rotate={-24}
        className="absolute right-17 bottom-2 -z-10"
      />
      <Illustration
        item="toast"
        size={112}
        rotate={12}
        className="absolute -right-8 -bottom-8 -z-10"
      />
      <Illustration
        item="leaf"
        size={48}
        rotate={-20}
        className="absolute top-6 right-3 -z-10"
      />
      <h2 id={headingId} className="font-display text-heading-2">
        設計書を持ち帰る
      </h2>
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
        <Button
          variant="primary"
          icon={Download}
          onClick={() => {
            downloadFile({
              name: exportFileName(work.title, "md", new Date()),
              type: "text/markdown",
              text: toMarkdown(work),
            });
          }}
        >
          Markdown の設計書
        </Button>
        <Button
          variant="line"
          icon={isCopied ? Check : Copy}
          onClick={() => void copy()}
        >
          Mermaid をコピー
        </Button>
        <Button
          variant="line"
          icon={Download}
          onClick={() => {
            downloadFile({
              name: exportFileName(work.title, "json", new Date()),
              type: "application/json",
              text: toJson(work),
            });
          }}
        >
          JSON
        </Button>
      </div>
      {/* 出し入れで高さが変わらないよう、1行分を空けておく */}
      <p role="status" className="mt-3 min-h-[1lh] text-body-sm font-bold">
        {message}
      </p>
    </section>
  );
}
