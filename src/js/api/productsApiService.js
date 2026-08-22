import { BaseApiService } from '../core/BaseApiService.js';
import { CONFIG } from '../config.js';
import { Product } from '../models/Product.js';

export class ProductsApiService extends BaseApiService {
  /**
   * Search for products by name
   */
  async searchProducts(query) {
    const url = `${CONFIG.OPENFOODFACTS_API_BASE}/search?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=24`;
    const data = await this.request(url);
    return (data.products || []).map(p => new Product(p));
  }

  /**
   * Look up a product by barcode
   */
  async getProductByBarcode(barcode) {
    const url = `${CONFIG.OPENFOODFACTS_API_BASE}/product/${encodeURIComponent(barcode)}.json`;
    const data = await this.request(url);
    if (data.status === 1 && data.product) {
      return [new Product(data.product)]; // Return as array for uniform UI rendering
    }
    return [];
  }
}

export const productsApi = new ProductsApiService();
