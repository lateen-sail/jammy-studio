import { RefreshCw } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/my/action/Button";
import { WorkRow } from "@/features/works/components/WorkRow";
import { WorksEmpty } from "@/features/works/components/WorksEmpty";
import { useWorks } from "@/features/works/hooks/useWorks";

const MESSAGE_CLASSES =
  "border-b-2 bg-input px-6 py-4 text-body-sm font-bold wrap-anywhere md:px-10";

/** 保存した作品の一覧 */
export function WorksList() {
  const { works, hasFailed, retry, deletion, remove } = useWorks();
  const messageRef = useRef<HTMLParagraphElement>(null);

  // 消したボタンがなくなるため、結果の文へフォーカスを移す
  useEffect(() => {
    if (deletion?.isDeleted) messageRef.current?.focus();
  }, [deletion]);

  if (hasFailed)
    return (
      <div className="flex flex-col items-start gap-5 px-6 py-10 md:px-10">
        <p role="alert" className="font-bold">
          作品を読み込めませんでした。時間をおいて、もう一度お試しください。
        </p>
        <Button
          variant="primary"
          icon={RefreshCw}
          iconPosition="start"
          onClick={retry}
        >
          再読み込みする
        </Button>
      </div>
    );
  if (!works)
    return (
      <p role="status" className="px-6 py-10 font-bold md:px-10">
        作品を読み込んでいます
      </p>
    );

  return (
    <>
      {deletion?.isDeleted === true ? (
        <p
          ref={messageRef}
          tabIndex={-1}
          className={`${MESSAGE_CLASSES} focus-visible:-outline-offset-6`}
        >
          「{deletion.title}」を消しました
        </p>
      ) : null}
      {deletion?.isDeleted === false ? (
        <p role="alert" className={MESSAGE_CLASSES}>
          「{deletion.title}
          」を消せませんでした。時間をおいて、もう一度お試しください。
        </p>
      ) : null}
      {works.length > 0 ? (
        // 最後の行が、右下の角の案内に隠れないようにする
        <ul className="mb-12 divide-y-2 border-b-2 bg-block-lavender">
          {works.map((work) => (
            <WorkRow
              key={work.id}
              work={work}
              onDelete={() => void remove(work)}
            />
          ))}
        </ul>
      ) : (
        <WorksEmpty />
      )}
    </>
  );
}
