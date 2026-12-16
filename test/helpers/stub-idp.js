import { randomUUID } from 'node:crypto'

// Strip any trailing slash so `${STUB_BASE_URL}/API/register` never produces a double slash
const STUB_BASE_URL = (
  process.env.STUB_BASE_URL || 'http://localhost:3200/cdp-defra-id-stub'
).replace(/\/$/, '')

/**
 * Registers (or updates) a test user in cdp-defra-id-stub.
 * Full payload schema (including optional `relationships`): https://github.com/DEFRA/cdp-defra-id-stub#api
 * @param {{ userId?: string, email: string, firstName: string, lastName: string, relationships?: object[] }} user
 */
export async function registerStubUser({
  userId = randomUUID(),
  email,
  firstName,
  lastName,
  relationships = []
}) {
  const response = await fetch(`${STUB_BASE_URL}/API/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      userId,
      email,
      firstName,
      lastName,
      loa: '1',
      aal: '1',
      enrolmentCount: 1,
      enrolmentRequestCount: 1,
      relationships
    }),
    signal: AbortSignal.timeout(10000)
  })

  if (!response.ok) {
    throw new Error(
      `Failed to register stub user ${email}: ${response.status} ${await response.text()}`
    )
  }
}
