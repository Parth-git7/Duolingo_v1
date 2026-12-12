export function waitLabel(sec: number) {
  const total = Math.max(1, Math.ceil(sec / 60));
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h ? `${h}h ${m}m` : `${m} min`;
}