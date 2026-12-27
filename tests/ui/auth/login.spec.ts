import { test, expect } from '@fixtures/test';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('shows the login form @smoke', async ({ page, loginPage }) => {
    await expect(page).toHaveTitle(/Automation Exercise/);
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeEnabled();
  });

  test('logs in and out with a registered user @smoke', async ({ page, loginPage, registeredUser }) => {
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(loginPage.loggedInLabel).toContainText(registeredUser.name);

    await loginPage.logoutLink.click();
    await expect(page).toHaveURL(/\/login/);
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('rejects a wrong password', async ({ loginPage, registeredUser }) => {
    await loginPage.login(registeredUser.email, 'wrong-password');
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test('rejects an unknown user', async ({ loginPage }) => {
    await loginPage.login('no.such.user@example.com', 'any-password');
    await expect(loginPage.errorMessage).toBeVisible();
  });
});
