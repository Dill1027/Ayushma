import 'dotenv/config'
import { test, expect } from '@playwright/test'
test.use({ channel: process.env.CI ? undefined : 'chrome' })
test('clinic screens, navigation, tabs and dialogs fit all target widths', async ({ page }) => {
  test.setTimeout(180000)
  page.setDefaultTimeout(5000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const widths = [320, 375, 390, 768, 1024, 1440, 1920]
  const fit = async (name: string) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 600 ? 760 : 900 })
      const overflow = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            'html,dialog[open],article,.panel,.entry,.bar,.grid,footer,.tabs,nav.mobile',
          ),
        )
          .filter((n) => n.scrollWidth > n.clientWidth + 1)
          .map((n) => n.tagName + '.' + n.className),
      )
      if (overflow.length) errors.push(name + ' ' + width + ' ' + overflow)
      if (process.env.UI_SHOTS && [320, 1440].includes(width))
        await page.screenshot({ path: '.local/' + name + width + '.png' })
    }
  }
  await page.goto('http://127.0.0.1:' + process.env.PORT)
  await page.locator('[name=email]').waitFor()
  await fit('Login')
  await page.locator('[name=email]').fill(process.env.DOCTOR_EMAIL!)
  await page.locator('[name=password]').fill(process.env.DOCTOR_PASSWORD!)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.locator('aside nav').waitFor()
  const pages = await page.locator('aside nav button').allTextContents()
  for (const name of pages) {
    await page.getByTitle(name, { exact: true }).click()
    await expect(page.locator('article h1')).toHaveText(name)
    const tabs = await page.locator('.tabs button').allTextContents()
    for (const tab of tabs.length ? tabs : [name]) {
      if (tabs.length) await page.locator('.tabs').getByText(tab, { exact: true }).click()
      await fit(tab)
      if (name === 'Reports') {
        const report = page.getByRole('combobox', { name: 'Report', exact: true })
        for (const r of await report.locator('option').allTextContents()) {
          await report.selectOption({ label: r })
          await fit('Report-' + r)
        }
        await report.selectOption('Financial summary')
        await page.getByLabel('Period', { exact: true }).selectOption('Custom')
        await page.getByLabel('From', { exact: true }).fill('2099-01-01')
        await expect(page.getByText('Download PDF', { exact: true })).toBeDisabled()
      }
      if (name === 'Appointments') {
        await page.getByText('Month', { exact: true }).click()
        await fit('Calendar')
        await page.getByLabel('Calendar date').fill('2031-02-17')
        await page.getByText('New appointment', { exact: true }).click()
        await expect(page.locator('dialog input[type=date]').first()).toHaveValue('2031-02-17')
        await page.keyboard.press('Escape')
        await page.getByText('Upcoming', { exact: true }).click()
      }
      const add = page.locator('article').getByRole('button', { name: /^(New |Edit clinic)/ })
      if (await add.count()) {
        await add.first().click()
        await page.locator('dialog form').waitFor()
        await fit('New' + tab)
        await page.getByLabel('Close', { exact: true }).click()
      }
      const record = page.locator('article .entry').first()
      if (await record.count()) {
        await record.click()
        await page.locator('dialog .printhead').waitFor()
        await fit('View' + tab)
        await page.getByLabel('Close', { exact: true }).click()
      }
    }
  }
  await page.getByLabel('Collapse menu').click()
  await expect(page.getByLabel('Expand menu')).toBeVisible()
  await page.setViewportSize({ width: 320, height: 700 })
  await page.getByText('More', { exact: true }).click()
  await page.getByTitle('Treatments').click()
  await expect(page.locator('article h1')).toHaveText('Treatments')
  expect(errors).toEqual([])
})
