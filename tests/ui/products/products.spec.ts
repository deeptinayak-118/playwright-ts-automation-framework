import { test, expect } from '@fixtures/test';

test.describe('Products', () => {
  test('lists all products @smoke', async ({ productsPage }) => {
    await productsPage.goto();
    await expect(productsPage.allProductsTitle).toBeVisible();
    await expect(productsPage.productCards).not.toHaveCount(0);
  });

  for (const term of ['Top', 'Dress', 'Jeans']) {
    test(`search for "${term}" returns results`, async ({ page, productsPage }) => {
      await productsPage.goto();
      await productsPage.searchProduct(term);
      await expect(page).toHaveURL(new RegExp(`search=${term}`));
      await expect(productsPage.searchedProductsTitle).toBeVisible();
      await expect(productsPage.productCards).not.toHaveCount(0);
    });
  }

  test('opens the product that was clicked', async ({ productsPage, productDetailPage }) => {
    await productsPage.goto();
    const name = await productsPage.getProductName(0);
    await productsPage.viewProduct(0);
    await expect(productDetailPage.name).toHaveText(name);
  });

  test('product page matches the API data', async ({ productDetailPage, shopApi }) => {
    const { products = [] } = await shopApi.getProducts();
    const expected = products.find((product) => product.id === 1);
    if (!expected) throw new Error('Product 1 is missing from the API');

    await productDetailPage.goto();
    await expect(productDetailPage.name).toHaveText(expected.name);
    await expect(productDetailPage.price).toHaveText(expected.price);
    await expect(productDetailPage.brand).toContainText(expected.brand);
    await expect(productDetailPage.availability).toBeVisible();
    await expect(productDetailPage.condition).toBeVisible();
  });
});
