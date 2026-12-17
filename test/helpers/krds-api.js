import { randomUUID } from 'node:crypto'

export class KrdsApiHelper {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   */
  constructor(request) {
    this.request = request
  }

  /**
   * @param {string} path
   * @param {unknown} data
   */
  async #post(path, data) {
    const response = await this.request.post(path, {
      data,
      timeout: 10000
    })

    if (!response.ok()) {
      throw new Error(
        `KRDS POST ${path} failed: ${response.status()} ${await response.text()}`
      )
    }

    return response.json()
  }

  /**
   * Creates a pending delegate invitation directly via ls-keeper-data-api so
   * recipient/delegate specs don't have to repeat the full CPH-holder UI setup.
   *
   * @param {{
   *   inviter: { email: string, firstName: string, lastName: string, holdings: Array<{ cphNumber: string }> },
   *   delegate: { name: string, email: string },
   *   cphNumbers?: string[]
   * }} options
   * @returns {Promise<{ invitationId: string, invitationPath: string }>}
   */
  async createDelegateInvitation({
    inviter,
    delegate,
    cphNumbers = inviter.holdings.map((h) => h.cphNumber)
  }) {
    const account = await this.#post('/api/v2/user-accounts', {
      sub: randomUUID(),
      email: inviter.email,
      given_name: inviter.firstName,
      family_name: inviter.lastName
    })

    const businessId = account.cphAssociations?.find(
      (a) =>
        ['holder', 'cph holder'].includes(a.role?.toLowerCase()) && a.partyId
    )?.partyId

    if (!businessId) {
      throw new Error(`No CPH holder businessId found for ${inviter.email}`)
    }

    const delegation = await this.#post('/api/v2/delegations', {
      delegatorAccountId: account.id,
      businessId,
      delegateName: delegate.name,
      delegateEmail: delegate.email,
      cphNumbers
    })

    return {
      invitationId: delegation.id,
      invitationPath: `/invitation?id=${encodeURIComponent(delegation.id)}`
    }
  }
}
