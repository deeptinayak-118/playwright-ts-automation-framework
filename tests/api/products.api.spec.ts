import { test, expect } from '@fixtures/test';

test.describe('Products API', () => {
  test('returns the product list @smoke', async ({ shopApi }) => {
    const { responseCode, products = [] } = await shopApi.getProducts();
    expect(responseCode).toBe(200);
    expect(products.length).toBeGreaterThan(0);
    expect(products[0]).toEqual(
      expect.objectContaining({
        id: expect.any(Number),
        name: expect.any(String),
        price: expect.stringMatching(/^Rs\. \d+/),
      }),
    );
  });

  test('rejects an unsupported method', async ({ shopApi }) => {
    const result = await shopApi.postProducts();
    expect(result).toEqual({ responseCode: 405, message: 'This request method is not supported.' });
  });

  test('search returns products', async ({ shopApi }) => {
    const { responseCode, products = [] } = await shopApi.searchProducts('top');
    expect(responseCode).toBe(200);
    expect(products.length).toBeGreaterThan(0);
  });

  test('search without a term is a bad request', async ({ shopApi }) => {
    const { responseCode, message } = await shopApi.searchProducts();
    expect(responseCode).toBe(400);
    expect(message).toContain('search_product parameter is missing');
  });
});
