// HTML templates for UI components

export const createLoadingSpinner = () => `
  <div class="flex items-center justify-center py-12">
    <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
  </div>
`;

export const createEmptyState = (message = "No items found", submessage = "Try searching for something else") => `
  <div class="flex flex-col items-center justify-center py-12 text-center col-span-full w-full">
    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
      <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
    </div>
    <p class="text-gray-500 text-lg">${message}</p>
    <p class="text-gray-400 text-sm mt-2">${submessage}</p>
  </div>
`;

export const createMealCard = (meal) => `
  <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-meal-id="${meal.id}">
    <div class="relative h-48 overflow-hidden">
      <img
        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        src="${meal.thumbnail}/preview"
        alt="${meal.name}"
        loading="lazy"
      />
      <div class="absolute bottom-3 left-3 flex gap-2">
        <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">
          ${meal.category || 'Meal'}
        </span>
        <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">
          ${meal.area || 'World'}
        </span>
      </div>
    </div>
    <div class="p-4">
      <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
        ${meal.name}
      </h3>
      <div class="flex items-center justify-between text-xs mt-3">
        <span class="font-semibold text-gray-900">
          <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
          ${meal.category || 'Meal'}
        </span>
        <span class="font-semibold text-gray-500">
          <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
          ${meal.area || 'World'}
        </span>
      </div>
    </div>
  </div>
`;

export const createCategoryCard = (category) => `
  <div class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group" data-category="${category.strCategory}">
    <div class="flex items-center gap-2.5">
      <div class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
        <img src="${category.strCategoryThumb}" alt="${category.strCategory}" class="w-6 h-6 object-contain" />
      </div>
      <div>
        <h3 class="text-sm font-bold text-gray-900">${category.strCategory}</h3>
      </div>
    </div>
  </div>
`;

export const createProductCard = (product) => `
  <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-gray-100 flex flex-col h-full relative" data-product-id="${product.id}">
    <div class="absolute top-3 right-3 z-10 flex gap-2">
       ${product.nutriScore && product.nutriScore !== 'UNKNOWN' ? 
        `<span class="px-2.5 py-1 bg-white/95 backdrop-blur-sm shadow-sm text-xs font-bold rounded-lg border border-gray-100 flex items-center gap-1">
          <span class="text-gray-500 text-[10px] uppercase tracking-wider">Score</span>
          <span class="${getNutriScoreColorClass(product.nutriScore)} text-sm">${product.nutriScore}</span>
        </span>` : ''}
    </div>
    
    <div class="relative h-48 p-6 bg-gray-50 flex items-center justify-center group">
      ${product.image ? 
        `<img src="${product.image}" alt="${product.name}" class="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500" loading="lazy" />` : 
        `<i class="fa-solid fa-box text-gray-300 text-4xl"></i>`}
    </div>

    <div class="p-5 flex flex-col flex-1 border-t border-gray-100">
      <div class="mb-4">
        <span class="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1 block">
          ${product.brand}
        </span>
        <h3 class="text-base font-bold text-gray-900 leading-snug line-clamp-2">
          ${product.name}
        </h3>
      </div>

      <div class="mt-auto pt-4 border-t border-gray-50">
        <div class="grid grid-cols-4 gap-2 mb-4">
          <div class="text-center">
            <span class="block text-xs text-gray-500 mb-1">Cal</span>
            <span class="block text-sm font-bold text-emerald-600">${product.nutrition.calories}</span>
          </div>
          <div class="text-center">
            <span class="block text-xs text-gray-500 mb-1">Pro</span>
            <span class="block text-sm font-bold text-gray-900">${product.nutrition.protein}g</span>
          </div>
          <div class="text-center">
            <span class="block text-xs text-gray-500 mb-1">Carb</span>
            <span class="block text-sm font-bold text-gray-900">${product.nutrition.carbs}g</span>
          </div>
          <div class="text-center">
            <span class="block text-xs text-gray-500 mb-1">Fat</span>
            <span class="block text-sm font-bold text-gray-900">${product.nutrition.fat}g</span>
          </div>
        </div>

        <button class="log-product-btn w-full py-2.5 bg-gray-900 text-white rounded-lg font-medium text-sm hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2" data-product-id="${product.id}">
          <i class="fa-solid fa-plus text-xs"></i>
          Log Product
        </button>
      </div>
    </div>
  </div>
`;

function getNutriScoreColorClass(score) {
  switch (score) {
    case 'A': return 'text-green-600';
    case 'B': return 'text-lime-500';
    case 'C': return 'text-yellow-500';
    case 'D': return 'text-orange-500';
    case 'E': return 'text-red-600';
    default: return 'text-gray-500';
  }
}

export const createCategorySkeleton = () => `
  <div class="bg-gray-100 rounded-xl p-3 animate-pulse border border-transparent">
    <div class="flex items-center gap-2.5">
      <div class="w-9 h-9 bg-gray-200 rounded-lg"></div>
      <div class="flex-1">
        <div class="h-4 bg-gray-200 rounded w-16 mb-1"></div>
        <div class="h-3 bg-gray-200 rounded w-12"></div>
      </div>
    </div>
  </div>
`;

export const createRecipeSkeleton = () => `
  <div class="bg-white rounded-xl overflow-hidden shadow-sm animate-pulse border border-gray-100">
    <div class="h-48 bg-gray-200"></div>
    <div class="p-4">
      <div class="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
      <div class="h-3 bg-gray-200 rounded w-full mb-1"></div>
      <div class="h-3 bg-gray-200 rounded w-2/3 mb-3"></div>
      <div class="flex justify-between items-center mt-3">
        <div class="h-4 bg-gray-200 rounded w-16"></div>
        <div class="h-4 bg-gray-200 rounded w-12"></div>
      </div>
    </div>
  </div>
`;

export const createProductSkeleton = () => `
  <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm animate-pulse border border-gray-100 flex flex-col h-full">
    <div class="h-48 bg-gray-200 p-6 flex items-center justify-center"></div>
    <div class="p-5 flex flex-col flex-1 border-t border-gray-100">
      <div class="mb-4">
        <div class="h-3 bg-gray-200 rounded w-1/3 mb-2"></div>
        <div class="h-5 bg-gray-200 rounded w-3/4"></div>
      </div>
      <div class="mt-auto pt-4 border-t border-gray-50">
        <div class="grid grid-cols-4 gap-2 mb-4">
          <div class="h-10 bg-gray-200 rounded"></div>
          <div class="h-10 bg-gray-200 rounded"></div>
          <div class="h-10 bg-gray-200 rounded"></div>
          <div class="h-10 bg-gray-200 rounded"></div>
        </div>
        <div class="h-10 bg-gray-200 rounded w-full"></div>
      </div>
    </div>
  </div>
`;
