import { useCallback, useEffect, useRef, useState } from "react";

import { workStorage } from "@/lib/workStorage";
import type { Work } from "@/types/work";

type Loaded = { id: string; work?: Work };

/** 作品を読み、変更のたびに保存する。保存できないブラウザでも、画面の作品は変える */
export function useWork(id: string) {
  const [loaded, setLoaded] = useState<Loaded>();
  const workRef = useRef<Work>(undefined);

  useEffect(() => {
    let isStale = false;
    workRef.current = undefined;
    void workStorage
      .get(id)
      .catch(() => undefined)
      .then((work) => {
        if (isStale) return;
        workRef.current = work;
        setLoaded({ id, work });
      });
    return () => {
      isStale = true;
    };
  }, [id]);

  const update = useCallback((change: (work: Work) => Work) => {
    const current = workRef.current;
    if (!current) return;
    const next = { ...change(current), updatedAt: new Date().toISOString() };
    workRef.current = next;
    setLoaded({ id: next.id, work: next });
    workStorage.save(next).catch(() => undefined);
  }, []);

  if (loaded?.id !== id)
    return { work: undefined, status: "loading" as const, update };
  return {
    work: loaded.work,
    status: loaded.work ? ("ready" as const) : ("notFound" as const),
    update,
  };
}
