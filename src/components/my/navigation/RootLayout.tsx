import { HeadContent, Outlet } from "@tanstack/react-router";

import { Footer } from "@/components/my/navigation/Footer";
import { Header } from "@/components/my/navigation/Header";

/** 全画面の枠。ヘッダーとフッターで中身を挟み、フッターを画面の下に置く */
export function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <HeadContent />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
