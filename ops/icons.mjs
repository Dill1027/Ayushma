import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
const source = await readFile('frontend/public/ayushma.jpg', 'base64')
const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' })
try {
  const page = await browser.newPage()
  for (const size of [192, 512]) {
    await page.setViewportSize({ width: size, height: size })
    await page.setContent(
      `<style>body{margin:0;overflow:hidden;background:white}img{position:absolute;left:-25%;top:-10%;width:147%;height:auto}</style><img alt="" src="data:image/jpeg;base64,${source}">`,
    )
    await page.locator('img').evaluate((img) => img.decode())
    await page.screenshot({ path: 'frontend/public/ayushma-' + size + '.png' })
  }
} finally {
  await browser.close()
}
