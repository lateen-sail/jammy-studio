import { Pencil, RefreshCw } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";

import { Button } from "@/components/my/action/Button";
import { IconButton } from "@/components/my/action/IconButton";
import { SampleChip } from "@/components/my/action/SampleChip";
import { Bubble } from "@/components/my/display/Bubble";
import { JamTag } from "@/components/my/display/JamTag";
import { Spread } from "@/components/my/display/Spread";

const TAILS = ["bottom", "right", "left"] as const;
const SPREAD_COLORS = ["yellow", "orange", "pink", "blue", "green"] as const;

/** 部品を並べた HTML を返す。どの画面でも使う前の部品を、E2E で確かめるために使う */
export function renderParts() {
  return renderToStaticMarkup(
    <div className="flex flex-wrap items-start gap-4 bg-block-lavender p-10">
      <Button variant="primary" icon={RefreshCw}>
        主なボタン
      </Button>
      <Button variant="line" icon={RefreshCw}>
        線のボタン
      </Button>
      <Button variant="primary" asChild>
        <a href="#part">リンクのボタン</a>
      </Button>
      <IconButton icon={Pencil} aria-label="名前を変える" />
      <SampleChip>
        「おすすめ」は、なぜテーブルにしたの？友だちにすすめた本を、あとから一覧で見返したいときの答えを教えて
      </SampleChip>
      <JamTag>マーマレード</JamTag>
      {TAILS.map((tail) => (
        <Bubble key={tail} tail={tail} className="w-70">
          しっぽが{tail}の吹き出し。どこから、どこへ行くのかを地図にするよ！
        </Bubble>
      ))}
      <Bubble tail="right" tone="learner">
        利用者の質問
      </Bubble>
      {SPREAD_COLORS.map((color) => (
        <h2 key={color} className="font-display text-heading-2">
          <Spread color={color}>{color}の帯</Spread>
        </h2>
      ))}
    </div>,
  );
}
