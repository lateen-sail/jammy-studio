import { Pencil, RefreshCw } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";

import { Button } from "@/components/my/action/Button";
import { IconButton } from "@/components/my/action/IconButton";
import { SampleChip } from "@/components/my/action/SampleChip";
import { Illustration } from "@/components/my/art/Illustration";
import { Jammy } from "@/components/my/art/Jammy";
import { JamShape } from "@/components/my/art/JamShape";
import { Bubble } from "@/components/my/display/Bubble";
import { JamTag } from "@/components/my/display/JamTag";
import { Spread } from "@/components/my/display/Spread";
import { LoadError } from "@/components/my/feedback/LoadError";
import { Thinking } from "@/components/my/feedback/Thinking";
import { SampleError } from "@/lib/jammySamples";
import { JAMMY_KEYS } from "@/types/work";

const TAILS = ["bottom", "bottom-center", "right", "left", "none"] as const;
const SPREAD_COLORS = ["yellow", "orange", "pink", "blue", "green"] as const;
const ILLUSTRATIONS = [
  "butter-knife",
  "app-window",
  "leaf",
  "strawberry",
  "blossom",
  "blueberry",
  "toast",
  "butter",
  "orange-slice",
  "orange",
] as const;
const JAM_SHAPES = [
  ["splat", "yellow"],
  ["splat", "orange"],
  ["orange", "green"],
  ["strawberry", "blue"],
  ["blueberry", "pink"],
] as const;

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
      {JAMMY_KEYS.map((jammy) => (
        <Jammy key={jammy} jammy={jammy} size={271} data-art={jammy} />
      ))}
      <Jammy jammy="rb" size={160} tilt={-6} decorative data-art="tilted" />
      {ILLUSTRATIONS.map((item) => (
        <Illustration key={item} item={item} size={100} data-art={item} />
      ))}
      <Illustration item="leaf" size={60} rotate={30} data-art="rotated" />
      {JAM_SHAPES.map(([shape, ink]) => (
        <JamShape
          key={`${shape}-${ink}`}
          shape={shape}
          ink={ink}
          size={256}
          data-art={`${shape}-${ink}`}
        />
      ))}
      {JAMMY_KEYS.map((jammy) => (
        <Thinking key={jammy} jammy={jammy} />
      ))}
      <LoadError
        jammy="jenity"
        error={new SampleError("load")}
        onRetry={() => undefined}
      />
    </div>,
  );
}
