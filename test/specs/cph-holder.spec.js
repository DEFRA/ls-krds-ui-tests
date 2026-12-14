import { randomUUID } from 'node:crypto'
import { test, expect } from '../fixtures/base.fixture.js'

// Seeded in test/data/seed.sql -> holding 15/001/0001 (Meadow View Farm).
const CPH_HOLDER = {
  email: 'cph-holder@example.com',
  firstName: 'Sam',
  lastName: 'Holder'
}

const MULTI_HOLDING_CPH_HOLDER = {
  email: 'multi-holder@example.com',
  firstName: 'Pat',
  lastName: 'Green'
}

const USER_WITHOUT_HOLDINGS = {
  email: 'individual@example.com',
  firstName: 'Ivy',
  lastName: 'Individual'
}

test.describe('LKPR-391: Confirm CPH Holder access at sign-in', () => {
  test('should confirm CPH holder access on first sign-in and show holdings on business overview (AC1)', async ({
    authJourney,
    accessJourney
  }) => {
    await authJourney.signInAs(CPH_HOLDER)

    await expect(accessJourney.accessConfirmedHeading).toBeVisible()
    await expect(accessJourney.accessConfirmedDetails).toContainText(
      'for Mr Sam Holder'
    )
    await expect(accessJourney.accessConfirmedSummary).toHaveSummaryListData({
      Holdings: '15/001/0001 Meadow View Farm',
      'Your role': 'CPH holder'
    })

    await accessJourney.continueButton.click()

    await expect(accessJourney.businessOverviewCaption).toBeVisible()
    await expect(accessJourney).toHaveHoldings([
      {
        cphNumber: '15/001/0001',
        name: 'Meadow View Farm',
        role: 'CPH holder'
      }
    ])
  })

  test('should skip confirmation and land on business overview on repeat sign-in (AC1)', async ({
    authJourney,
    accessJourney
  }) => {
    // Reuse the same userId across both sign-ins so the second is treated as returning.
    const cphHolder = { ...CPH_HOLDER, userId: randomUUID() }

    await authJourney.signInAs(cphHolder)
    await expect(accessJourney.accessConfirmedHeading).toBeVisible()
    await authJourney.signOut()
    await expect(authJourney.signedOutHeading).toBeVisible()

    await authJourney.signInAs(cphHolder)
    await expect(accessJourney.businessOverviewCaption).toBeVisible()
    await expect(accessJourney).toHaveHoldings([
      {
        cphNumber: '15/001/0001',
        name: 'Meadow View Farm',
        role: 'CPH holder'
      }
    ])
  })

  test('should match SAM holder email case-insensitively at sign-in (AC1)', async ({
    authJourney,
    accessJourney
  }) => {
    await authJourney.signInAs({
      ...CPH_HOLDER,
      email: 'CPH-Holder@EXAMPLE.COM'
    })

    await expect(accessJourney.accessConfirmedHeading).toBeVisible()
    await expect(accessJourney.accessConfirmedDetails).toContainText(
      '15/001/0001 Meadow View Farm'
    )
  })

  test('should grant access to all matched holdings when email is CPH holder for multiple holdings (AC1)', async ({
    authJourney,
    accessJourney
  }) => {
    await authJourney.signInAs(MULTI_HOLDING_CPH_HOLDER)

    await expect(accessJourney.accessConfirmedHeading).toBeVisible()
    await expect(accessJourney.accessConfirmedDetails).toContainText(
      'for Ms Pat Green'
    )
    await expect(accessJourney.accessConfirmedSummary).toHaveSummaryListData({
      Holdings: '15/002/0001 Oakwood Farm 15/002/0002 Riverbank Farm',
      'Your role': 'CPH holder'
    })

    await accessJourney.continueButton.click()

    await expect(accessJourney.businessOverviewCaption).toBeVisible()
    await expect(accessJourney).toHaveHoldings([
      {
        cphNumber: '15/002/0001',
        name: 'Oakwood Farm',
        role: 'CPH holder'
      },
      {
        cphNumber: '15/002/0002',
        name: 'Riverbank Farm',
        role: 'CPH holder'
      }
    ])
  })

  test('should show no-access page when signed-in email has no matching SAM holder record (AC2)', async ({
    authJourney,
    accessJourney
  }) => {
    await authJourney.signInAs(USER_WITHOUT_HOLDINGS)

    await expect(accessJourney.noAccessHeading).toBeVisible()
    await expect(accessJourney.noAccessExplanation).toContainText(
      USER_WITHOUT_HOLDINGS.email
    )
  })

  test('should require sign-in again after sign-out', async ({
    authJourney,
    accessJourney
  }) => {
    const cphHolder = { ...CPH_HOLDER, userId: randomUUID() }

    await authJourney.signInAs(cphHolder)
    await accessJourney.continueButton.click()
    await expect(accessJourney.businessHoldingsTable).toBeVisible()

    await authJourney.signOut()
    await expect(authJourney.signedOutHeading).toBeVisible()

    await authJourney.signInAgainLink.click()
    await authJourney.completeStubSignIn(cphHolder.email)

    await expect(accessJourney.businessOverviewCaption).toBeVisible()
    await expect(accessJourney).toHaveHoldings([
      {
        cphNumber: '15/001/0001',
        name: 'Meadow View Farm',
        role: 'CPH holder'
      }
    ])
  })
})
