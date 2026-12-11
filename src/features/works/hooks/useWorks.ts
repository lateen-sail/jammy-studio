import { useCallback, useEffect, useState } from "react";

import { workStorage } from "@/lib/workStorage";
import type { Work } from "@/types/work";

/** 最後に消そうとした作品と、消せたか */
type Deletion = { title: string; isDeleted: boolean };

/** 保存した作品を新しい順に返し、消す */
export function useWorks() {
  const [works, setWorks] = useState<Work[]>();
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [deletion, setDeletion] = useState<Deletion>();

  useEffect(() => {
    let isStale = false;
    workStorage.list().then(
      (loaded) => {
        if (!isStale) setWorks(loaded);
      },
      () => {
        if (!isStale) setHasFailed(true);
      },
    );
    return () => {
      isStale = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setHasFailed(false);
    setAttempt((count) => count + 1);
  }, []);

  const remove = useCallback(async ({ id, title }: Work) => {
    try {
      await workStorage.remove(id);
      setWorks((current) => current?.filter((work) => work.id !== id));
      setDeletion({ title, isDeleted: true });
    } catch {
      setDeletion({ title, isDeleted: false });
    }
  }, []);

  return { works, hasFailed, retry, deletion, remove };
}
