import { test as base } from '@playwright/test'
import { AuthJourney } from '../helpers/auth-journey.js'
import { AccessJourney } from '../helpers/access-journey.js'
import { DelegateJourney } from '../helpers/delegate-journey.js'

export { expect } from './expect.js'

/**
 * @typedef {{
 *   authJourney: AuthJourney,
 *   accessJourney: AccessJourney,
 *   delegateJourney: DelegateJourney
 * }} JourneyFixtures
 */

/** @type {import('@playwright/test').TestType<import('@playwright/test').PlaywrightTestArgs & import('@playwright/test').PlaywrightTestOptions & JourneyFixtures, import('@playwright/test').PlaywrightWorkerArgs & import('@playwright/test').PlaywrightWorkerOptions>} */
export const test = base.extend({
  authJourney: async ({ page }, use) => {
    await use(new AuthJourney(page))
  },
  accessJourney: async ({ page }, use) => {
    await use(new AccessJourney(page))
  },
  delegateJourney: async ({ page }, use) => {
    await use(new DelegateJourney(page))
  }
})
