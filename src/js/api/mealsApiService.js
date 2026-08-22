import { BaseApiService } from '../core/BaseApiService.js';
import { CONFIG } from '../config.js';
import { Meal } from '../models/Meal.js';

export class MealsApiService extends BaseApiService {
  /**
   * Fetch all meal categories
   */
  async getCategories() {
    const data = await this.request(`${CONFIG.MEALS_API_BASE}/categories.php`);
    return data.categories || [];
  }

  /**
   * Search meals by name
   */
  async searchMeals(query) {
    const data = await this.request(`${CONFIG.MEALS_API_BASE}/search.php?s=${encodeURIComponent(query)}`);
    return (data.meals || []).map(m => new Meal(m));
  }

  /**
   * Filter meals by category
   */
  async getMealsByCategory(category) {
    const data = await this.request(`${CONFIG.MEALS_API_BASE}/filter.php?c=${encodeURIComponent(category)}`);
    return (data.meals || []).map(m => new Meal(m));
  }
  
  /**
   * Get a random meal (or 25 random ones by repeating since there's no random list endpoint)
   * We will actually use a blank search to get 25 default meals.
   */
  async getDefaultMeals() {
    // A blank search returns a default list (usually ~25 meals in TheMealDB)
    return this.searchMeals('');
  }

  /**
   * Fetch meal details by ID
   */
  async getMealById(id) {
    const data = await this.request(`${CONFIG.MEALS_API_BASE}/lookup.php?i=${id}`);
    if (!data.meals || data.meals.length === 0) return null;
    return new Meal(data.meals[0]);
  }
}

export const mealsApi = new MealsApiService();
