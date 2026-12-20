import 'dotenv/config'
import { test, expect } from '@playwright/test'
test.use({ channel: process.env.CI ? undefined : 'chrome' })
test('doctor workflow and responsive navigation', async ({ page }) => {
  test.setTimeout(90000)
  page.setDefaultTimeout(4000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://127.0.0.1:' + process.env.PORT)
  await page.locator('[name=email]').fill(process.env.DOCTOR_EMAIL!)
  await page.locator('[name=password]').fill(process.env.DOCTOR_PASSWORD!)
  await page.screenshot({ path: 'test-results/login.png' })
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      String(width),
    ).toBeLessThanOrEqual(width)
    if ([375, 1440].includes(width))
      await page.screenshot({ path: 'test-results/home' + width + '.png' })
  }
  await page.getByText('Register patient').click()
  const name = 'Example ' + Date.now()
  await page.getByLabel('Name *', { exact: true }).fill(name)
  await page.getByText('Save patient').click()
  await expect(page.locator('dialog')).toContainText(name)
  await page.getByText('+ Visit', { exact: true }).click()
  await page.getByLabel('Complaint *').fill('Test')
  await page.getByLabel('Prakriti').fill('Test assessment')
  await page.getByText('Save visit').click()
  await expect(page.locator('dialog')).toContainText('Test assessment')
  await page.getByLabel('Close', { exact: true }).click()
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true }).click({ timeout: 4000 })
  const dialog = page.locator('dialog')
  const field = (name: string) => dialog.getByLabel(name).first()
  page.on('dialog', (d) => d.accept())
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text())
  })
  await page.getByTitle('Billing & Payments').click()
  await button('New invoice')
  await field('Patient *').selectOption({ index: 1 })
  await button('Add item')
  await field('Name').fill('Example treatment')
  await field('Price').fill('350')
  await field('Status').selectOption('Final')
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await dialog.evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(1)
  }
  await button('Save invoice')
  await expect(dialog).toContainText('Unpaid')
  const pdf = page.waitForEvent('download', { timeout: 10000 })
  await button('Download PDF')
  expect((await pdf).suggestedFilename()).toContain('pdf')
  await button('+ Payment')
  await field('Amount *').fill('100')
  await button('Save payment')
  await expect(dialog).toContainText('100')
  await button('Close')
  await page.getByTitle('Medicine Inventory').click()
  await button('New medicine')
  await field('Name *').fill('Example medicine')
  await field('Unit *').selectOption('Bottles')
  await field('Price *').fill('30')
  await page.setViewportSize({ width: 320, height: 700 })
  expect(await dialog.evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(1)
  await button('Save medicine')
  await expect(dialog).not.toBeVisible()
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.getByTitle('Reports').click()
  const download = page.waitForEvent('download', { timeout: 5000 })
  await page.getByText('Excel', { exact: true }).click()
  expect((await download).suggestedFilename()).toContain('xlsx')
  await page.pdf({ path: 'test-results/report.pdf', format: 'A4' })
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      'reports ' + width,
    ).toBeLessThanOrEqual(width)
  }
  expect(errors).toEqual([])
})
