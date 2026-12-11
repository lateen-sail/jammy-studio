import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Illustration } from "@/components/my/art/Illustration";
import { Jammy } from "@/components/my/art/Jammy";
import { JamShape } from "@/components/my/art/JamShape";

describe("絵の部品", () => {
  it.each([
    ["mappy", "マッピー"],
    ["jenity", "ジェニティ"],
    ["rb", "アールビー"],
  ] as const)("[1704] %s は、名前が読み上げられる", (jammy, name) => {
    render(<Jammy jammy={jammy} size={200} />);

    expect(screen.getByRole("img", { name })).toBeInTheDocument();
  });

  it("[1704] 飾りの絵は、読み上げられない", () => {
    const { container } = render(
      <>
        <Jammy jammy="mappy" size={200} decorative />
        <Illustration item="leaf" size={60} />
        <JamShape shape="splat" ink="yellow" size={200} />
      </>,
    );

    expect(container.childElementCount).toBe(3);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector("span")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
