import { Link } from "@tanstack/react-router";
import { Info, X } from "lucide-react";
import { type KeyboardEvent, useId, useRef, useState } from "react";

/** 提案がサンプルであることと、作品の保存の扱いを、全画面の右下の角から開ける（NFR-012） */
export function SampleInfo() {
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const Icon = isOpen ? X : Info;

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !isOpen) return;
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  return (
    // Esc は、中のボタンかリンクにフォーカスがあるときに届く
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <aside
      aria-label="提案について"
      onKeyDown={handleKeyDown}
      className="fixed right-0 bottom-0 z-40 flex max-w-full flex-row-reverse items-end border-t-2 border-l-2 border-block-black-foreground bg-block-black text-block-black-foreground"
    >
      {/* 読む順に合わせ、ボタンを先に置いて見た目だけ右にする */}
      <button
        ref={buttonRef}
        type="button"
        aria-label="提案について"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => {
          setIsOpen(!isOpen);
        }}
        className="grid size-12 shrink-0 cursor-pointer place-items-center focus-visible:-outline-offset-5 focus-visible:outline-white"
      >
        <Icon className="size-5" strokeWidth={2.5} aria-hidden />
      </button>
      <div
        id={panelId}
        hidden={!isOpen}
        className="w-68 origin-bottom-right py-4 pl-4 text-caption motion-safe:animate-in motion-safe:duration-200 motion-safe:zoom-in-75"
      >
        <p>
          提案はダミーのサンプルです。書いたアイデアは反映されません。作品はこのブラウザにだけ保存し、外部には送りません。
        </p>
        <Link
          to="/privacy"
          onClick={() => {
            setIsOpen(false);
          }}
          className="mt-2 inline-block font-bold underline underline-offset-4 focus-visible:outline-white"
        >
          情報の扱いを見る
        </Link>
      </div>
    </aside>
  );
}
