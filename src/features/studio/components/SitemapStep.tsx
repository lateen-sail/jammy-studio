import { LoadError } from "@/components/my/feedback/LoadError";
import { Thinking } from "@/components/my/feedback/Thinking";
import { SitemapView } from "@/features/studio/components/SitemapView";
import { useProposal } from "@/features/studio/hooks/useProposal";
import type { Work } from "@/types/work";

type SitemapStepProps = {
  work: Work;
  update: (change: (work: Work) => Work) => void;
};

/** マッピーのステップ */
export function SitemapStep({ work, update }: SitemapStepProps) {
  const { proposal, error, retry } = useProposal(work, "mappy", update);

  if (proposal) return <SitemapView items={proposal.items} />;
  if (error) return <LoadError jammy="mappy" error={error} onRetry={retry} />;
  return <Thinking jammy="mappy" />;
}
