"use client";

import { useEffect } from "react";
import { PageError } from "@/components/ui/QueryStates";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return <PageError message="Something went wrong on our side." onRetry={reset} />;
}