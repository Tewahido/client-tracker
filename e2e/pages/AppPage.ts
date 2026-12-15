import type { Locator, Page } from '@playwright/test'

type Route = 'home' | 'loans' | 'people' | 'settings'

/** Things available on every screen: routing, the New loan button, the page heading and toasts. */
export class AppPage {
  /** The visible "New loan" control: sidebar button on desktop, floating button on phones. */
  readonly newLoanButton

  constructor(readonly page: Page) {
    this.newLoanButton = page.getByRole('button', { name: 'New loan' }).locator('visible=true').first()
  }

  async goto(route: Route = 'home') {
    await this.page.goto(`/#${route}`)
  }

  /** Pretend today is `date` (YYYY-MM-DD, mid-morning in Johannesburg). Call before goto(). */
  async setToday(date: string) {
    await this.page.clock.setFixedTime(new Date(`${date}T10:00:00+02:00`))
  }

  async reload() {
    await this.page.reload()
  }

  heading(name: string) {
    return this.page.getByRole('heading', { level: 1, name })
  }

  /** The phone's top bar (brand, organisation and bell); hidden on desktop. */
  get topBar() {
    return this.page.getByRole('banner')
  }

  /** The phone's bottom tab bar (the visible "Main" navigation); hidden on desktop. */
  get tabBar() {
    return this.page.getByRole('navigation', { name: 'Main' }).locator('visible=true')
  }

  /** How see-through a bar's background is (1 = solid) and its space above its contents, in px. */
  async barLook(bar: Locator): Promise<{ opacity: number; paddingTop: number }> {
    return bar.evaluate((el) => {
      const style = getComputedStyle(el)
      // Chrome reports colours as e.g. "oklab(0.97 0 -0.01 / 0.75)" or "rgba(1, 2, 3, 0.75)"; no alpha means solid.
      const color = style.backgroundColor
      const alpha = color.match(/\/\s*([\d.]+)\s*\)$/) ?? color.match(/^rgba\([^)]*,\s*([\d.]+)\s*\)$/)
      return { opacity: alpha ? Number(alpha[1]) : 1, paddingTop: parseFloat(style.paddingTop) }
    })
  }

  async openNewLoan() {
    await this.newLoanButton.click()
  }

  /** The page itself (the <html> element), for page-wide styles such as touch-action. */
  get document() {
    return this.page.locator('html')
  }

  /** The viewport meta tag's settings, e.g. "width=device-width, initial-scale=1". */
  async viewportSetting(): Promise<string> {
    return (await this.page.locator('meta[name="viewport"]').getAttribute('content')) ?? ''
  }

  /** The Home screen's summary card ("Out with people right now"). */
  get summaryCard() {
    return this.page.getByRole('region', { name: 'Summary' })
  }

  /**
   * Whether a rounded card's glows sit in a masked layer that clips them to its corners
   * (iPhone Safari otherwise shows blurred glows as grey squares poking out of the corner).
   */
  async glowsClipped(card: Locator): Promise<boolean> {
    return card.evaluate((el) => {
      const layer = el.querySelector(':scope > [data-decorations]')
      if (!layer) return false
      const style = getComputedStyle(layer)
      const mask = style.maskImage || style.getPropertyValue('-webkit-mask-image')
      return style.overflow === 'hidden' && mask !== 'none' && layer.childElementCount > 0
    })
  }

  /**
   * How far below the top of the screen toasts sit, on phones and on larger screens, as
   * declared (browsers outside iOS resolve env(safe-area-inset-top) to 0, so read the rule).
   */
  async toastTopOffsets(): Promise<{ phone: string; wide: string }> {
    return this.page.locator('[data-sonner-toaster]').first().evaluate((el) => {
      // The declared value: the computed one has env() already replaced (by 0 off iPhone).
      const style = (el as HTMLElement).style
      return { phone: style.getPropertyValue('--mobile-offset-top').trim(), wide: style.getPropertyValue('--offset-top').trim() }
    })
  }

  toast(text: string | RegExp) {
    return this.page.locator('[data-sonner-toast]').filter({ hasText: text })
  }
}
