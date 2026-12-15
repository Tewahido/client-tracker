import { expect, test } from '../fixtures'

test.describe('on phones', () => {
  test.skip(({ isMobile }) => !isMobile, 'the top and bottom bars are phone layouts')

  test('the top and bottom bars are solid, so the list does not blur through them', async ({ app, loanForm, loanDetail, loans }) => {
    await app.goto('home')
    await app.openNewLoan()
    await loanForm.create({ person: 'Sipho Dlamini', amount: '1500' })
    await loanDetail.close()
    await loans.open()

    // 16px where there's no notch (as here); under a notch it is the notch's height plus 8px.
    expect(await app.barLook(app.topBar)).toEqual({ opacity: 1, paddingTop: 16 })
    expect((await app.barLook(app.tabBar)).opacity).toBe(1)
  })
})
