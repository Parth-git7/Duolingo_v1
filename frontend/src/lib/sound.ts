export type Sfx = "correct" | "wrong" | "complete" | "heart-lost" | "tap" | "goal" | "failed";

let enabled = true;
const cache = new Map<Sfx, HTMLAudioElement>();

export const setSoundEnabled = (value: boolean) => { enabled = value; };

export function playSfx(name: Sfx) {
  if (!enabled || typeof window === "undefined") return;
  let audio = cache.get(name);
  if (!audio) {
    audio = new Audio(`/sounds/${name}.mp3`);
    audio.preload = "auto";
    cache.set(name, audio);
  }
  audio.currentTime = 0;
  audio.play().catch(() => {}); // autoplay policy or missing file: stay silent
}