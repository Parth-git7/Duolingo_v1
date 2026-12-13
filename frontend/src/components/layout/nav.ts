import type { IconName } from "@/components/ui/Icon";

export interface NavItem {
  href: string;
  label: string;
  iconName: IconName;
}

export const NAV: readonly NavItem[] = [
  { href: "/learn", label: "Learn", iconName: "home" },
  { href: "/leaderboard", label: "Leaderboard", iconName: "trophy" },
  { href: "/profile", label: "Profile", iconName: "profile" },
  { href: "/shop", label: "Shop", iconName: "shop" },
  { href: "/settings", label: "Settings", iconName: "settings-gear" },
];