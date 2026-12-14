import { toHaveTableData } from '../matchers/table.matcher.js'

/** @typedef {import('@playwright/test').Page} Page */
/** @typedef {import('@playwright/test').Locator} Locator */

/**
 * Locators and navigation helpers for the US-EXT-01 access & business overview journey
 * (/access-confirmed, /business, /no-access).
 */
export class AccessJourney {
  /**
   * @param {Page} page
   */
  constructor(page) {
    this.page = page
    this.accessConfirmedHeading = page.getByRole('heading', {
      name: 'You are confirmed as the CPH holder'
    })
    this.accessConfirmedDetails = page.getByRole('main')
    this.accessConfirmedSummary = this.accessConfirmedDetails.locator('dl')
    this.continueButton = page.getByRole('button', { name: 'Continue' })

    this.businessOverviewCaption = page
      .getByRole('main')
      .getByText('Business overview')
    this.businessHoldingsTable = page.getByRole('table', {
      name: 'Holdings you are the CPH holder for'
    })

    this.noAccessHeading = page.getByRole('heading', {
      name: 'You cannot use this service with this email address'
    })
    this.noAccessExplanation = page.getByText(
      /We could not find a CPH holder record that matches/
    )
  }
}

/**
 * Custom Playwright matcher for asserting AccessJourney's business holdings table.
 *
 * @param {{ businessHoldingsTable: Locator }} accessJourney
 * @param {Array<{ cphNumber: string | RegExp, name: string | RegExp, role: string | RegExp }>} holdings
 */
export async function toHaveHoldings(accessJourney, holdings) {
  return toHaveTableData(accessJourney.businessHoldingsTable, {
    headers: ['CPH number', 'Name and address', 'Your role'],
    rows: holdings.map((h) => [h.cphNumber, h.name, h.role])
  })
}
