import { useEffect } from "react";
import { useMe } from "./queries";

/** Mirrors the saved dark_mode setting onto <html class="dark">. */
export function useThemeSync() {
  const dark = useMe().data?.dark_mode;
  useEffect(() => {
    document.documentElement.classList.toggle("dark", !!dark);
  }, [dark]);
}