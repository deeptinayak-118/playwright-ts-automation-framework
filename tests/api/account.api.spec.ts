import { test, expect } from '@fixtures/test';
import { buildUser } from '@utils/userFactory';

test.describe('Account API', () => {
  test('account can be created, verified and deleted @smoke', async ({ shopApi }) => {
    const user = buildUser();
    expect((await shopApi.createAccount(user)).responseCode).toBe(201);
    expect((await shopApi.verifyLogin(user)).responseCode).toBe(200);
    expect((await shopApi.deleteAccount(user)).responseCode).toBe(200);
    expect((await shopApi.verifyLogin(user)).responseCode).toBe(404);
  });

  test('login check without an email is a bad request', async ({ shopApi }) => {
    const { responseCode } = await shopApi.verifyLogin({ password: 'any-password' });
    expect(responseCode).toBe(400);
  });

  test('login check for an unknown user returns not found', async ({ shopApi }) => {
    const result = await shopApi.verifyLogin({ email: 'no.such.user@example.com', password: 'x' });
    expect(result).toEqual({ responseCode: 404, message: 'User not found!' });
  });
});
