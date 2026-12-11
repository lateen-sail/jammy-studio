import type { JammyKey, Proposal, ProposalItems } from "@/types/work";

/** 作り直しても残す、名前を変えた項目と手で足した項目を返す */
export function keptItems<K extends JammyKey>(
  proposal: Proposal<K>,
): ProposalItems[K] {
  const items: ProposalItems[JammyKey][number][] = proposal.items;
  return items.filter(
    ({ isRenamed, reason }) => isRenamed || reason === undefined,
  ) as ProposalItems[K];
}
