import { expect } from '@playwright/test'
import { registerStubUser } from './stub-idp.js'

/**
 * Drives browser sign-in and sign-out journeys against ls-krds-ui and cdp-defra-id-stub.
 */
export class AuthJourney {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page
    this.signedOutHeading = page.getByRole('heading', {
      name: 'You have signed out'
    })
    this.signInAgainLink = page.getByRole('link', { name: 'Sign in again' })
  }

  /**
   * Completes login on the cdp-defra-id-stub authorize page for the given email.
   * @param {string} email
   */
  async completeStubSignIn(email) {
    const userRow = this.page.locator('tr', { hasText: email })
    await userRow.getByRole('link', { name: 'Log in' }).click()
  }

  /**
   * Registers the user in cdp-defra-id-stub and signs into ls-krds-ui via the stub OIDC flow.
   * @param {{ userId?: string, email: string, firstName: string, lastName: string, relationships?: object[] }} user
   */
  async signInAs(user) {
    await registerStubUser(user)
    await this.page.goto('/')
    await this.page.getByRole('button', { name: 'Start now' }).click()
    await this.completeStubSignIn(user.email)
  }

  /**
   * Registers the user in cdp-defra-id-stub, opens a protected path directly
   * (e.g. an invitation email link), and completes the stub OIDC sign-in.
   * @param {string} path
   * @param {{ userId?: string, email: string, firstName: string, lastName: string, relationships?: object[] }} user
   */
  async signInVia(path, user) {
    await registerStubUser(user)
    await this.page.goto(path)
    await this.completeStubSignIn(user.email)
  }

  /**
   * Signs out of ls-krds-ui via the header link and confirmation page.
   */
  async signOut() {
    await this.page.getByRole('link', { name: 'Sign out' }).click()
    await expect(
      this.page.getByRole('heading', {
        name: 'Are you sure you want to sign out?'
      })
    ).toBeVisible()
    await this.page.getByRole('button', { name: 'Sign out' }).click()
  }
}
