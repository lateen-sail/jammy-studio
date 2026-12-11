import { useEffect, useId, useRef, useState } from "react";

type MermaidDiagramProps = {
  code: string;
  /** 図の説明。図の名前として読み上げる */
  label: string;
};

/** svg がないときは、描けなかった */
type Result = { svg?: string };

const FONT_FAMILY = '"Noto Sans JP", sans-serif';

// Mermaid が図の id を付けて出すスタイルに勝つため、!important を付ける
const THEME_CSS = `
  .mindmap-node rect, .mindmap-node path, .mindmap-node polygon, .mindmap-node circle {
    fill: var(--input) !important;
    stroke: var(--border) !important;
    stroke-width: 2px !important;
  }
  .mindmap-node line { display: none; }
  .mindmap-node.section-root rect, .mindmap-node.section-root path {
    fill: var(--block-black) !important;
  }
  .mindmap-node text { fill: var(--foreground) !important; text-anchor: middle; }
  .mindmap-node.section-root text { fill: var(--block-black-foreground) !important; }
  .edge { stroke: var(--border) !important; stroke-width: 2px !important; }
`;

async function loadMermaid() {
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    suppressErrorRendering: true,
    htmlLabels: false,
    theme: "base",
    fontFamily: FONT_FAMILY,
    themeCSS: THEME_CSS,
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
  return svg;
}

type DiagramProps = { label: string; isLoading: boolean; svg?: string };

function Diagram({ label, isLoading, svg }: DiagramProps) {
  if (isLoading)
    return (
      <p role="status" className="text-body-sm">
        図を読み込んでいます
      </p>
    );
  if (svg === undefined)
    return <p className="text-body-sm font-bold">図を表示できませんでした</p>;
  return (
    <div
      role="img"
      aria-label={label}
      className="[&>svg]:mx-auto"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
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
