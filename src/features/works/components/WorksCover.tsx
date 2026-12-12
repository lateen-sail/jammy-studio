import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { Button } from "@/components/my/action/Button";
import { JamShape } from "@/components/my/art/JamShape";
import { Spread } from "@/components/my/display/Spread";

/** 作品の一覧の見出しと、新しい作品を作りに行くボタン */
export function WorksCover() {
  return (
    <section className="relative isolate flex flex-wrap items-end justify-between gap-6 overflow-hidden border-b-2 bg-block-yellow px-6 py-12 md:px-10 md:py-14">
      <JamShape
        shape="splat"
        ink="yellow"
        size={192}
        className="absolute -top-6 -right-14 -z-10 -rotate-12 md:top-auto md:-right-12 md:-bottom-4 md:size-72"
      />
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-display">
          <Spread color="yellow">作品</Spread>
        </h1>
        <p className="text-body-sm font-bold">
          作品はこのブラウザにだけ保存されます
        </p>
      </div>
      <Button variant="primary" icon={Plus} asChild>
        <Link to="/">新しい作品</Link>
      </Button>
    </section>
  );
}
