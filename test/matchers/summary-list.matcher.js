import { expect as baseExpect } from '@playwright/test'

/** @typedef {import('@playwright/test').Locator} Locator */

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
 *
 * @param {Locator} summaryList
 * @param {Record<string, string | RegExp>} expectedEntries
 */
export async function toHaveSummaryListData(summaryList, expectedEntries) {
  try {
    await baseExpect(async () => {
      await baseExpect(summaryList).toBeVisible()

      const rows = summaryList.locator('.govuk-summary-list__row')
      const rowCount = await rows.count()
      const actualMap = new Map()

      for (let i = 0; i < rowCount; i++) {
        const row = rows.nth(i)
        const key = normalizeText(await row.locator('dt').innerText())
        const value = normalizeText(await row.locator('dd').innerText())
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
