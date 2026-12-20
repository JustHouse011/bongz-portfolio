export interface IntroClock { time: number; pointerX: number; pointerY: number; }
export const smooth = (time: number, start: number, end: number) => {
  const x = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return x * x * (3 - 2 * x);
};
export function environmentOpacity(time: number) { return smooth(time, .05, .7) * (1 - smooth(time, 3.3, 4.65)); }
