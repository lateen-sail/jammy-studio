import { useCallback, useEffect, useRef, useState } from "react";

import { requestProposal, SampleError } from "@/lib/jammySamples";
import type { SampleId } from "@/types/sample";
import type { JammyKey, Proposal, ProposalItems } from "@/types/work";

type Status = "idle" | "thinking" | "done" | "error";

/** ジャミーに提案を頼み、考え中と失敗の状態を持つ */
export function useProposal() {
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
