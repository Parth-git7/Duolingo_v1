"use client";

import { Button3D } from "@/components/ui/Button3D";
import { Mascot } from "@/components/ui/Mascot";
import { Modal } from "@/components/ui/Modal";

interface Props { open: boolean; onKeep: () => void; onQuit: () => void }

export function QuitModal({ open, onKeep, onQuit }: Props) {
  return (
    <Modal open={open} onClose={onKeep} labelledBy="quit-title">
      <div className="flex flex-col items-center gap-4 text-center">
        <Mascot pose="sad" size={120} />
        <h2 id="quit-title" className="text-2xl font-extrabold">Wait, don&apos;t go!</h2>
        <p className="font-bold text-ink-soft">You&apos;ll lose your progress on this lesson if you quit now.</p>
        <Button3D full autoFocus onClick={onKeep}>Keep learning</Button3D>
        <button type="button" onClick={onQuit} className="text-sm font-extrabold uppercase tracking-wider text-cardinal hover:opacity-80">
          End session
        </button>
      </div>
    </Modal>
  );
}