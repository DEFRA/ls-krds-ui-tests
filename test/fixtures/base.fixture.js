import { test as base, expect as baseExpect } from '@playwright/test'
import { AuthJourney } from '../helpers/auth-journey.js'
import { AccessJourney, toHaveHoldings } from '../helpers/access-journey.js'
import { toHaveTableData } from '../matchers/table.matcher.js'
import { toHaveSummaryListData } from '../matchers/summary-list.matcher.js'

export const test = base.extend({
  authJourney: async ({ page }, use) => {
    await use(new AuthJourney(page))
  },
  accessJourney: async ({ page }, use) => {
    await use(new AccessJourney(page))
  }
})

export const expect = baseExpect.extend({
  toHaveTableData,
  toHaveSummaryListData,
  toHaveHoldings
})
