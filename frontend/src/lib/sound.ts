export type Sfx = "correct" | "wrong" | "complete" | "heart-lost" | "tap" | "goal" | "failed";

const NAMES: Sfx[] = ["correct", "wrong", "complete", "heart-lost", "tap", "goal", "failed"];

let enabled = true;
let ctx: AudioContext | null = null;
let loading: Promise<void> | null = null;
const buffers = new Map<Sfx, AudioBuffer>();

export const setSoundEnabled = (value: boolean) => { enabled = value; };

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC({ latencyHint: "interactive" });
  }
  return ctx;
}

/** Decode every sound once. Safe to call repeatedly. Missing files are skipped silently. */
export function preloadSfx(): Promise<void> {
  const c = getCtx();
  if (!c) return Promise.resolve();

  // Browsers keep the context suspended until a user gesture: resume on the first one.
  const unlock = () => { if (c.state === "suspended") void c.resume(); };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });

  loading ??= Promise.all(
    NAMES.map(async (name) => {
      try {
        const res = await fetch(`/sounds/${name}.mp3`);
        if (!res.ok) return;
        buffers.set(name, await c.decodeAudioData(await res.arrayBuffer()));
      } catch {
        /* missing or undecodable file: stay silent */
      }
    }),
  ).then(() => undefined);
  return loading;
}

export function playSfx(name: Sfx) {
  if (!enabled) return;
  const c = getCtx();
  const buffer = buffers.get(name);
  if (!c || !buffer) return;
  if (c.state === "suspended") void c.resume();
  const source = c.createBufferSource();
  source.buffer = buffer;
  source.connect(c.destination);
  source.start(0); // each play is its own source, so rapid taps overlap instead of cutting off
}