import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LoadError } from "@/components/my/feedback/LoadError";
import { SampleError } from "@/lib/jammySamples";

describe("LoadError", () => {
  it.each([
    ["load", "通信の状態を確かめて"],
    ["invalid", "ページを開き直して"],
  ] as const)(
    "[1802][1803] %s の失敗は、ジャミーの謝る文と次の行動が、すぐに読み上げられる",
    (kind, action) => {
      render(
        <LoadError
          jammy="jenity"
          error={new SampleError(kind)}
          onRetry={vi.fn()}
        />,
      );

      const alert = screen.getByRole("alert");
      expect(
        within(alert).getByRole("img", { name: "ジェニティ" }),
      ).toBeInTheDocument();
      expect(alert).toHaveTextContent("ごめんね");
      expect(alert).toHaveTextContent(action);
    },
  );

  it.each(["load", "invalid"] as const)(
    "[1802] %s の失敗で「もう一度」を押すと、onRetry が呼ばれる",
    (kind) => {
      const onRetry = vi.fn();
      render(
        <LoadError
          jammy="rb"
          error={new SampleError(kind)}
          onRetry={onRetry}
        />,
      );

      fireEvent.click(screen.getByRole("button", { name: "もう一度" }));

      expect(onRetry).toHaveBeenCalledOnce();
    },
  );
});
