import { test as base, expect } from '@playwright/test';
import { ShopApi } from '@api/ShopApi';
import { CartPage } from '@pages/CartPage';
import { CheckoutPage } from '@pages/CheckoutPage';
import { LoginPage } from '@pages/LoginPage';
import { ProductDetailPage } from '@pages/ProductDetailPage';
import { ProductsPage } from '@pages/ProductsPage';
import { buildUser, User } from '@utils/userFactory';

interface Fixtures {
  shopApi: ShopApi;
  registeredUser: User;
  loginPage: LoginPage;
  productsPage: ProductsPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
}

// Ads on the demo site cover buttons and cause flaky clicks.
const AD_HOSTS = /googlesyndication|doubleclick|googleadservices|fundingchoicesmessages/;

export const test = base.extend<Fixtures>({
  page: async ({ page }, use) => {
    await page.route(AD_HOSTS, (route) => route.abort());
    await use(page);
  },

  shopApi: async ({ request }, use) => {
    await use(new ShopApi(request));
  },

  /** Creates an account through the API and deletes it after the test, even if the test fails. */
  registeredUser: async ({ shopApi }, use) => {
    const user = buildUser();
    const created = await shopApi.createAccount(user);
    expect(created.responseCode, created.message).toBe(201);
    await use(user);
    await shopApi.deleteAccount(user);
  },

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
});

export { expect };
