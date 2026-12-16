import { randomUUID } from 'node:crypto'
import { test, expect } from '../fixtures/base.fixture.js'
import { CPH_HOLDER, MULTI_HOLDING_CPH_HOLDER } from '../data/test-users.js'

function uniqueDelegate(firstName, lastName) {
  return {
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}-${randomUUID().slice(0, 8)}@example.com`
  }
}

test.describe('LKPR-394: Appoint a Delegate', () => {
  test('single-holding CPH holder invites a delegate to manage their holding (AC1)', async ({
    authJourney,
    accessJourney,
    delegateJourney
  }) => {
    const delegate = uniqueDelegate('Alex', 'Helper')
    const name = `${delegate.firstName} ${delegate.lastName}`

    await authJourney.signInAs(CPH_HOLDER)
    await accessJourney.continueButton.click()

    await delegateJourney.addPerson({
      name,
      email: delegate.email,
      holdings: CPH_HOLDER.holdings
    })

    await delegateJourney.assertInvitationSent({
      name,
      email: delegate.email,
      businessName: CPH_HOLDER.businessName,
      holdings: CPH_HOLDER.holdings
    })

    await delegateJourney.goBackToPeopleWithAccess()
    await expect(delegateJourney.invitationsTable).toHaveTableData({
      headers: ['Name', 'Role', 'Holdings', 'Invitation', 'Status'],
      rows: [
        [
          `${name} ${delegate.email}`,
          'Delegate',
          CPH_HOLDER.holdings[0].cphNumber,
          /^Sent /,
          'Invited'
        ]
      ]
    })
  })

  test('multi-holding CPH holder invites a delegate to manage selected holdings (AC2)', async ({
    page,
    authJourney,
    accessJourney,
    delegateJourney
  }) => {
    const delegate = uniqueDelegate('Priya', 'Patel')

    const delegateName = `${delegate.firstName} ${delegate.lastName}`
    const [oakwood, riverbank] = MULTI_HOLDING_CPH_HOLDER.holdings

    await authJourney.signInAs(MULTI_HOLDING_CPH_HOLDER)
    await accessJourney.continueButton.click()

    await delegateJourney.addPerson({
      name: delegateName,
      email: delegate.email,
      inviterHoldingCount: MULTI_HOLDING_CPH_HOLDER.holdings.length,
      holdings: [oakwood]
    })

    await delegateJourney.assertInvitationSent({
      name: delegateName,
      email: delegate.email,
      businessName: MULTI_HOLDING_CPH_HOLDER.businessName,
      holdings: [oakwood]
    })
    await expect(page.getByRole('main')).not.toContainText(riverbank.name)
  })

  test('multi-holding CPH holder invites a delegate to manage all holdings (AC2)', async ({
    authJourney,
    accessJourney,
    delegateJourney
  }) => {
    const delegate = uniqueDelegate('Morgan', 'Fields')
    const delegateName = `${delegate.firstName} ${delegate.lastName}`

    await authJourney.signInAs(MULTI_HOLDING_CPH_HOLDER)
    await accessJourney.continueButton.click()

    await delegateJourney.addPerson({
      name: delegateName,
      email: delegate.email,
      inviterHoldingCount: MULTI_HOLDING_CPH_HOLDER.holdings.length,
      holdings: MULTI_HOLDING_CPH_HOLDER.holdings
    })

    await delegateJourney.assertInvitationSent({
      name: delegateName,
      email: delegate.email,
      businessName: MULTI_HOLDING_CPH_HOLDER.businessName,
      holdings: MULTI_HOLDING_CPH_HOLDER.holdings
    })
  })

  test('invited delegate cannot access the business until completing enrolment (AC3)', async ({
    page,
    authJourney,
    accessJourney,
    delegateJourney
  }) => {
    const delegate = uniqueDelegate('Pending', 'Delegate')
    const delegateName = `${delegate.firstName} ${delegate.lastName}`

    await authJourney.signInAs(CPH_HOLDER)
    await accessJourney.continueButton.click()

    await delegateJourney.addPerson({
      name: delegateName,
      email: delegate.email,
      holdings: CPH_HOLDER.holdings
    })
    await delegateJourney.assertInvitationSent({
      name: delegateName,
      email: delegate.email,
      businessName: CPH_HOLDER.businessName,
      holdings: CPH_HOLDER.holdings
    })

    await authJourney.signOut()
    await expect(authJourney.signedOutHeading).toBeVisible()

    // Sign in as the invited person without opening or accepting the invitation.
    await authJourney.signInAs(delegate)
    await expect(accessJourney.noAccessHeading).toBeVisible()

    await page.goto('/business')
    await expect(accessJourney.noAccessHeading).toBeVisible()

    await page.goto('/people')
    await expect(accessJourney.noAccessHeading).toBeVisible()
  })

  test('CPH holder cannot appoint themselves as a delegate', async ({
    page,
    authJourney,
    accessJourney,
    delegateJourney
  }) => {
    await authJourney.signInAs(CPH_HOLDER)
    await accessJourney.continueButton.click()

    await delegateJourney.enterPersonDetails({
      name: `${CPH_HOLDER.firstName} ${CPH_HOLDER.lastName}`,
      email: CPH_HOLDER.email
    })

    await expect(
      page.getByRole('heading', { name: 'You cannot add yourself' })
    ).toBeVisible()
  })
})
