import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface Card {
  name: string;
  number: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

/** Covers the order review page and the payment page that follows it. */
export class CheckoutPage extends BasePage {
  readonly path = '/checkout';

  readonly deliveryAddress: Locator;
  readonly placeOrderLink: Locator;
  readonly payButton: Locator;
  readonly orderPlacedTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.deliveryAddress = page.locator('#address_delivery');
    this.placeOrderLink = page.getByRole('link', { name: 'Place Order' });
    this.payButton = page.locator('[data-qa="pay-button"]');
    this.orderPlacedTitle = page.locator('[data-qa="order-placed"]');
  }

  async pay(card: Card): Promise<void> {
    await this.page.locator('[data-qa="name-on-card"]').fill(card.name);
    await this.page.locator('[data-qa="card-number"]').fill(card.number);
    await this.page.locator('[data-qa="cvc"]').fill(card.cvc);
    await this.page.locator('[data-qa="expiry-month"]').fill(card.expiryMonth);
    await this.page.locator('[data-qa="expiry-year"]').fill(card.expiryYear);
    await this.payButton.click();
  }
}
