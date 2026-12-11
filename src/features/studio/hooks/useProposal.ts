import { useCallback, useEffect, useRef, useState } from "react";

import { requestProposal, SampleError } from "@/lib/jammySamples";
import type { SampleId } from "@/types/sample";
import type { JammyKey, Proposal, ProposalItems, Work } from "@/types/work";

type UpdateWork = (change: (work: Work) => Work) => void;

type Status = "idle" | "thinking" | "done" | "error";

/** ジャミーに提案を頼み、考え中と失敗の状態を持つ */
function useProposalRequest() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<SampleError>();
  const controllerRef = useRef<AbortController>(undefined);

  // 画面を離れたら、待っている提案を取り消す
  useEffect(() => () => controllerRef.current?.abort(), []);

  const request = useCallback(
    async <K extends JammyKey>(input: {
      sampleId: SampleId;
      jammy: K;
      keep?: ProposalItems[K];
    }): Promise<Proposal<K> | undefined> => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      setStatus("thinking");
      setError(undefined);

      try {
        const proposal = await requestProposal(input, controller.signal);
        setStatus("done");
        return proposal;
      } catch (caught) {
        // 新しい依頼か画面の移動で取り消したときは、状態を変えない
        if (controller.signal.aborted) return undefined;
        setError(
          caught instanceof SampleError
            ? caught
            : new SampleError("load", { cause: caught }),
        );
        setStatus("error");
        return undefined;
      }
    },
    [],
  );

  return { request, status, error };
}

/** 作品の提案を返す。なければ読み込み、作品に入れる */
export function useProposal<K extends JammyKey>(
  work: Work,
  jammy: K,
  update: UpdateWork,
) {
  const { request, error } = useProposalRequest();
  const { sampleId } = work;
  const proposal: Work["proposals"][K] = work.proposals[jammy];
  const isMissing = proposal === undefined;

  const load = useCallback(async () => {
    const loaded = await request({ sampleId, jammy });
    if (!loaded) return;
    update((current) => ({
      ...current,
      proposals: { ...current.proposals, [jammy]: loaded },
    }));
  }, [jammy, request, sampleId, update]);

  useEffect(() => {
    if (isMissing) void load();
  }, [isMissing, load]);

  const retry = useCallback(() => void load(), [load]);

  return { proposal, error, retry };
}
