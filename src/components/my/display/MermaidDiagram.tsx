import { useEffect, useId, useRef, useState } from "react";

type MermaidDiagramProps = {
  code: string;
  /** 図の説明。図の名前として読み上げる */
  label: string;
};

/** svg がないときは、描けなかった */
type Result = { svg?: string };

const FONT_FAMILY = '"Noto Sans JP", sans-serif';

/** 図を縮める下限。16px の文字が 12px より小さくならないようにし、幅が足りないときは横に送る */
const MIN_SCALE = 0.75;

/** Mermaid の svg の開始タグを、ページに合わせて直す */
function adjustSvgTag(tag: string) {
  // Mermaid 13 は svg に名前のない role="img" を付ける。図の名前は外の要素が持つため、外す
  const withoutRole = tag.replace(/ (role|aria-roledescription)="[^"]*"/g, "");
  const width = Number(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+)/.exec(tag)?.[1]);
  if (!Number.isFinite(width)) return withoutRole;
  return withoutRole.replace(
    / style="/,
    ` style="min-width:${Math.round(width * MIN_SCALE)}px;`,
  );
}

async function loadMermaid() {
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    suppressErrorRendering: true,
    theme: "base",
    fontFamily: FONT_FAMILY,
  });
  return mermaid;
}

async function renderDiagram(id: string, code: string, container: Element) {
  const [mermaid] = await Promise.all([
    loadMermaid(),
    // 文字の幅を測る前に書体を読み込み、箱から文字がはみ出さないようにする
    document.fonts.load(`16px ${FONT_FAMILY}`, code),
  ]);
  const { svg } = await mermaid.render(id, code, container);
  return svg.replace(/^<svg[^>]*>/, adjustSvgTag);
}

type DiagramProps = { label: string; isLoading: boolean; svg?: string };

/** 描いた図。幅が足りないときは横に送る */
function DiagramImage({ label, svg }: { label: string; svg: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isScrollable, setIsScrollable] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      setIsScrollable(element.scrollWidth > element.clientWidth);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [svg]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      // 横に送れるときだけ、キーボードでも送れるようフォーカスできるようにする
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={isScrollable ? 0 : undefined}
      className="overflow-x-auto mermaid-theme [&>svg]:mx-auto"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

function Diagram({ label, isLoading, svg }: DiagramProps) {
  if (isLoading)
    return (
      <p role="status" className="text-body-sm">
        図を読み込んでいます
      </p>
    );
  if (svg === undefined)
    return <p className="text-body-sm font-bold">図を表示できませんでした</p>;
  return <DiagramImage label={label} svg={svg} />;
}

/** Mermaid の図。Mermaid は、図を出すときに読み込む */
export function MermaidDiagram({ code, label }: MermaidDiagramProps) {
  const id = `mermaid-${useId().replace(/\W/g, "")}`;
  const measureRef = useRef<HTMLDivElement>(null);
  const renderCountRef = useRef(0);
  const [result, setResult] = useState<Result>();

  useEffect(() => {
    const container = measureRef.current;
    if (!container) return;
    let isStale = false;
    // Mermaid は同じ id の図を消すため、表示中の図と違う id で描く
    renderCountRef.current += 1;
    void renderDiagram(`${id}-${renderCountRef.current}`, code, container)
      .catch(() => undefined)
      .then((svg) => {
        if (!isStale) setResult({ svg });
      });
    return () => {
      isStale = true;
    };
  }, [code, id]);

  return (
    <div className="relative border-2 bg-block-sky p-4 md:p-6">
      <div
        ref={measureRef}
        className="invisible absolute size-0 overflow-hidden"
        aria-hidden
      />
      <Diagram
        label={label}
        isLoading={result === undefined}
        svg={result?.svg}
      />
    </div>
  );
}
