import { useDragControls, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { useCallback, useSyncExternalStore, type PointerEvent } from 'react'
import { shouldCloseSheet } from '../lib/sheetGesture'

/** Below Tailwind's `sm` breakpoint, dialogs are bottom sheets (see Modal.styles). */
const SHEET_QUERY = '(max-width: 639px)'
/** How far (px) a pull takes the backdrop from fully dimmed to its lightest. */
const FADE_DISTANCE = 300

/** Presses on these never start a drag: they keep working as taps (e.g. the Close button). */
const INTERACTIVE = 'button, a, input, select, textarea'

function subscribe(onChange: () => void) {
  const query = window.matchMedia(SHEET_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const isSheetLayout = () => window.matchMedia(SHEET_QUERY).matches

/**
 * Swipe-down-to-close for a dialog shown as a bottom sheet. Only the element given
 * `startDrag` (the handle and title) begins a drag, so the sheet's body still scrolls.
 * A short pull springs back; a long pull or a real flick closes it, and the backdrop
 * lightens as the sheet is pulled. Off on wider screens, where the dialog is centred.
 */
export function useSwipeToClose(onClose: () => void) {
  const isSheet = useSyncExternalStore(subscribe, isSheetLayout, () => false)
  const controls = useDragControls()
  /** The sheet's vertical offset; also driven by its open/close animations. */
  const y = useMotionValue(0)
  const backdropOpacity = useTransform(y, [0, FADE_DISTANCE], [1, 0.4], { clamp: true })

  const startDrag = useCallback(
    (event: PointerEvent) => {
      if (!isSheet || (event.target as Element).closest(INTERACTIVE)) return
      controls.start(event)
    },
    [controls, isSheet],
  )

  const onDragEnd = useCallback(
    (_: unknown, { offset, velocity }: PanInfo) => {
      if (shouldCloseSheet({ offsetY: offset.y, velocityY: velocity.y })) onClose()
    },
    [onClose],
  )

  const dragProps = isSheet
    ? {
        drag: 'y' as const,
        dragControls: controls,
        dragListener: false,
        // Down only: it stretches freely downwards and springs back unless it closes.
        dragConstraints: { top: 0, bottom: 0 },
        dragElastic: { top: 0, bottom: 1 },
        onDragEnd,
      }
    : {}

  return { isSheet, y, backdropOpacity, startDrag, dragProps }
}
