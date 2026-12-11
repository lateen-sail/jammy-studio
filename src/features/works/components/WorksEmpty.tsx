import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/my/action/Button";
import { Jammy } from "@/components/my/art/Jammy";
import { JamShape } from "@/components/my/art/JamShape";
import { Bubble } from "@/components/my/display/Bubble";

/** 作品がないときの、マッピーの案内 */
export function WorksEmpty() {
  return (
    <section
      aria-label="作品がないときの案内"
      className="relative isolate flex flex-col items-center gap-6 overflow-hidden border-b-2 bg-block-green px-6 py-14"
    >
      <JamShape
        shape="orange"
        ink="green"
        size={288}
        className="absolute -bottom-20 -left-16 -z-10"
      />
      <div className="flex max-w-full items-end gap-5">
        <Bubble tail="right" className="min-w-0 sm:max-w-85">
          まだ作品がないみたい。アイデアを持ってきてね！
        </Bubble>
        <Jammy jammy="mappy" size={128} className="shrink-0 max-sm:h-24" />
      </div>
      <Button variant="primary" icon={ArrowRight} asChild>
        <Link to="/">アイデアを書く</Link>
      </Button>
    </section>
  );
}
