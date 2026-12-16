import { expect as baseExpect } from '@playwright/test'

/** @typedef {import('@playwright/test').Locator} Locator */
/** @typedef {import('@playwright/test').Page} Page */

/**
 * Normalizes innerText whitespace for reliable key/value comparisons.
 * @param {string} value
 */
function normalizeText(value) {
  return value.replace(/\s+/g, ' ').trim()
}

/**
 * Matches a normalized string against a string (substring) or RegExp.
 * @param {string} actual
 * @param {string | RegExp} expected
 */
function matchesExpected(actual, expected) {
  return expected instanceof RegExp
    ? expected.test(actual)
    : actual.includes(expected)
}

/**
 * Custom Playwright matcher for asserting GOV.UK summary list (<dl>) key/value pairs.
 * Accepts either a <dl> Locator or a Page (defaulting to main's <dl>).
 *
 * @param {Locator | Page} target
 * @param {Record<string, string | RegExp>} expectedEntries
 */
export async function toHaveSummaryListData(target, expectedEntries) {
  const summaryList =
    typeof target.goto === 'function'
      ? target.getByRole('main').locator('dl')
      : target
  try {
    await baseExpect(async () => {
      await baseExpect(summaryList).toBeVisible()

      const rows = summaryList.locator('.govuk-summary-list__row')
      const rowCount = await rows.count()
      const actualMap = new Map()

      for (let i = 0; i < rowCount; i++) {
        const row = rows.nth(i)
        const key = normalizeText(await row.locator('dt').innerText())
        const value = normalizeText(
          await row.locator('.govuk-summary-list__value').innerText()
        )
        actualMap.set(key, value)
      }

      for (const [expectedKey, expectedValue] of Object.entries(
        expectedEntries
      )) {
        const actualValue = actualMap.get(expectedKey)
        baseExpect(
          actualValue,
          `Missing summary list key "${expectedKey}". Found keys: ${[...actualMap.keys()].join(', ')}`
        ).toBeDefined()
        baseExpect(
          matchesExpected(actualValue, expectedValue),
          `Summary list "${expectedKey}": expected "${actualValue}" to match ${expectedValue}`
        ).toBe(true)
      }
    }).toPass()

    return {
      pass: true,
      message: () => 'Summary list matched expected entries'
    }
  } catch (error) {
    return {
      pass: false,
      message: () => (error instanceof Error ? error.message : String(error))
    }
  }
}
