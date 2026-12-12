import { readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8"));

/** そのファイルと、静的に読み込むファイルを集める。遅れて読み込むもの（mermaid、サンプル、ほかの画面）は数えない */
function collect(key, files = new Set()) {
  const { file, imports = [] } = manifest[key];
  if (files.has(file)) return files;
  files.add(file);
  for (const next of imports) collect(next, files);
  return files;
}

function jsOf(files) {
  return [...files]
    .filter((file) => file.endsWith(".js"))
    .map((file) => `dist/${file}`);
}

const initial = collect("index.html");

/** 分けて読み込む画面。ホームとジャミーの紹介は、初回のファイルに入れている */
const routes = Object.keys(manifest).filter((key) =>
  key.startsWith("src/routes/"),
);

// 画面ごとに、最初に開いたときに読み込む JavaScript を測る
export default [
  {
    name: "初回の JavaScript（ホーム、ジャミーの紹介）",
    path: jsOf(initial),
    limit: "200 KB",
    gzip: true,
  },
  ...routes.map((key) => ({
    name: `初回の JavaScript（${key.replace(/^src\/routes\/|\.tsx.*$/g, "")}）`,
    path: jsOf(collect(key, new Set(initial))),
    limit: "200 KB",
    gzip: true,
  })),
];
