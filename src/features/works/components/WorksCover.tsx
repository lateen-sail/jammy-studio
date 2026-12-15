import { JamShape } from "@/components/my/art/JamShape";
import { Spread } from "@/components/my/display/Spread";

/** 作品の一覧の見出し */
export function WorksCover() {
  return (
    <section className="relative isolate overflow-hidden border-b-2 bg-block-yellow px-6 py-10 md:px-10 md:py-14">
      <JamShape
        shape="splat"
        ink="yellow"
        size={192}
        className="absolute -top-6 -right-14 -z-10 -rotate-12 md:top-auto md:-right-12 md:-bottom-4 md:size-72"
      />
      <h1 className="font-display text-display">
        <Spread color="yellow">作品</Spread>
      </h1>
    </section>
  );
}
