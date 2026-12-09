import { type SubmitEvent, useId, useState } from "react";

import { useProposal } from "@/features/studio/hooks/useProposal";
import { pickSample } from "@/lib/jammySamples";
import type { PageItem } from "@/types/work";

/** ホームの枠。アイデアを送り、マッピーの提案を1件表示する骨組みを置く。中身は #19 で作る */
export function HomePage() {
  const ideaId = useId();
  const proposalId = useId();
  const [page, setPage] = useState<PageItem>();
  const { request, status, error } = useProposal();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const idea = new FormData(event.currentTarget).get("idea");
    const proposal = await request({
      sampleId: pickSample(typeof idea === "string" ? idea : ""),
      jammy: "mappy",
    });
    setPage(proposal?.items[0]);
  }

  return (
    <>
      <h1>Jammy Studio</h1>
      <form onSubmit={(event) => void handleSubmit(event)}>
        <label htmlFor={ideaId}>どんなアプリを作りたい？</label>
        <textarea id={ideaId} name="idea" maxLength={400} required />
        <button type="submit" disabled={status === "thinking"}>
          ジャミーに渡す
        </button>
      </form>
      <section aria-labelledby={proposalId}>
        <h2 id={proposalId}>マッピーの提案</h2>
        <p role="status">
          {status === "thinking" ? "マッピーが考えています" : ""}
        </p>
        {status === "error" ? <p role="alert">{error?.detail}</p> : null}
        {page ? (
          <ul>
            <li>
              {page.name}：{page.purpose}
            </li>
          </ul>
        ) : null}
      </section>
    </>
  );
}
