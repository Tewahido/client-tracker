/** Pull a bottom sheet down this far (px) and let go to close it. */
export const CLOSE_DISTANCE = 100
/** …or flick it down at least this fast (px/s)… */
export const CLOSE_VELOCITY = 500
/** …as long as the flick still travelled this far (px), so a sloppy tap can't close a form. */
export const FLICK_MIN_DISTANCE = 24

/** Whether releasing a bottom sheet after dragging it should close it. Down is positive. */
export function shouldCloseSheet({ offsetY, velocityY }: { offsetY: number; velocityY: number }): boolean {
  const pulled = offsetY > CLOSE_DISTANCE
  const flicked = velocityY > CLOSE_VELOCITY && offsetY > FLICK_MIN_DISTANCE
  return pulled || flicked
}
