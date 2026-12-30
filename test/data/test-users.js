import { randomUUID } from 'node:crypto'

// Mirrors the seeded CPH holders and holdings in test/data/seed.sql.

export const CPH_HOLDER = {
  email: 'cph-holder@example.com',
  firstName: 'Sam',
  lastName: 'Holder',
  businessName: 'Mr Sam Holder',
  holdings: [
    {
      cphNumber: '15/001/0001',
      name: 'Meadow View Farm',
      address: 'Meadow View, High Street, Broomfield, CHELMSFORD, CM1 7XX',
      label: 'Meadow View Farm (15/001/0001)'
    }
  ]
}

export const MULTI_HOLDING_CPH_HOLDER = {
  email: 'multi-holder@example.com',
  firstName: 'Pat',
  lastName: 'Green',
  businessName: 'Ms Pat Green',
  holdings: [
    {
      cphNumber: '15/002/0001',
      name: 'Oakwood Farm',
      label: 'Oakwood Farm (15/002/0001)'
    },
    {
      cphNumber: '15/002/0002',
      name: 'Riverbank Farm',
      label: 'Riverbank Farm (15/002/0002)'
    }
  ]
}

export const CPH_HOLDER_WITHOUT_DELEGATES = {
  email: 'no-delegates-holder@example.com',
  firstName: 'Alex',
  lastName: 'Turner',
  businessName: 'Green Valley Farms Ltd',
  holdings: [
    {
      cphNumber: '15/003/0001',
      name: 'Green Valley Farm',
      label: 'Green Valley Farm (15/003/0001)'
    }
  ]
}

export const USER_WITHOUT_HOLDINGS = {
  email: 'individual@example.com',
  firstName: 'Ivy',
  lastName: 'Individual'
}

/**
 * Builds a unique delegate test user for a single test run.
 *
 * @param {string} firstName
 * @param {string} lastName
 */
export function uniqueDelegate(firstName, lastName) {
  return {
    userId: randomUUID(),
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}-${randomUUID().slice(0, 8)}@example.com`
  }
}
