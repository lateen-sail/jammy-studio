/** 次に描いたあとに呼ぶ。requestAnimationFrame は描く前に呼ばれるため、そのあとまで待つ */
function afterNextPaint(callback: () => void) {
  requestAnimationFrame(() => {
    setTimeout(callback, 0);
  });
}

/**
 * 書体の定義を読み込む。定義は大きく、最初の画面の文と絵より先に読むと表示が遅れるため、
 * 画面の絵が出てから読む。届くまでは代わりの書体で表示する
 */
export async function loadFonts() {
  await Promise.allSettled([...document.images].map((image) => image.decode()));
  afterNextPaint(() => void import("@/styles/fonts.css"));
}
