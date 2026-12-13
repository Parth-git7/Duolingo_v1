"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { NAV } from "./nav";

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t-2 border-line bg-surface px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden">
      {NAV.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-label={item.label}
            className={cn(
              "flex min-w-[56px] items-center justify-center rounded-duo border-2 px-2 py-2",
              active ? "border-macaw bg-macaw/10 text-macaw" : "border-transparent text-ink-soft",
            )}
          >
            <Icon name={item.iconName} size={32} />
          </Link>
        );
      })}
    </nav>
  );
}