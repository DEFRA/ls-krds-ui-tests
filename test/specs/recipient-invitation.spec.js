import { randomUUID } from 'node:crypto'
import { test, expect } from '../fixtures/base.fixture.js'
import {
  CPH_HOLDER,
  MULTI_HOLDING_CPH_HOLDER,
  USER_WITHOUT_HOLDINGS
} from '../data/test-users.js'

function uniqueDelegate(firstName, lastName) {
  return {
    userId: randomUUID(),
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}-${randomUUID().slice(0, 8)}@example.com`
  }
}

test.describe('LKPR-423: Recipient views a Delegate invitation (AC4)', () => {
  test('invited recipient can view the proposed delegation details', async ({
    authJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Jordan', 'Reed')
    const delegateName = `${delegate.firstName} ${delegate.lastName}`
    const inviterName = `${CPH_HOLDER.firstName} ${CPH_HOLDER.lastName}`

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER,
      delegate: { name: delegateName, email: delegate.email }
    })

    await authJourney.signInVia(invitationPath, delegate)

    await delegateJourney.assertInvitationDetails({
      delegateName,
      inviterName,
      businessName: CPH_HOLDER.businessName,
      holdings: CPH_HOLDER.holdings
    })
  })

  test('another user cannot view a recipient invitation', async ({
    page,
    authJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Taylor', 'Brooks')

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER,
      delegate: {
        name: `${delegate.firstName} ${delegate.lastName}`,
        email: delegate.email
      }
    })

    await authJourney.signInVia(invitationPath, USER_WITHOUT_HOLDINGS)

    await expect(page.getByRole('heading', { name: '404' })).toBeVisible()
    await expect(page.getByText('Page not found')).toBeVisible()
  })

  test('invited recipient can view a multi-holding delegation invitation', async ({
    authJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Morgan', 'Ellis')
    const delegateName = `${delegate.firstName} ${delegate.lastName}`
    const inviterName = `${MULTI_HOLDING_CPH_HOLDER.firstName} ${MULTI_HOLDING_CPH_HOLDER.lastName}`

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: MULTI_HOLDING_CPH_HOLDER,
      delegate: { name: delegateName, email: delegate.email }
    })

    await authJourney.signInVia(invitationPath, delegate)

    await delegateJourney.assertInvitationDetails({
      delegateName,
      inviterName,
      businessName: MULTI_HOLDING_CPH_HOLDER.businessName,
      holdings: MULTI_HOLDING_CPH_HOLDER.holdings
    })
  })

  test('invited recipient email is matched case-insensitively', async ({
    authJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Casey', 'Price')
    const delegateName = `${delegate.firstName} ${delegate.lastName}`
    const inviterName = `${CPH_HOLDER.firstName} ${CPH_HOLDER.lastName}`

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER,
      delegate: { name: delegateName, email: delegate.email.toUpperCase() }
    })

    await authJourney.signInVia(invitationPath, delegate)

    await delegateJourney.assertInvitationDetails({
      delegateName,
      inviterName,
      businessName: CPH_HOLDER.businessName,
      holdings: CPH_HOLDER.holdings
    })
  })

  test('unknown invitation ID returns 404 Page not found', async ({
    page,
    authJourney
  }) => {
    await authJourney.signInVia('/invitation?id=invalid', USER_WITHOUT_HOLDINGS)

    await expect(page.getByRole('heading', { name: '404' })).toBeVisible()
    await expect(page.getByText('Page not found')).toBeVisible()
  })
})

test.describe('LKPR-425: Recipient accepts a Delegate invitation', () => {
  test('invited recipient accepts a single-holding invitation and views their delegated holdings', async ({
    authJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Alex', 'Morgan')

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER,
      delegate: {
        name: `${delegate.firstName} ${delegate.lastName}`,
        email: delegate.email
      }
    })

    await authJourney.signInVia(invitationPath, delegate)
    await delegateJourney.acceptInvitation()
    await delegateJourney.assertInvitationAccepted({
      businessName: CPH_HOLDER.businessName
    })

    await delegateJourney.viewDelegatedHoldings()
    await delegateJourney.assertDelegatedHoldings({
      businessName: CPH_HOLDER.businessName,
      holdings: CPH_HOLDER.holdings
    })

    await authJourney.signOut()
    await authJourney.signInAs(delegate)
    await delegateJourney.assertDelegatedHoldings({
      businessName: CPH_HOLDER.businessName,
      holdings: CPH_HOLDER.holdings
    })
  })

  test('invited recipient accepts a multi-holding invitation and sees all assigned holdings', async ({
    authJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Riley', 'Shaw')

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: MULTI_HOLDING_CPH_HOLDER,
      delegate: {
        name: `${delegate.firstName} ${delegate.lastName}`,
        email: delegate.email
      }
    })

    await authJourney.signInVia(invitationPath, delegate)
    await delegateJourney.acceptInvitation()
    await delegateJourney.viewDelegatedHoldings()

    await delegateJourney.assertDelegatedHoldings({
      businessName: MULTI_HOLDING_CPH_HOLDER.businessName,
      holdings: MULTI_HOLDING_CPH_HOLDER.holdings
    })
  })

  test("accepted delegation shows the delegate as Active on the inviter's People with access page", async ({
    authJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Samira', 'Khan')

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER,
      delegate: {
        name: `${delegate.firstName} ${delegate.lastName}`,
        email: delegate.email
      }
    })

    await authJourney.signInVia(invitationPath, delegate)
    await delegateJourney.acceptInvitation()
    await authJourney.signOut()

    await authJourney.signInAs(CPH_HOLDER)
    await delegateJourney.openManageAccess()
    await delegateJourney.searchPeople(delegate.email)

    const activeRow = delegateJourney.activeTable.locator('tr', {
      hasText: delegate.email
    })
    await expect(activeRow).toContainText('Delegate')
    await expect(activeRow).toContainText('Active')
  })
})

test.describe('LKPR-426: Recipient declines a Delegate invitation', () => {
  test('invited recipient declines an invitation and gains no delegated access', async ({
    page,
    authJourney,
    accessJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Jamie', 'Cole')
    const inviterName = `${CPH_HOLDER.firstName} ${CPH_HOLDER.lastName}`

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER,
      delegate: {
        name: `${delegate.firstName} ${delegate.lastName}`,
        email: delegate.email
      }
    })

    await authJourney.signInVia(invitationPath, delegate)
    await delegateJourney.declineInvitation()
    await delegateJourney.assertInvitationDeclined({
      inviterName,
      businessName: CPH_HOLDER.businessName
    })

    await page.goto(invitationPath)
    await delegateJourney.assertInvitationDeclined({
      inviterName,
      businessName: CPH_HOLDER.businessName
    })

    await authJourney.signOut()
    await authJourney.signInAs(delegate)
    await expect(accessJourney.noAccessHeading).toBeVisible()
  })

  // LKPR-426 AC3: ls-keeper-data-api GET /api/v2/delegations/people currently omits declined delegations
  test.fixme("declined invitation shows as Declined on the inviter's People with access page", async ({
    authJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Devon', 'Blake')

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER,
      delegate: {
        name: `${delegate.firstName} ${delegate.lastName}`,
        email: delegate.email
      }
    })

    await authJourney.signInVia(invitationPath, delegate)
    await delegateJourney.declineInvitation()
    await authJourney.signOut()

    await authJourney.signInAs(CPH_HOLDER)
    await delegateJourney.openManageAccess()
    await delegateJourney.searchPeople(delegate.email)

    const declinedRow = delegateJourney.invitationsTable.locator('tr', {
      hasText: delegate.email
    })
    await expect(declinedRow).toContainText('Delegate')
    await expect(declinedRow).toContainText('Declined')
  })
})
