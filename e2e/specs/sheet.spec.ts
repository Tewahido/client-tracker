import { expect, test } from '../fixtures'

test.describe('on phones', () => {
  test.skip(({ isMobile }) => !isMobile, 'bottom sheets are a phone layout')

  test.beforeEach(async ({ app, loanForm }) => {
    await app.goto('home')
    await app.openNewLoan()
    await loanForm.create({ person: 'Sipho Dlamini', amount: '1500' })
  })

  test('swiping the loan sheet down closes it; a short pull springs back', async ({ loanDetail }) => {
    await expect(loanDetail.root).toBeVisible()

    await loanDetail.swipeDown(40)
    await expect(loanDetail.root).toBeVisible()

    await loanDetail.swipeDown(220)
    await expect(loanDetail.root).toBeHidden()
  })

  test('closing a sheet on top leaves the one underneath open, even with a hurried tap that slides', async ({ loanDetail, payment }) => {
    await loanDetail.recordPayment()
    await expect(payment.root).toBeVisible()

    await payment.closeWithSlide(26)
    await expect(payment.root).toBeHidden()
    await expect(loanDetail.root).toBeVisible()
  })
})

test.describe('on wider screens', () => {
  test.skip(({ isMobile }) => !!isMobile, 'dialogs are centred, not sheets')

  test('dragging a dialog does not close it', async ({ app, loanForm, loanDetail }) => {
    await app.goto('home')
    await app.openNewLoan()
    await loanForm.create({ person: 'Sipho Dlamini', amount: '1500' })

    await loanDetail.swipeDown(220)
    await expect(loanDetail.root).toBeVisible()
  })
})
