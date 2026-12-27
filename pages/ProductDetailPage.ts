import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailPage extends BasePage {
  readonly path = '/product_details/1';

  readonly name: Locator;
  readonly price: Locator;
  readonly availability: Locator;
  readonly condition: Locator;
  readonly brand: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;

  constructor(page: Page) {
    super(page);
    const info = page.locator('.product-information');
    this.name = info.locator('h2');
    this.price = info.locator('span span');
    this.availability = info.locator('p').filter({ hasText: 'Availability' });
    this.condition = info.locator('p').filter({ hasText: 'Condition' });
    this.brand = info.locator('p').filter({ hasText: 'Brand' });
    this.quantityInput = page.locator('#quantity');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
  }

  async addToCart(quantity = 1): Promise<void> {
    await this.quantityInput.fill(String(quantity));
    await this.addToCartButton.click();
  }

  async openCartFromDialog(): Promise<void> {
    await this.page.getByRole('link', { name: 'View Cart' }).click();
  }
}
