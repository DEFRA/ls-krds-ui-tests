import { expect as baseExpect } from '@playwright/test'

/** @typedef {import('@playwright/test').Locator} Locator */

/**
 * Normalizes innerText whitespace for reliable cell/header comparisons.
 * @param {string} value
 */
function normalizeText(value) {
  return value.replace(/\s+/g, ' ').trim()
}

/**
 * Matches a normalized cell/header string against a string (substring) or RegExp.
 * @param {string} actual
 * @param {string | RegExp} expected
 */
function matchesExpected(actual, expected) {
  return expected instanceof RegExp
    ? expected.test(actual)
    : actual.includes(expected)
}

/**
 * Custom Playwright matcher for asserting GOV.UK / HTML table headers and rows.
 *
 * @param {Locator} table
 * @param {{ headers?: Array<string | RegExp>, rows: Array<Array<string | RegExp>> }} expected
 */
export async function toHaveTableData(table, expected) {
  const { headers, rows } = expected

  try {
    await baseExpect(async () => {
      await baseExpect(table).toBeVisible()

      if (headers) {
        const actualHeaders = (
          await table.locator('thead th').allInnerTexts()
        ).map(normalizeText)
        baseExpect(actualHeaders.length).toBeGreaterThanOrEqual(headers.length)

        for (const [colIndex, expectedHeader] of headers.entries()) {
          baseExpect(
            matchesExpected(actualHeaders[colIndex], expectedHeader),
            `Header column ${colIndex}: expected "${actualHeaders[colIndex]}" to match ${expectedHeader}`
          ).toBe(true)
        }
      }

      const bodyRows = table.locator('tbody tr')
      const actualRowCount = await bodyRows.count()
      baseExpect(
        actualRowCount,
        `Expected ${rows.length} table rows, found ${actualRowCount}`
      ).toBe(rows.length)

      for (const [rowIndex, expectedRow] of rows.entries()) {
        const actualCells = (
          await bodyRows.nth(rowIndex).locator('th, td').allInnerTexts()
        ).map(normalizeText)

        baseExpect(actualCells.length).toBeGreaterThanOrEqual(
          expectedRow.length
        )

        for (const [colIndex, expectedCell] of expectedRow.entries()) {
          baseExpect(
            matchesExpected(actualCells[colIndex], expectedCell),
            `Row ${rowIndex}, column ${colIndex}: expected "${actualCells[colIndex]}" to match ${expectedCell}`
          ).toBe(true)
        }
      }
    }).toPass()

    return {
      pass: true,
      message: () => 'Table matched expected headers and rows'
    }
  } catch (error) {
    return {
      pass: false,
      message: () => (error instanceof Error ? error.message : String(error))
    }
  }
}
