import { test, expect } from '../fixtures/base.fixture.js'
import {
  CPH_HOLDER_WITHOUT_DELEGATES,
  MULTI_HOLDING_CPH_HOLDER,
  uniqueDelegate
} from '../data/test-users.js'

test.describe('LKPR-436: View Delegated Relationships (People with access)', () => {
  test('no delegated access shows empty message and signed-in CPH holder as Active', async ({
    page,
    authJourney,
    accessJourney,
    delegateJourney
  }) => {
    await authJourney.signInAs(CPH_HOLDER_WITHOUT_DELEGATES)
    await accessJourney.continueButton.click()
    await delegateJourney.openManageAccess()

    await expect(
      page.getByText('You have not given anyone access to this business yet.')
    ).toBeVisible()

    const holderName = `${CPH_HOLDER_WITHOUT_DELEGATES.firstName} ${CPH_HOLDER_WITHOUT_DELEGATES.lastName}`
    await expect(delegateJourney.activeTable).toHaveTableData({
      headers: ['Name', 'Role', 'Holdings', 'Last signed in', 'Status'],
      rows: [
        [
          `${holderName} (you) ${CPH_HOLDER_WITHOUT_DELEGATES.email}`,
          'CPH holder',
          CPH_HOLDER_WITHOUT_DELEGATES.holdings[0].cphNumber,
          /^\d{1,2} [A-Z][a-z]+ \d{4}$/,
          'Active'
        ]
      ]
    })
  })

  test('pending invitations appear on separate rows in the Invitations table and not in the Active table', async ({
    authJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegateB = uniqueDelegate('Hannah', 'Wells')
    const delegateC = uniqueDelegate('Owen', 'Price')

    await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER_WITHOUT_DELEGATES,
      delegate: {
        name: `${delegateB.firstName} ${delegateB.lastName}`,
        email: delegateB.email
      }
    })
    await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER_WITHOUT_DELEGATES,
      delegate: {
        name: `${delegateC.firstName} ${delegateC.lastName}`,
        email: delegateC.email
      }
    })

    await authJourney.signInAs(CPH_HOLDER_WITHOUT_DELEGATES)
    await delegateJourney.openManageAccess()

    await expect(delegateJourney.invitationsTable).toHaveTableData({
      headers: ['Name', 'Role', 'Holdings', 'Invitation', 'Status'],
      rows: [
        [
          `${delegateB.firstName} ${delegateB.lastName} ${delegateB.email}`,
          'Delegate',
          CPH_HOLDER_WITHOUT_DELEGATES.holdings[0].cphNumber,
          /Sent \d{1,2} [A-Z][a-z]+ \d{4}.*Expires \d{1,2} [A-Z][a-z]+ \d{4}/,
          'Invited'
        ],
        [
          `${delegateC.firstName} ${delegateC.lastName} ${delegateC.email}`,
          'Delegate',
          CPH_HOLDER_WITHOUT_DELEGATES.holdings[0].cphNumber,
          /Sent \d{1,2} [A-Z][a-z]+ \d{4}.*Expires \d{1,2} [A-Z][a-z]+ \d{4}/,
          'Invited'
        ]
      ]
    })

    await expect(delegateJourney.activeTable).not.toContainText(delegateB.email)
    await expect(delegateJourney.activeTable).not.toContainText(delegateC.email)
  })

  test('accepted delegate moves from the Invitations table to the Active table and clears the empty-access message', async ({
    page,
    authJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Clara', 'Stone')

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: CPH_HOLDER_WITHOUT_DELEGATES,
      delegate: {
        name: `${delegate.firstName} ${delegate.lastName}`,
        email: delegate.email
      }
    })

    await authJourney.signInVia(invitationPath, delegate)
    await delegateJourney.acceptInvitation()
    await authJourney.signOut()

    await authJourney.signInAs(CPH_HOLDER_WITHOUT_DELEGATES)
    await delegateJourney.openManageAccess()

    await expect(
      page.getByText('You have not given anyone access to this business yet.')
    ).toHaveCount(0)
    // TODO: Assert exact Invitations/Active table contents once withdraw/remove endpoints allow per-test cleanup (LKPR-428 / LKPR-395).
    await expect(
      delegateJourney.invitationsTable.getByText(delegate.email)
    ).toHaveCount(0)

    await expect(
      delegateJourney.activeTable.locator('tr', { hasText: delegate.email })
    ).toContainText('Active')
  })

  test('multi-holding CPH holder can filter People with access by holding', async ({
    authJourney,
    delegateJourney,
    krdsApi
  }) => {
    const delegate = uniqueDelegate('Marcus', 'Reid')
    const assignedHolding = MULTI_HOLDING_CPH_HOLDER.holdings[0]
    const unassignedHolding = MULTI_HOLDING_CPH_HOLDER.holdings[1]

    const { invitationPath } = await krdsApi.createDelegateInvitation({
      inviter: MULTI_HOLDING_CPH_HOLDER,
      delegate: {
        name: `${delegate.firstName} ${delegate.lastName}`,
        email: delegate.email
      },
      cphNumbers: [assignedHolding.cphNumber]
    })

    await authJourney.signInVia(invitationPath, delegate)
    await delegateJourney.acceptInvitation()
    await authJourney.signOut()

    await authJourney.signInAs(MULTI_HOLDING_CPH_HOLDER)
    await delegateJourney.openManageAccess()

    await delegateJourney.filterByHolding(assignedHolding.cphNumber)
    await expect(delegateJourney.activeTable).toContainText(delegate.email)

    await delegateJourney.filterByHolding(unassignedHolding.cphNumber)
    // TODO: Assert "You have not given anyone access to this holding yet." once withdraw/remove endpoints allow per-test cleanup (LKPR-428 / LKPR-395).
    await expect(delegateJourney.activeTable).not.toContainText(delegate.email)
  })
})
