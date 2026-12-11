import { test, expect } from '@playwright/test'

test.describe('ls-krds-ui smoke checks', () => {
  test('should return 200 success from /health', async ({ request }) => {
    const response = await request.get('/health')
    expect(response.status()).toBe(200)
    await expect(response.json()).resolves.toMatchObject({ message: 'success' })
  })

  test('should render the service home page', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)
    await expect(page.locator('body')).toBeVisible()
  })
})
