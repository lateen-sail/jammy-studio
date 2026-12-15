// @vitest-environment node
import { compile } from "@tailwindcss/node";
import { format, resolveConfig } from "prettier";
import { beforeAll, describe, expect, it } from "vitest";

import css from "./styles.css?raw";

const STYLES_DIR = new URL(".", import.meta.url).pathname;

let build: (candidates: string[]) => string;

beforeAll(async () => {
  const compiler = await compile(css, {
    base: STYLES_DIR,
    onDependency: () => undefined,
  });
  build = (candidates) => compiler.build(candidates);
});

/** クラスが CSS の規則を作るかを、1つずつ組み立てて確かめる */
function generates(candidate: string) {
  const selector = `.${candidate.replaceAll(/[\\:/[\]().]/g, "\\$&")}`;
  return build([candidate]).includes(selector);
}

describe("デザインの基礎", () => {
  it("[801] DESIGN.md の色、書体、形が Tailwind のクラスで使える", () => {
    const blocks = ["yellow", "orange", "pink", "lavender", "blue", "green"];
    const classes = [
      ...blocks.flatMap((color) => [
        `bg-block-${color}`,
        `bg-block-${color}-deep`,
      ]),
      "bg-block-sky",
      "bg-block-black",
      "text-block-black-foreground",
      "bg-jam",
      "text-placeholder",
      "font-sans",
      "font-display",
      "font-en",
      "text-display",
      "text-display-home",
      "text-heading-1",
      "text-body",
      "text-caption",
      "rounded",
      "border-2",
      "shadow-lg",
      "halftone",
      "jam-splat",
      "ink-blue",
    ];

    expect(classes.filter((candidate) => !generates(candidate))).toEqual([]);

    const output = build([
      "bg-block-blue-deep",
      "rounded",
      "border-2",
      "shadow-lg",
    ]);
    expect(output).toContain("var(--block-blue-deep)");
    expect(output).toMatch(/--ref-color-blue-800:\s*#1d48c9/i);
    expect(output).toMatch(/border-radius:\s*var\(--ref-radius-none\)/);
    expect(output).toMatch(/--ref-radius-none:\s*0/);
    expect(output).toMatch(/border-width:\s*2px/);
    expect(output).toMatch(
      /--ref-shadow-lg:\s*8px 8px 0 var\(--ref-color-black\)/,
    );
    // 角は丸めないため、Tailwind の既定の角丸と影の段階は使えない
    expect(["rounded-md", "shadow-md"].filter(generates)).toEqual([]);
  });

  it("[802] Tailwind の既定の色が消え、セマンティックのトークンの色だけがクラスになる", () => {
    const defaults = [
      "bg-red-500",
      "text-gray-900",
      "bg-yellow-400",
      "bg-sky-300",
    ];
    const semantics = [
      "bg-background",
      "text-foreground",
      "bg-primary",
      "text-primary-foreground",
      "bg-input",
      "border-border",
      "outline-ring",
    ];

    expect(defaults.filter(generates)).toEqual([]);
    expect(semantics.filter((candidate) => !generates(candidate))).toEqual([]);
  });

  it("[803] Prettier で Tailwind のクラスの並びがそろう", async () => {
    const source =
      '<p className="text-foreground p-4 bg-block-blue flex" />;\n';

    const filepath = new URL("../Sample.tsx", import.meta.url).pathname;
    const options = await resolveConfig(filepath, { editorconfig: true });

    const formatted = await format(source, { ...options, filepath });

    expect(formatted).toBe(
      '<p className="flex bg-block-blue p-4 text-foreground" />;\n',
    );
  });
});
