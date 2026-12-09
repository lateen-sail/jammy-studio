import { HeadContent, Outlet } from "@tanstack/react-router";

/** 全画面の枠。ヘッダーとフッターは #14 で足す */
export function RootLayout() {
  return (
    <>
      <HeadContent />
      <main>
        <Outlet />
      </main>
    </>
  );
}
