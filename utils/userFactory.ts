import { randomUUID } from 'crypto';

export type User = ReturnType<typeof buildUser>;

/** Builds a unique user, so tests can run in parallel without sharing accounts. */
export function buildUser() {
  const id = randomUUID().slice(0, 8);
  return {
    name: `QA ${id}`,
    email: `qa.${id}@example.com`,
    password: `Pw-${id}`,
    title: 'Mrs',
    birth_date: '1',
    birth_month: '1',
    birth_year: '1990',
    firstname: 'Test',
    lastname: 'User',
    company: 'Example',
    address1: '1 Test Street',
    address2: '',
    country: 'India',
    zipcode: '560001',
    state: 'Karnataka',
    city: 'Bengaluru',
    mobile_number: '9000000000',
  };
}
