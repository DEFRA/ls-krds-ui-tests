import { expect } from '../fixtures/expect.js'

/** @typedef {import('@playwright/test').Page} Page */

/**
 * Locators and navigation helpers for the LKPR-394 appoint a delegate journey
 * (/people, /people/add/*).
 */
export class DelegateJourney {
  /**
   * @param {Page} page
   */
  constructor(page) {
    this.page = page
    this.continueButton = page.getByRole('button', { name: 'Continue' })
    this.invitationsTable = page.getByRole('table', { name: 'Invitations' })
  }

  /**
   * Navigates from Business overview -> Manage access -> Add a person,
   * selects the role, and submits the person's name and email.
   *
   * @param {{ role?: string, name: string, email: string }} details
   */
  async enterPersonDetails({ role = 'Delegate', name, email }) {
    await this.page
      .getByRole('main')
      .getByRole('link', { name: 'Manage access' })
      .click()
    await this.page.getByRole('button', { name: 'Add a person' }).click()

    await this.page.getByRole('radio', { name: role }).check()
    await this.continueButton.click()

    await this.page.getByLabel('Full name').fill(name)
    await this.page.getByLabel('Email address').fill(email)
    await this.continueButton.click()
  }

  /**
   * Completes the happy-path "Add a person" journey from Manage access through
   * sending the invitation, asserting the Check your answers summary on the way.
   *
   * @param {{
   *   role?: string,
   *   name: string,
   *   email: string,
   *   holdings: Array<{ label: string, address?: string }>,
   *   inviterHoldingCount?: number
   * }} options
   */
  async addPerson({
    role = 'Delegate',
    name,
    email,
    holdings,
    inviterHoldingCount = 1
  }) {
    await this.enterPersonDetails({ role, name, email })

    await expect(
      this.page.getByRole('heading', {
        name: `Which holdings can ${name} work on?`
      })
    ).toBeVisible()

    if (inviterHoldingCount > 1) {
      await expect(
        this.page.getByRole('radio', {
          name: `All ${inviterHoldingCount} holdings you manage`
        })
      ).toBeVisible()

      if (holdings.length < inviterHoldingCount) {
        await this.page
          .getByRole('radio', { name: 'Only some of them' })
          .check()
        await this.continueButton.click()

        await expect(
          this.page.getByRole('heading', {
            name: `Choose the holdings ${name} can work on`
          })
        ).toBeVisible()

        for (const { label, address } of holdings) {
          if (address) {
            await expect(this.page.getByRole('main')).toContainText(address)
          }
          await this.page.getByRole('checkbox', { name: label }).check()
        }
      } else {
        await this.page
          .getByRole('radio', {
            name: `All ${inviterHoldingCount} holdings you manage`
          })
          .check()
      }
    } else {
      await expect(
        this.page.getByText(
          `You manage one holding, so ${name} will be a delegate on:`
        )
      ).toBeVisible()
      await expect(this.page.getByRole('main')).toContainText(holdings[0].label)
      if (holdings[0].address) {
        await expect(this.page.getByRole('main')).toContainText(
          holdings[0].address
        )
      }
    }

    await this.continueButton.click()

    await this.assertCheckDetails({ role, name, email, holdings })

    await this.page.getByRole('button', { name: 'Send invitation' }).click()
  }

  /**
   * @param {{
   *   role: string,
   *   name: string,
   *   email: string,
   *   holdings: Array<{ label: string }>
   * }} details
   */
  async assertCheckDetails({ role, name, email, holdings }) {
    await expect(this.page).toHaveSummaryListData({
      Role: role,
      'Full name': name,
      'Email address': email,
      Holdings: holdings.map((h) => h.label).join(' ')
    })
  }

  /**
   * @param {{
   *   name: string,
   *   email: string,
   *   businessName: string,
   *   holdings: Array<{ label: string }>
   * }} details
   */
  async assertInvitationSent({ name, email, businessName, holdings }) {
    const main = this.page.getByRole('main')

    await expect(
      this.page.getByRole('heading', { name: 'Invitation created' })
    ).toBeVisible()
    await expect(main).toContainText(name)
    await expect(main).toContainText(email)
    await expect(main).toContainText(
      `${name} will show as invited until they accept. Once they have signed in and completed the enrolment checks, they will be able to work as a delegate for ${businessName} on:`
    )

    for (const { label } of holdings) {
      await expect(main).toContainText(label)
    }

    await expect(main).toContainText(
      /The invitation expires on \d{1,2} [A-Z][a-z]+ \d{4}\./
    )
  }

  async goBackToPeopleWithAccess() {
    await this.page
      .getByRole('link', { name: 'Go back to people with access' })
      .click()
  }
}
