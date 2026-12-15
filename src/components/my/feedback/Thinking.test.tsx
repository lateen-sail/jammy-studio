import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Thinking } from "@/components/my/feedback/Thinking";

describe("Thinking", () => {
  it.each([
    ["mappy", "マッピー", "画面を並べているよ"],
    ["jenity", "ジェニティ", "データを分けてるよ！君ものんびり待っててね"],
    ["rb", "アールビー", "APIの形を決めている。……少し待って"],
  ] as const)(
    "[1801][1803][7209] %s の考え中は、担当のジャミーと文が、読み上げる場所に出る",
    (jammy, name, message) => {
      render(<Thinking jammy={jammy} />);

      const status = screen.getByRole("status");
      expect(within(status).getByRole("img", { name })).toBeInTheDocument();
      expect(status).toHaveTextContent(message);
    },
  );
});
