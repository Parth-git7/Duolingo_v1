"use client";

import { useThemeSync } from "@/lib/useThemeSync";
import { MobileNav } from "./MobileNav";
import { RightRail } from "./RightRail";
import { Sidebar } from "./Sidebar";
import { StatsBar } from "./StatsBar";

export function AppShell({ children }: { children: React.ReactNode }) {
  useThemeSync();
  return (
    <div className="flex min-h-screen items-start">
      <Sidebar />
      <div className="flex min-w-0 flex-1 justify-center gap-8 px-4 lg:px-8">
        <main className="w-full max-w-[600px] pb-28 lg:pb-10">
          {/* visible until the right rail takes over at xl, so tablets keep their stats */}
          <header className="sticky top-0 z-20 -mx-4 flex h-14 items-center bg-surface px-4 xl:hidden">
            <StatsBar className="w-full justify-between" />
          </header>
          {children}
        </main>
        <RightRail />
      </div>
      <MobileNav />
    </div>
  );
}