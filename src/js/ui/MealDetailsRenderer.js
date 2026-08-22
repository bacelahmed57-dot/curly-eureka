import { appState } from '../state/appState.js';
import { mealsApi } from '../api/mealsApiService.js';
import { nutritionApi } from '../api/nutritionApiService.js';
import { foodLogService } from '../services/foodLogService.js';
import { FoodLogEntry } from '../models/FoodLogEntry.js';

export class MealDetailsRenderer {
  constructor() {
    this.container = document.getElementById('meal-details');
    this.bindEvents();
    
    appState.subscribe(state => {
      if (state.currentRoute === 'meal' && state.activeMealId) {
        this.loadMeal(state.activeMealId);
      }
    });
  }

  bindEvents() {
    document.getElementById('back-to-meals-btn')?.addEventListener('click', () => {
      window.location.hash = '#home';
    });
    
    document.getElementById('log-meal-btn')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const meal = this.currentMeal;
      if (meal) {
        const entry = new FoodLogEntry('meal', meal);
        foodLogService.addEntry(entry);
        
        // Show success alert using SweetAlert2
        if (window.Swal) {
          Swal.fire({
            icon: 'success',
            title: 'Logged!',
            text: `${meal.name} added to your Food Log.`,
            timer: 2000,
            showConfirmButton: false
          });
        }
      }
    });
  }

  async loadMeal(id) {
    // Basic loading state
    this.container.style.opacity = '0.5';
    
    const meal = await mealsApi.getMealById(id);
    if (!meal) {
      window.location.hash = '#home'; // fallback
      return;
    }
    
    // Fetch nutrition via fallback USDA
    const nutrition = await nutritionApi.getNutritionForMeal(meal.name);
    meal.setNutrition(nutrition);
    this.currentMeal = meal; // Store for logging
    
    this.render(meal);
    this.container.style.opacity = '1';
  }

  render(meal) {
    // Hero
    this.container.querySelector('h1').textContent = meal.name;
    this.container.querySelector('img').src = meal.thumbnail;
    
    // Tags
    const tagsContainer = this.container.querySelector('.absolute.bottom-0 .flex.items-center.gap-3.mb-3');
    if (tagsContainer) {
      tagsContainer.innerHTML = `
        <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${meal.category || ''}</span>
        <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${meal.area || ''}</span>
      `;
    }

    // Ingredients
    const ingContainer = this.container.querySelector('.grid.grid-cols-1.md\\:grid-cols-2');
    if (ingContainer) {
      ingContainer.innerHTML = meal.ingredients.map(ing => `
        <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
          <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />
          <span class="text-gray-700">
            <span class="font-medium text-gray-900">${ing.measure}</span> ${ing.ingredient}
          </span>
        </div>
      `).join('');
    }

    // Instructions (split by sentences roughly)
    const instContainer = this.container.querySelector('.space-y-4');
    if (instContainer) {
      const steps = meal.instructions.split('.').filter(s => s.trim().length > 0);
      instContainer.innerHTML = steps.map((step, i) => `
        <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
          <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
            ${i + 1}
          </div>
          <p class="text-gray-700 leading-relaxed pt-2">${step.trim()}.</p>
        </div>
      `).join('');
    }

    // Video
    const iframe = this.container.querySelector('iframe');
    if (iframe && meal.youtubeUrl) {
      const videoId = meal.youtubeUrl.split('v=')[1];
      if (videoId) {
        iframe.src = `https://www.youtube.com/embed/${videoId}`;
        iframe.parentElement.style.display = '';
      } else {
        iframe.parentElement.style.display = 'none';
      }
    } else if (iframe) {
      iframe.parentElement.style.display = 'none';
    }

    // Nutrition
    document.getElementById('hero-calories').textContent = `${meal.nutrition.calories} cal/serving`;
    
    const nutContainer = document.getElementById('nutrition-facts-container');
    if (nutContainer) {
      const totalMacros = meal.nutrition.protein + meal.nutrition.carbs + meal.nutrition.fat;
      const getPct = (val) => totalMacros > 0 ? (val / totalMacros * 100) : 0;
      
      nutContainer.innerHTML = `
        <p class="text-sm text-gray-500 mb-4">Approximate Nutrition (per serving)</p>

        <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">
          <p class="text-sm text-gray-600">Calories per serving</p>
          <p class="text-4xl font-bold text-emerald-600">${meal.nutrition.calories}</p>
        </div>

        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span class="text-gray-700">Protein</span>
            </div>
            <span class="font-bold text-gray-900">${meal.nutrition.protein}g</span>
          </div>
          <div class="w-full bg-gray-100 rounded-full h-2">
            <div class="bg-emerald-500 h-2 rounded-full" style="width: ${getPct(meal.nutrition.protein)}%"></div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-blue-500"></div>
              <span class="text-gray-700">Carbs</span>
            </div>
            <span class="font-bold text-gray-900">${meal.nutrition.carbs}g</span>
          </div>
          <div class="w-full bg-gray-100 rounded-full h-2">
            <div class="bg-blue-500 h-2 rounded-full" style="width: ${getPct(meal.nutrition.carbs)}%"></div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-purple-500"></div>
              <span class="text-gray-700">Fat</span>
            </div>
            <span class="font-bold text-gray-900">${meal.nutrition.fat}g</span>
          </div>
          <div class="w-full bg-gray-100 rounded-full h-2">
            <div class="bg-purple-500 h-2 rounded-full" style="width: ${getPct(meal.nutrition.fat)}%"></div>
          </div>
        </div>
      `;
    }
  }
}
