export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <div className="text-7xl">🦉</div>
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <p className="font-bold text-ink-soft">Coming soon</p>
    </div>
  );
}