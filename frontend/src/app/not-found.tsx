import Link from "next/link";
import { Button3D } from "@/components/ui/Button3D";
import { Mascot } from "@/components/ui/Mascot";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-surface px-4 text-center">
      <Mascot pose="thinking" size={140} />
      <h1 className="text-2xl font-extrabold">Page not found</h1>
      <Link href="/learn"><Button3D>Back to path</Button3D></Link>
    </div>
  );
}