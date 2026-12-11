import { fireEvent, render, screen } from "@testing-library/react";
import { ArrowRight } from "lucide-react";
import type { SubmitEvent } from "react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "@/components/my/action/Button";

describe("Button", () => {
  it("[1501] アイコンは、指定がなければ文字の後ろ、start なら前に置き、読み上げない", () => {
    const { rerender } = render(
      <Button variant="primary" icon={ArrowRight}>
        渡す
      </Button>,
    );
    const button = screen.getByRole("button", { name: "渡す" });
    expect(button.lastElementChild?.tagName).toBe("svg");
    expect(button.lastElementChild).toHaveAttribute("aria-hidden", "true");

    rerender(
      <Button variant="primary" icon={ArrowRight} iconPosition="start">
        渡す
      </Button>,
    );
    expect(button.firstChild).toBe(button.querySelector("svg"));
  });

  it("[1503] 押すと onClick が呼ばれ、disabled のときは呼ばれない", () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button variant="line" onClick={onClick}>
        押す
      </Button>,
    );
    fireEvent.click(screen.getByRole("button"));
    rerender(
      <Button variant="line" onClick={onClick} disabled>
        押す
      </Button>,
    );
    fireEvent.click(screen.getByRole("button"));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("[1503] 指定しなければフォームを送らず、submit なら送る", () => {
    const onSubmit = vi.fn((event: SubmitEvent) => {
      event.preventDefault();
    });
    render(
      <form onSubmit={onSubmit}>
        <Button variant="line">選ぶ</Button>
        <Button variant="primary" type="submit">
          送る
        </Button>
      </form>,
    );

    fireEvent.click(screen.getByRole("button", { name: "選ぶ" }));
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "送る" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("[1503] asChild では、中のリンクがボタンの見た目になり、type は付かない", () => {
    render(
      <Button variant="primary" icon={ArrowRight} asChild>
        <a href="/works">作品へ</a>
      </Button>,
    );

    const link = screen.getByRole("link", { name: "作品へ" });
    expect(link).toHaveAttribute("href", "/works");
    expect(link).not.toHaveAttribute("type");
    expect(link.querySelector("svg")).not.toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
