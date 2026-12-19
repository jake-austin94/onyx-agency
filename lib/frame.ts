// The clips are rendered at 30 fps. Use the centre of the desired frame to
// avoid floating-point errors at frame boundaries on different decoders.
export const FPS = 30;

export function scrollFrame(
  top: number,
  bottom: number,
  viewport: number,
  scroll: number,
  limit: number,
  frames: number,
) {
  const start = Math.max(0, top - viewport);
  const finish = Math.min(limit, bottom - Math.min(80, viewport * 0.1));
  if (finish <= start) return 0;
  const amount = Math.max(0, Math.min(1, (scroll - start) / (finish - start)));
  return Math.round(amount * (frames - 1));
}
