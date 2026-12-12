"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

interface Props {
  src: string;                 // e.g. "/lottie/flame.json"
  loop?: boolean;
  className?: string;          // give it a size, e.g. "h-44 w-44"
  fallback?: React.ReactNode;  // shown while loading, on failure, or with reduced motion
}

export function LottiePlayer({ src, loop = false, className, fallback = null }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFailed(true);
      return;
    }
    let cancelled = false;
    let anim: { destroy: () => void } | undefined;

    import("lottie-web")
      .then(({ default: lottie }) => {
        if (cancelled || !box.current) return;
        const a = lottie.loadAnimation({ container: box.current, renderer: "svg", loop, autoplay: true, path: src });
        a.addEventListener("DOMLoaded", () => !cancelled && setReady(true));
        a.addEventListener("data_failed", () => !cancelled && setFailed(true));
        anim = a;
      })
      .catch(() => !cancelled && setFailed(true));

    return () => {
      cancelled = true;
      anim?.destroy();
    };
  }, [src, loop]);

  return (
    <div className={cn("relative", className)}>
      {(!ready || failed) && <div className="absolute inset-0 flex items-center justify-center">{fallback}</div>}
      {!failed && <div ref={box} className="absolute inset-0" />}
    </div>
  );
}