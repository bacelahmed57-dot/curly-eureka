export class Meal {
  constructor(data) {
    this.id = data.idMeal;
    this.name = data.strMeal;
    this.category = data.strCategory;
    this.area = data.strArea;
    this.instructions = data.strInstructions;
    this.thumbnail = data.strMealThumb;
    this.tags = data.strTags ? data.strTags.split(',') : [];
    this.youtubeUrl = data.strYoutube;
    
    // Extract ingredients and measurements
    this.ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = data[`strIngredient${i}`];
      const measure = data[`strMeasure${i}`];
      
      if (ingredient && ingredient.trim() !== '') {
        this.ingredients.push({
          ingredient: ingredient.trim(),
          measure: measure ? measure.trim() : ''
        });
      }
    }
    
    // Nutrition defaults (since TheMealDB doesn't have it)
    this.nutrition = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0
    };
  }

  setNutrition(nutritionData) {
    this.nutrition = { ...this.nutrition, ...nutritionData };
  }
}
