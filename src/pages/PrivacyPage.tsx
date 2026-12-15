import { cn } from "cn";

import { JamShape } from "@/components/my/art/JamShape";
import { Spread } from "@/components/my/display/Spread";

const SECTIONS = [
  {
    heading: "書くときのお願い",
    text: "アイデアには、名前、住所、連絡先などの個人情報を書かないでください。",
    block: "bg-block-lavender",
  },
  {
    heading: "提案について",
    text: "ジャミーの提案は、あらかじめ用意したダミーのサンプルです。書いたアイデアは提案に反映されません。見本のほかのアイデアには、共通のサンプルを返します。",
    block: "bg-block-green",
  },
  {
    heading: "保存と消し方",
    text: "作品はこのブラウザにだけ保存し、外部には送りません。作品の一覧から消すか、ブラウザのデータを消すと、なくなります。",
    block: "bg-block-orange",
  },
];

/** 情報の扱い */
export function PrivacyPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b-2 bg-block-yellow px-6 py-12 md:px-10 md:py-20">
        <JamShape
          shape="splat"
          ink="yellow"
          size={224}
          className="absolute -top-4 -right-16 -z-10 rotate-12 md:-right-6 md:size-80"
        />
        <h1 className="font-display text-display">
          <Spread color="yellow">情報</Spread>の扱い
        </h1>
      </section>
      <div className="grid border-b-2 lg:grid-cols-3">
        {SECTIONS.map(({ heading, text, block }) => (
          <section
            key={heading}
            className={cn(
              "flex flex-col gap-4 px-6 py-10 last:pb-20 md:px-10 lg:pb-24 lg:last:pb-24 max-lg:[&:not(:last-child)]:border-b-2 lg:[&:not(:last-child)]:border-r-2",
              block,
            )}
          >
            <h2 className="font-display text-heading-3">{heading}</h2>
            <p className="leading-(--text-body--line-height)">{text}</p>
          </section>
        ))}
      </div>
    </>
  );
}
