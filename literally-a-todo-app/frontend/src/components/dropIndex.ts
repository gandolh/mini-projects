const ROW_HEIGHT = 36;

export function dropIndex(from: number, movementY: number, count: number, rowHeight = ROW_HEIGHT): number | null {
  const steps = Math.round(movementY / rowHeight);
  const to = Math.min(Math.max(from + steps, 0), count - 1);
  return to === from ? null : to;
}
