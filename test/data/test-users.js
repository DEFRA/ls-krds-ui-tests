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

export const USER_WITHOUT_HOLDINGS = {
  email: 'individual@example.com',
  firstName: 'Ivy',
  lastName: 'Individual'
}
