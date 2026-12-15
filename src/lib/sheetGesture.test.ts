import { describe, expect, it } from 'vitest'
import { shouldCloseSheet } from './sheetGesture'

describe('shouldCloseSheet', () => {
  it('closes after a long pull, however slowly it was let go', () => {
    expect(shouldCloseSheet({ offsetY: 140, velocityY: 0 })).toBe(true)
  })

  it('springs back after a short, slow pull', () => {
    expect(shouldCloseSheet({ offsetY: 60, velocityY: 100 })).toBe(false)
  })

  it('closes on a real downward flick', () => {
    expect(shouldCloseSheet({ offsetY: 40, velocityY: 900 })).toBe(true)
  })

  it('ignores a fast but tiny movement, like a hurried tap on the title', () => {
    expect(shouldCloseSheet({ offsetY: 10, velocityY: 2000 })).toBe(false)
  })

  it('never closes on an upward movement', () => {
    expect(shouldCloseSheet({ offsetY: -150, velocityY: -2000 })).toBe(false)
  })
})
