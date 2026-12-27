import { APIRequestContext, APIResponse } from '@playwright/test';
import { User } from '@utils/userFactory';

export interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
}

/**
 * The site always replies with HTTP 200 and puts the real status in `responseCode`,
 * so tests must assert on the body rather than on response.status().
 */
export interface ApiResult {
  responseCode: number;
  message?: string;
  products?: Product[];
}

export class ShopApi {
  constructor(private readonly request: APIRequestContext) {}

  async getProducts(): Promise<ApiResult> {
    return this.parse(await this.request.get('/api/productsList'));
  }

  async postProducts(): Promise<ApiResult> {
    return this.parse(await this.request.post('/api/productsList'));
  }

  async searchProducts(term?: string): Promise<ApiResult> {
    const form: Record<string, string> = term === undefined ? {} : { search_product: term };
    return this.parse(await this.request.post('/api/searchProduct', { form }));
  }

  async verifyLogin(credentials: { email?: string; password?: string }): Promise<ApiResult> {
    const form: Record<string, string> = {};
    if (credentials.email !== undefined) form.email = credentials.email;
    if (credentials.password !== undefined) form.password = credentials.password;
    return this.parse(await this.request.post('/api/verifyLogin', { form }));
  }

  async createAccount(user: User): Promise<ApiResult> {
    return this.parse(await this.request.post('/api/createAccount', { form: { ...user } }));
  }

  async deleteAccount(user: Pick<User, 'email' | 'password'>): Promise<ApiResult> {
    const form = { email: user.email, password: user.password };
    return this.parse(await this.request.delete('/api/deleteAccount', { form }));
  }

  private async parse(response: APIResponse): Promise<ApiResult> {
    if (!response.ok()) {
      throw new Error(`${response.url()} returned HTTP ${response.status()}`);
    }
    return (await response.json()) as ApiResult;
  }
}
