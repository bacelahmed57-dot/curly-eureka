import { appState } from '../state/appState.js';
import { mealsApi } from '../api/mealsApiService.js';
import { createMealCard, createCategoryCard, createLoadingSpinner, createEmptyState, createCategorySkeleton, createRecipeSkeleton } from './components.js';

export class MealsRenderer {
  constructor() {
    this.recipesGrid = document.getElementById('recipes-grid');
    this.categoriesGrid = document.getElementById('categories-grid');
    this.recipesCount = document.getElementById('recipes-count');
    this.searchInput = document.getElementById('search-input');
    
    this.init();
  }

  async init() {
    this.bindEvents();
    appState.subscribe(state => this.render(state));
    
    // Initial fetch
    this.recipesGrid.innerHTML = Array(8).fill(createRecipeSkeleton()).join('');
    this.categoriesGrid.innerHTML = Array(6).fill(createCategorySkeleton()).join('');
    
    const [meals, categories] = await Promise.all([
      mealsApi.getDefaultMeals(),
      mealsApi.getCategories()
    ]);
    
    appState.set({ meals, categories });
    
    // Hide loading overlay
    const overlay = document.getElementById('app-loading-overlay');
    if (overlay) {
      overlay.style.opacity = '0';
      setTimeout(() => overlay.style.display = 'none', 500);
    }
  }

  bindEvents() {
    // Search
    let timeout = null;
    this.searchInput.addEventListener('input', (e) => {
      clearTimeout(timeout);
      timeout = setTimeout(async () => {
        const query = e.target.value.trim();
        this.recipesGrid.innerHTML = Array(8).fill(createRecipeSkeleton()).join('');
        
        let meals;
        if (query) {
          meals = await mealsApi.searchMeals(query);
          appState.set({ activeCategory: 'Search Results' });
        } else {
          meals = await mealsApi.getDefaultMeals();
          appState.set({ activeCategory: 'All Recipes' });
        }
        appState.set({ meals });
      }, 500);
    });
    
    // Category click delegation
    this.categoriesGrid.addEventListener('click', async (e) => {
      const card = e.target.closest('.category-card');
      if (card) {
        const category = card.dataset.category;
        this.recipesGrid.innerHTML = Array(8).fill(createRecipeSkeleton()).join('');
        
        const meals = await mealsApi.getMealsByCategory(category);
        appState.set({ meals, activeCategory: category });
        this.searchInput.value = ''; // clear search when category clicked
      }
    });

    // Meal click delegation (navigate to details)
    this.recipesGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.recipe-card');
      if (card) {
        const id = card.dataset.mealId;
        window.location.hash = `#meal/${id}`;
      }
    });
    
    // View Toggle
    document.getElementById('grid-view-btn')?.addEventListener('click', () => {
      this.recipesGrid.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5';
    });
    document.getElementById('list-view-btn')?.addEventListener('click', () => {
      this.recipesGrid.className = 'flex flex-col gap-5'; // Basic list view
    });
  }

  render(state) {
    // Only render if we are on home route
    if (state.currentRoute !== 'home') return;
    
    // Render Categories (only once if not changed, but simple enough to just re-render if small)
    if (state.categories.length > 0 && !this.categoriesGrid.querySelector('.category-card')) {
      this.categoriesGrid.innerHTML = state.categories.map(c => createCategoryCard(c)).join('');
    }
    
    // Render Meals
    if (state.meals && state.meals.length > 0) {
      this.recipesGrid.innerHTML = state.meals.map(m => createMealCard(m)).join('');
      this.recipesCount.textContent = `Showing ${state.meals.length} recipes in ${state.activeCategory}`;
    } else {
      this.recipesGrid.innerHTML = createEmptyState();
      this.recipesCount.textContent = `Showing 0 recipes`;
    }
  }
}
