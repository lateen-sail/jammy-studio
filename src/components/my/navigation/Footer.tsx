/** 提案がサンプルであることと、作品の保存の扱いを、全画面で知らせる（NFR-012） */
export function Footer() {
  return (
    <footer className="bg-block-black text-block-black-foreground">
      <div className="mx-auto flex max-w-content px-6 py-8 text-sm md:px-10">
        <p>
          ジャミーの提案は、あらかじめ用意したダミーのサンプルです。書いたアイデアは提案に反映されません。作品はこのブラウザにだけ保存し、外部には送りません。
        </p>
      </div>
    </footer>
  );
}
