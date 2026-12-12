// ChallengeShell.tsx
export function ChallengeShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 py-6">
      <h1 className="text-2xl font-extrabold sm:text-[28px]">{title}</h1>
      {children}
    </section>
  );
}