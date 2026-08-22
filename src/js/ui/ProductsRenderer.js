import { productsApi } from '../api/productsApiService.js';
import { foodLogService } from '../services/foodLogService.js';
import { FoodLogEntry } from '../models/FoodLogEntry.js';
import { createProductCard, createLoadingSpinner, createEmptyState, createProductSkeleton } from './components.js';

export class ProductsRenderer {
  constructor() {
    this.container = document.getElementById('products-grid');
    this.searchInput = document.getElementById('product-search-input');
    this.searchBtn = document.getElementById('search-product-btn');
    this.barcodeInput = document.getElementById('barcode-input');
    this.barcodeBtn = document.getElementById('lookup-barcode-btn');
    this.productsCount = document.getElementById('products-count');
    this.scoreFilters = document.querySelectorAll('.nutri-score-filter');
    
    this.currentProducts = [];
    this.activeScoreFilter = 'All';
    
    this.bindEvents();
  }

  bindEvents() {
    // Search by Name
    this.searchBtn?.addEventListener('click', () => {
      const query = this.searchInput.value.trim();
      if (query) this.searchProducts(query);
    });

    this.searchInput?.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') {
        const query = this.searchInput.value.trim();
        if (query) this.searchProducts(query);
      }
    });

    // Lookup by Barcode
    this.barcodeBtn?.addEventListener('click', () => {
      const barcode = this.barcodeInput.value.trim();
      if (barcode) this.lookupBarcode(barcode);
    });

    this.barcodeInput?.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') {
        const barcode = this.barcodeInput.value.trim();
        if (barcode) this.lookupBarcode(barcode);
      }
    });

    // Nutri-score filters
    this.scoreFilters.forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Reset styles
        this.scoreFilters.forEach(b => {
          b.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-600');
          b.classList.add('bg-white', 'text-gray-700', 'border-gray-200');
        });
        
        // Active style
        const target = e.currentTarget;
        target.classList.remove('bg-white', 'text-gray-700', 'border-gray-200');
        target.classList.add('bg-emerald-600', 'text-white', 'border-emerald-600');
        
        this.activeScoreFilter = target.textContent.trim();
        this.renderProducts();
      });
    });

    // Log Product Event Delegation
    this.container?.addEventListener('click', (e) => {
      const btn = e.target.closest('.log-product-btn');
      if (btn) {
        const id = btn.dataset.productId;
        const product = this.currentProducts.find(p => p.id === id);
        if (product) {
          const entry = new FoodLogEntry('product', product);
          foodLogService.addEntry(entry);
          
          if (window.Swal) {
            Swal.fire({
              icon: 'success',
              title: 'Logged!',
              text: `${product.name} added to your Food Log.`,
              timer: 2000,
              showConfirmButton: false
            });
          }
        }
      }
    });
  }

  async searchProducts(query) {
    if (!this.container) return;
    this.container.innerHTML = Array(8).fill(createProductSkeleton()).join('');
    this.productsCount.textContent = 'Searching...';
    
    this.currentProducts = await productsApi.searchProducts(query);
    this.renderProducts();
  }

  async lookupBarcode(barcode) {
    if (!this.container) return;
    this.container.innerHTML = Array(4).fill(createProductSkeleton()).join('');
    this.productsCount.textContent = 'Looking up barcode...';
    
    this.currentProducts = await productsApi.getProductByBarcode(barcode);
    this.renderProducts();
  }

  renderProducts() {
    if (!this.container) return;
    
    let filtered = this.currentProducts;
    if (this.activeScoreFilter !== 'All') {
      filtered = filtered.filter(p => p.nutriScore === this.activeScoreFilter);
    }
    
    if (filtered.length === 0) {
      this.container.innerHTML = createEmptyState("No products found", "Try another search or barcode");
      this.productsCount.textContent = '0 Products';
      return;
    }

    this.container.innerHTML = filtered.map(p => createProductCard(p)).join('');
    this.productsCount.textContent = `${filtered.length} Product(s)`;
  }
}
