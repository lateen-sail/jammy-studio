import {
  JAMMY_KEYS,
  type JammyKey,
  type Proposal,
  type ProposalItems,
  type Work,
} from "@/types/work";

type Item<K extends JammyKey> = ProposalItems[K][number];
type Rename = { id: string; name: string };

/** 一覧で名前として見せる値 */
const NAME_KEYS = { mappy: "name", jenity: "label", rb: "purpose" } as const;

export function itemName(jammy: JammyKey, item: Item<JammyKey>): string {
  return (item as unknown as Record<string, string>)[NAME_KEYS[jammy]] ?? "";
}

/** 後ろのステップの提案を、前のステップが直されたあとの状態にする */
function markStale(work: Work, jammy: JammyKey): Work {
  const later = JAMMY_KEYS.slice(JAMMY_KEYS.indexOf(jammy) + 1);
  const proposals = Object.fromEntries(
    later.flatMap((key) => {
      const proposal = work.proposals[key];
      return proposal ? [[key, { ...proposal, status: "stale" }]] : [];
    }),
  );
  return { ...work, proposals: { ...work.proposals, ...proposals } };
}

function changeItems<K extends JammyKey>(
  work: Work,
  jammy: K,
  change: (items: Item<K>[]) => Item<K>[],
): Work {
  const proposal = work.proposals[jammy];
  if (!proposal) return work;
  const items = change(proposal.items);
  return markStale(
    {
      ...work,
      proposals: { ...work.proposals, [jammy]: { ...proposal, items } },
    },
    jammy,
  );
}

export function renameItem(
  work: Work,
  jammy: JammyKey,
  { id, name }: Rename,
): Work {
  const target = work.proposals[jammy]?.items.find((item) => item.id === id);
  if (!target || itemName(jammy, target) === name) return work;
  return changeItems(work, jammy, (items) =>
    items.map((item) =>
      item.id === id
        ? { ...item, [NAME_KEYS[jammy]]: name, isRenamed: true }
        : item,
    ),
  );
}

function withoutPage<T extends { pageIds: string[] }>(items: T[], id: string) {
  return items.map((item) => ({
    ...item,
    pageIds: item.pageIds.filter((pageId) => pageId !== id),
  }));
}

/** 後ろの提案から、消した画面の ID を外す */
function forgetPage(work: Work, id: string): Work {
  const { jenity, rb } = work.proposals;
  return {
    ...work,
    proposals: {
      ...work.proposals,
      ...(jenity && {
        jenity: { ...jenity, items: withoutPage(jenity.items, id) },
      }),
      ...(rb && { rb: { ...rb, items: withoutPage(rb.items, id) } }),
    },
  };
}

export function removeItem(work: Work, jammy: JammyKey, id: string): Work {
  const removed = changeItems(work, jammy, (items) =>
    items.filter((item) => item.id !== id),
  );
  return jammy === "mappy" ? forgetPage(removed, id) : removed;
}

export function addItem<K extends JammyKey>(
  work: Work,
  jammy: K,
  item: Item<K>,
): Work {
  return changeItems(work, jammy, (items) => [...items, item]);
}

/** 読み込んだ提案に入れ替える */
export function replaceProposal<K extends JammyKey>(
  work: Work,
  proposal: Proposal<K>,
): Work {
  return markStale(
    {
      ...work,
      proposals: { ...work.proposals, [proposal.jammy]: proposal },
    },
    proposal.jammy,
  );
}

/** ステップを確定し、次のジャミーを今のステップにする */
export function confirmStep(work: Work, jammy: JammyKey): Work {
  const proposal = work.proposals[jammy];
  if (!proposal) return work;
  return {
    ...work,
    current: JAMMY_KEYS[JAMMY_KEYS.indexOf(jammy) + 1] ?? jammy,
    proposals: {
      ...work.proposals,
      [jammy]: { ...proposal, status: "confirmed" },
    },
  };
}
