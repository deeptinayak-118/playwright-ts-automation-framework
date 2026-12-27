import { test, expect } from '@fixtures/test';

// A dummy card for the demo site. No real payment is made.
const card = {
  name: 'Test User',
  number: '4111111111111111',
  cvc: '123',
  expiryMonth: '12',
  expiryYear: '2035',
};

test('a registered user can buy a product @smoke', async ({
  loginPage,
  productDetailPage,
  cartPage,
  checkoutPage,
  registeredUser,
}) => {
  await test.step('log in', async () => {
    await loginPage.goto();
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(loginPage.loggedInLabel).toContainText(registeredUser.name);
  });

  await test.step('add a product and go to checkout', async () => {
    await productDetailPage.goto();
    await productDetailPage.addToCart();
    await productDetailPage.openCartFromDialog();
    await expect(cartPage.items).toHaveCount(1);
    await cartPage.checkoutButton.click();
  });

  await test.step('delivery address matches the account', async () => {
    await expect(checkoutPage.deliveryAddress).toContainText(registeredUser.address1);
    await expect(checkoutPage.deliveryAddress).toContainText(registeredUser.city);
    await expect(checkoutPage.deliveryAddress).toContainText(registeredUser.mobile_number);
  });

  await test.step('pay and see the confirmation', async () => {
    await checkoutPage.placeOrderLink.click();
    await checkoutPage.pay(card);
    await expect(checkoutPage.orderPlacedTitle).toBeVisible();
  });
});

test('a guest is asked to log in before checkout', async ({ page, productDetailPage, cartPage }) => {
  await productDetailPage.goto();
  await productDetailPage.addToCart();
  await productDetailPage.openCartFromDialog();
  await cartPage.checkoutButton.click();

  await expect(cartPage.loginPromptLink).toBeVisible();
  await expect(page).toHaveURL(/\/view_cart/);
});
