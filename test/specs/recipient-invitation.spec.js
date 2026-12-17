import { randomUUID } from 'node:crypto'
import { test, expect } from '../fixtures/base.fixture.js'
import {
  CPH_HOLDER,
  MULTI_HOLDING_CPH_HOLDER,
  USER_WITHOUT_HOLDINGS
} from '../data/test-users.js'

function uniqueDelegate(firstName, lastName) {
  return {
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}-${randomUUID().slice(0, 8)}@example.com`
  }
}

test.describe('LKPR-423: Recipient views a Delegate invitation (AC4)', () => {
  test('invited recipient can view the proposed delegation details', async ({
    page,
    authJourney,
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

    await expect(page.getByText(`Invitation for ${delegateName}`)).toBeVisible()
    await expect(
      page.getByRole('heading', {
        name: `${inviterName} has invited you to help with ${CPH_HOLDER.businessName}`
      })
    ).toBeVisible()
    await expect(page).toHaveSummaryListData({
      Business: CPH_HOLDER.businessName,
      Role: 'Delegate',
      Holdings: CPH_HOLDER.holdings[0].label,
      'Invited by': inviterName,
      Expires: /^\d{1,2} [A-Z][a-z]+ \d{4}$/
    })
    await expect(
      page.getByRole('button', { name: 'Accept invitation' })
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Decline invitation' })
    ).toBeVisible()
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
    page,
    authJourney,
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

    await expect(page).toHaveSummaryListData({
      Business: MULTI_HOLDING_CPH_HOLDER.businessName,
      Role: 'Delegate',
      Holdings: MULTI_HOLDING_CPH_HOLDER.holdings.map((h) => h.label).join(' '),
      'Invited by': inviterName,
      Expires: /^\d{1,2} [A-Z][a-z]+ \d{4}$/
    })
  })

  test('invited recipient email is matched case-insensitively', async ({
    page,
    authJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Casey', 'Price')
    const delegateName = `${delegate.firstName} ${delegate.lastName}`

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER,
      delegate: { name: delegateName, email: delegate.email.toUpperCase() }
    })

    await authJourney.signInVia(invitationPath, delegate)

    await expect(page.getByText(`Invitation for ${delegateName}`)).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Accept invitation' })
    ).toBeVisible()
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
