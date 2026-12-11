import { readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8"));

/** アプリのファイルを集める。mermaid のように、遅れて読み込むパッケージは数えない */
function collect(key, files = new Set()) {
  const { file, imports = [], dynamicImports = [] } = manifest[key];
  if (files.has(file)) return files;
  files.add(file);
  const isApp = (dynamicKey) => !dynamicKey.includes("node_modules/");
  for (const next of [...imports, ...dynamicImports.filter(isApp)])
    collect(next, files);
  return files;
}

export default [
  {
    name: "アプリの JavaScript（遅れて読み込むパッケージを除く）",
    path: [...collect("index.html")]
      .filter((file) => file.endsWith(".js"))
      .map((file) => `dist/${file}`),
    limit: "200 KB",
    gzip: true,
  },
];
