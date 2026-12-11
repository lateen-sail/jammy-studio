import { SampleChip } from "@/components/my/action/SampleChip";
import { useAsk } from "@/features/studio/hooks/useAsk";

type WhyButtonProps = { itemId: string; title: string };

/** 項目の「なぜ？」を聞くボタン。質問のない項目では出さない */
export function WhyButton({ itemId, title }: WhyButtonProps) {
  const context = useAsk();
  const ask = context?.findAsk(itemId);
  if (!context || !ask) return null;

  return (
    <SampleChip
      aria-label={`「${title}」の「なぜ？」を聞く`}
      aria-disabled={context.isAnswering}
      className="h-10 shrink-0 bg-input aria-disabled:opacity-50"
      onClick={() => {
        if (!context.isAnswering) ask();
      }}
    >
      なぜ？
    </SampleChip>
  );
}
