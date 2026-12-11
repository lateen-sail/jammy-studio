import { cn } from "cn";

import { JAMMIES } from "@/components/my/art/jammies";
import { Jammy } from "@/components/my/art/Jammy";
import { JamShape } from "@/components/my/art/JamShape";
import { Bubble } from "@/components/my/display/Bubble";
import { JamTag } from "@/components/my/display/JamTag";
import type { JammyKey } from "@/types/work";

type JammyTalkProps = {
  jammy: JammyKey;
  /** ジャミーのせりふ */
  message: string;
};

const BLOCKS = {
  mappy: { className: "bg-block-green", shape: "orange", ink: "green" },
  jenity: { className: "bg-block-blue", shape: "strawberry", ink: "blue" },
  rb: { className: "bg-block-pink", shape: "blueberry", ink: "pink" },
} as const;

/** 担当のジャミーと話す列 */
export function JammyTalk({ jammy, message }: JammyTalkProps) {
  const { name, jam } = JAMMIES[jammy];
  const { className, shape, ink } = BLOCKS[jammy];

  return (
    <aside
      aria-label={`${name}と話す`}
      className={cn(
        "relative isolate flex flex-col gap-4 overflow-hidden px-6 py-10 max-lg:border-b-2 md:px-10 lg:border-r-2",
        className,
      )}
    >
      <JamShape
        shape={shape}
        ink={ink}
        size={256}
        className="absolute -right-9 -bottom-9 -z-10"
      />
      <div className="flex items-end gap-4">
        <Jammy
          jammy={jammy}
          size={128}
          decorative
          className="transition-[rotate] duration-300 hover:-rotate-3"
        />
        <div className="flex flex-col gap-2 pb-2">
          <h2 className="font-display text-heading-2">{name}</h2>
          <JamTag>{jam}</JamTag>
        </div>
      </div>
      <Bubble tail="left">{message}</Bubble>
    </aside>
  );
}
