"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { NAV } from "./nav";

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t-2 border-line bg-surface px-2 py-2 lg:hidden">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-label={item.label}
          className={cn(
            "rounded-duo border-2 px-4 py-1.5 text-2xl",
            pathname.startsWith(item.href) ? "border-macaw bg-macaw/10" : "border-transparent",
          )}
        >
          {item.icon}
        </Link>
      ))}
    </nav>
  );
}