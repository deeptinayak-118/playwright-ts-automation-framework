import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly path = '/products';

  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly allProductsTitle: Locator;
  readonly searchedProductsTitle: Locator;
  readonly productCards: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.allProductsTitle = page.getByRole('heading', { name: 'All Products' });
    this.searchedProductsTitle = page.getByRole('heading', { name: 'Searched Products' });
    this.productCards = page.locator('.features_items .col-sm-4');
  }

  async searchProduct(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async getProductName(index: number): Promise<string> {
    return (await this.productCards.nth(index).locator('.productinfo p').innerText()).trim();
  }

  async viewProduct(index: number): Promise<void> {
    await this.productCards.nth(index).getByRole('link', { name: 'View Product' }).click();
  }

  /** Hovering slides an overlay over the card, so the overlay's own button must be clicked. */
  async addToCart(index: number): Promise<void> {
    const card = this.productCards.nth(index);
    await card.hover();
    await card.locator('.overlay-content .add-to-cart').click();
  }

  async openCartFromDialog(): Promise<void> {
    await this.page.getByRole('link', { name: 'View Cart' }).click();
  }
}
