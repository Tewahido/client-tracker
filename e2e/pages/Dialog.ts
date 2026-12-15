import type { Locator, Page } from '@playwright/test'

/** Base page object for the app's modal dialogs, found by their accessible name (the title). */
export abstract class Dialog {
  readonly root: Locator

  protected constructor(
    protected readonly page: Page,
    title: string,
  ) {
    this.root = page.getByRole('dialog', { name: title })
  }

  async close() {
    await this.root.getByRole('button', { name: 'Close' }).click()
  }

  async press(key: string) {
    await this.page.keyboard.press(key)
  }

  async pressEscape() {
    await this.page.keyboard.press('Escape')
  }

  /** Click the dimmed area outside the dialog (top-left corner is outside on every layout). */
  async clickBackdrop() {
    await this.page.mouse.click(4, 4)
  }

  /** Press inside `from`, drag to the backdrop and release there, like selecting text too far. */
  async dragOutOf(from: Locator) {
    const box = await from.boundingBox()
    if (!box) throw new Error('Element is not visible')
    await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await this.page.mouse.down()
    await this.page.mouse.move(4, 4, { steps: 5 })
    await this.page.mouse.up()
  }

  /**
   * Drag the dialog down by its title, as a finger would swipe a bottom sheet, and let go.
   * Moves in small steps so it reads as a slow pull, not a flick.
   */
  async swipeDown(distance: number) {
    const box = await this.root.getByRole('heading').first().boundingBox()
    if (!box) throw new Error('Dialog title is not visible')
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    await this.page.mouse.move(x, y)
    await this.page.mouse.down()
    await this.page.mouse.move(x, y + distance, { steps: 20 })
    await this.page.waitForTimeout(150) // hold still before letting go, so it isn't a flick
    await this.page.mouse.up()
  }

  /** Press the Close button while sliding the finger a little, as a hurried tap does. */
  async closeWithSlide(distance: number) {
    const button = this.root.getByRole('button', { name: 'Close' })
    // Wait until the sheet has finished sliding in, so the press lands on the button.
    await button.click({ trial: true })
    const box = await button.boundingBox()
    if (!box) throw new Error('Close button is not visible')
    const x = box.x + box.width / 2
    const y = box.y + 2
    await this.page.mouse.move(x, y)
    await this.page.mouse.down()
    await this.page.mouse.move(x, y + distance, { steps: 2 })
    await this.page.mouse.up()
  }

  field(label: string) {
    return this.root.getByLabel(label, { exact: true })
  }

  button(name: string) {
    return this.root.getByRole('button', { name, exact: true })
  }
}
