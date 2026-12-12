"use client";

import { useCallback, useEffect, useState } from "react";

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 800); // some browsers never fire the event
  });
}

export function useSpeech(lang = "es-ES") {
  // null = not known yet (avoids flashing "unsupported" fallbacks during hydration)
  const [supported, setSupported] = useState<boolean | null>(null);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSupported("speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);

  const speak = useCallback(
    async (text: string, slow = false) => {
      if (!("speechSynthesis" in window)) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const voices = await loadVoices();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.voice =
        voices.find((v) => v.lang.replace("_", "-") === lang) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2))) ??
        null;
      u.rate = slow ? 0.55 : 0.9;
      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      synth.speak(u);
    },
    [lang],
  );

  return { speak, speaking, supported };
}