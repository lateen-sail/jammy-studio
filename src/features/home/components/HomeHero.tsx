import { Illustration } from "@/components/my/art/Illustration";
import { Jammy } from "@/components/my/art/Jammy";
import { JamShape } from "@/components/my/art/JamShape";
import { Spread } from "@/components/my/display/Spread";

const JAR_CLASSES = "transition-[rotate] duration-300 hover:-rotate-3";

/** キャッチコピーと3人のジャミー */
export function HomeHero() {
  return (
    <div className="relative isolate flex flex-col justify-between gap-4 overflow-hidden bg-block-yellow max-lg:border-b-2 lg:gap-2 lg:border-r-2">
      <Illustration
        item="butter-knife"
        size={176}
        rotate={-24}
        className="absolute top-0.5 -right-8 -z-10 max-md:hidden"
      />
      <Illustration
        item="leaf"
        size={48}
        rotate={30}
        className="absolute top-10 right-50 -z-10 max-md:hidden"
      />
      <Illustration
        item="strawberry"
        size={56}
        rotate={-18}
        className="absolute top-35 right-1 -z-10 max-md:hidden"
      />
      <Illustration
        item="blossom"
        size={36}
        className="absolute top-54 right-3 -z-10 max-md:hidden"
      />
      <Illustration
        item="blueberry"
        size={48}
        rotate={-12}
        className="absolute bottom-17 left-76 -z-10 max-md:hidden"
      />
      <Illustration
        item="leaf"
        size={40}
        rotate={-20}
        className="absolute bottom-33 left-7 -z-10 max-md:hidden"
      />
      <Illustration
        item="app-window"
        size={176}
        rotate={6}
        className="absolute -bottom-18 left-0 -z-10 md:-bottom-22 md:left-7.5 md:w-64"
      />
      <JamShape
        shape="splat"
        ink="yellow"
        size={256}
        className="absolute -right-27.5 -bottom-13 -z-10 -rotate-12 md:-right-10.5 md:size-96"
      />
      <div className="flex flex-col gap-4 px-6 pt-10 md:gap-5 md:px-10 md:pt-14">
        <h1 className="font-display text-display">
          アイデアを入れたら、
          <wbr />
          <span className="inline-block">
            <Spread color="yellow">ジャミー</Spread>と設計しよう
          </span>
        </h1>
        <p className="max-w-md leading-(--text-body--line-height) font-bold">
          画面、データ、API。3人のジャミーが順番に提案して、なぜそうするのかを話します。
        </p>
      </div>
      <div className="flex items-end justify-end px-6 md:px-10">
        <Jammy
          jammy="mappy"
          size={120}
          className={`-mr-2 md:-mr-3 md:h-40 ${JAR_CLASSES}`}
        />
        <Jammy
          jammy="jenity"
          size={144}
          className={`relative z-10 md:h-48 ${JAR_CLASSES}`}
        />
        <Jammy
          jammy="rb"
          size={120}
          className={`-ml-2 md:-ml-3 md:h-40 ${JAR_CLASSES}`}
        />
      </div>
    </div>
  );
}
