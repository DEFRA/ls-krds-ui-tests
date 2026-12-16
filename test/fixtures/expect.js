import { expect as baseExpect } from '@playwright/test'
import { toHaveTableData } from '../matchers/table.matcher.js'
import { toHaveSummaryListData } from '../matchers/summary-list.matcher.js'
import { toHaveHoldings } from '../helpers/access-journey.js'

export const expect = baseExpect.extend({
  toHaveTableData,
  toHaveSummaryListData,
  toHaveHoldings
})
