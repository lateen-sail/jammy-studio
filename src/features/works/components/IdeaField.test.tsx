import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { IdeaField } from "@/features/works/components/IdeaField";
import { SAMPLE_IDEAS } from "@/lib/jammySamples";

const onSubmit = vi.fn();

beforeEach(() => {
  onSubmit.mockReset();
  render(<IdeaField onSubmit={onSubmit} submitting={false} />);
});

function field() {
  return screen.getByLabelText("どんなアプリを作りたい？");
}

function submit(idea: string) {
  fireEvent.change(field(), { target: { value: idea } });
  fireEvent.click(screen.getByRole("button", { name: "ジャミーに渡す" }));
}

describe("IdeaField", () => {
  it.each([
    ["1文字", "あ"],
    ["400文字", "あ".repeat(400)],
    ["絵文字が400文字", "🍓".repeat(400)],
  ])("[1901] %s のアイデアを渡せる", (_, idea) => {
    submit(idea);

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith(idea);
  });

  it("[1901] 前後の空白を除いて渡す", () => {
    submit("  散歩の記録\n");

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith("散歩の記録");
  });

  it.each([
    ["空", "", "アイデアを入力してください"],
    ["空白だけ", " 　\n", "アイデアを入力してください"],
    ["401文字", "あ".repeat(401), "アイデアは400文字以内で入力してください"],
  ])("[1902] %s のアイデアは渡せず、理由が表示される", (_, idea, reason) => {
    submit(idea);

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(reason);
    expect(field()).toBeInvalid();
    expect(field()).toHaveAccessibleDescription(new RegExp(reason));
  });

  it("[1902] 直すと、理由が消える", () => {
    submit("");
    fireEvent.change(field(), { target: { value: "散歩の記録" } });

    expect(screen.queryByRole("alert")).toBeNull();
    expect(field()).toBeValid();
  });

  it.each([
    ["読書記録", SAMPLE_IDEAS.reading],
    ["サークルの出欠", SAMPLE_IDEAS.circle],
    ["レシピ共有", SAMPLE_IDEAS.recipe],
  ])("[1903] 見本の「%s」を選ぶと、入力欄にその文が入る", (label, idea) => {
    fireEvent.click(screen.getByRole("button", { name: label }));

    expect(field()).toHaveValue(idea);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("[1905] 残りの文字数が読み上げで伝わる", () => {
    fireEvent.change(field(), { target: { value: "あいう" } });

    expect(field()).toHaveAccessibleDescription(/残り397文字/);
  });
});
