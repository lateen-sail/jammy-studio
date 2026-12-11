import { useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";

import { pickSample } from "@/lib/jammySamples";
import { workStorage } from "@/lib/workStorage";

type Status = "idle" | "creating" | "error";

/** アイデアに合うサンプルを結び付けた作品を作り、スタジオを開く */
export function useCreateWork() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>("idle");

  const create = useCallback(
    async (idea: string) => {
      setStatus("creating");
      try {
        const work = await workStorage.create(idea, pickSample(idea));
        await navigate({
          to: "/studio/$workId",
          params: { workId: work.id },
          search: { step: "mappy" },
        });
      } catch {
        setStatus("error");
      }
    },
    [navigate],
  );

  return {
    create,
    isCreating: status === "creating",
    hasFailed: status === "error",
  };
}
