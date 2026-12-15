import { HeadContent, Outlet } from "@tanstack/react-router";

import { Header } from "@/components/my/navigation/Header";
import { SampleInfo } from "@/components/my/overlay/SampleInfo";

/** 全画面の枠。上にヘッダーを置き、右下の角にサンプルの案内を追従させる */
export function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <HeadContent />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <SampleInfo />
    </div>
  );
}
