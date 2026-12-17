import { test as base } from '@playwright/test'
import { AuthJourney } from '../helpers/auth-journey.js'
import { AccessJourney } from '../helpers/access-journey.js'
import { DelegateJourney } from '../helpers/delegate-journey.js'
import { KrdsApiHelper } from '../helpers/krds-api.js'

export { expect } from './expect.js'

/**
 * @typedef {{
 *   authJourney: AuthJourney,
 *   accessJourney: AccessJourney,
 *   delegateJourney: DelegateJourney,
 *   krdsApi: KrdsApiHelper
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
  },
  krdsApi: async ({ playwright }, use) => {
    const baseURL = (
      process.env.KRDS_BASE_URL || 'http://localhost:5555'
    ).replace(/\/$/, '')
    const clientId = process.env.KRDS_CLIENT_ID || 'ls-krds-ui'
    const clientSecret = process.env.KRDS_CLIENT_SECRET || 'test-secret'
    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString(
      'base64'
    )

    const apiContext = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: {
        authorization: `Basic ${credentials}`
      }
    })

    try {
      await use(new KrdsApiHelper(apiContext))
    } finally {
      await apiContext.dispose()
    }
  }
})
