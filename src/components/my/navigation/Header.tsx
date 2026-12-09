import { Link } from "@tanstack/react-router";

import { SpreadLink } from "@/components/my/action/SpreadLink";

export function Header() {
  return (
    <header className="border-b-2 border-border bg-block-yellow">
      <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-6 py-5 md:px-10">
        <Link to="/" className="font-en text-2xl tracking-wide uppercase">
          Jammy Studio
        </Link>
        <nav
          aria-label="メイン"
          className="flex items-center gap-6 text-sm font-bold"
        >
          <SpreadLink to="/jammies">ジャミー</SpreadLink>
          <SpreadLink to="/works">作品</SpreadLink>
        </nav>
      </div>
    </header>
  );
}
