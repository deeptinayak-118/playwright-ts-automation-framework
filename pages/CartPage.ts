import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly path = '/view_cart';

  readonly items: Locator;
  readonly emptyMessage: Locator;
  readonly checkoutButton: Locator;
  readonly loginPromptLink: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.locator('#cart_info_table tbody tr');
    this.emptyMessage = page.locator('#empty_cart');
    this.checkoutButton = page.getByText('Proceed To Checkout');
    this.loginPromptLink = page.getByRole('link', { name: 'Register / Login' });
  }

  itemName(index: number): Locator {
    return this.items.nth(index).locator('.cart_description h4');
  }

  itemQuantity(index: number): Locator {
    return this.items.nth(index).locator('.cart_quantity button');
  }

  async removeItem(index: number): Promise<void> {
    await this.items.nth(index).locator('.cart_quantity_delete').click();
  }
}
