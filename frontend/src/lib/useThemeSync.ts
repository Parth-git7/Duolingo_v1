import { useEffect } from "react";
import { useMe } from "./queries";
import { preloadSfx, setSoundEnabled } from "./sound";

/** Mirrors saved preferences (dark mode, sound) onto the page. */
export function useThemeSync() {
  const me = useMe().data;
  const dark = me?.dark_mode;
  const sound = me?.sound_on;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", !!dark);
  }, [dark]);

  useEffect(() => {
    if (sound !== undefined) setSoundEnabled(sound);
  }, [sound]);

  useEffect(() => {
    void preloadSfx();
  }, []);
}