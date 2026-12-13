"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { NAV } from "./nav";

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-3 border-r-2 border-line px-4 py-6 lg:flex">
      <Link href="/learn" className="mb-6 px-3 text-3xl font-black lowercase tracking-tight text-feather">
        duolingo
      </Link>
      {NAV.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-4 rounded-duo border-2 px-3 py-3.5 text-base font-extrabold uppercase tracking-wider",
              active ? "border-macaw bg-macaw/10 text-macaw" : "border-transparent text-ink-soft hover:bg-surface-2",
            )}
          >
            <Icon name={item.iconName} size={30} />
            {item.label}
          </Link>
        );
      })}
    </aside>
  );
}