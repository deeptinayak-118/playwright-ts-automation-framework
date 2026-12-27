import { test, expect } from '@fixtures/test';

test.describe('Cart', () => {
  test('adds a product from the list @smoke', async ({ productsPage, cartPage }) => {
    await productsPage.goto();
    const name = await productsPage.getProductName(0);
    await productsPage.addToCart(0);
    await productsPage.openCartFromDialog();

    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemName(0)).toHaveText(name);
  });

  test('keeps the quantity chosen on the product page', async ({ productDetailPage, cartPage }) => {
    await productDetailPage.goto();
    await productDetailPage.addToCart(3);
    await productDetailPage.openCartFromDialog();

    await expect(cartPage.itemQuantity(0)).toHaveText('3');
  });

  test('shows the empty message after removing the last item', async ({ productDetailPage, cartPage }) => {
    await productDetailPage.goto();
    await productDetailPage.addToCart();
    await productDetailPage.openCartFromDialog();
    await cartPage.removeItem(0);

    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.emptyMessage).toBeVisible();
  });
});
