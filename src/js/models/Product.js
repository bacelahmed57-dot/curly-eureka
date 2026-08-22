export class Product {
  constructor(data) {
    this.id = data._id || data.code;
    this.name = data.product_name || 'Unknown Product';
    this.brand = data.brands || 'Unknown Brand';
    this.image = data.image_front_url || data.image_url || '';
    this.nutriScore = data.nutriscore_grade ? data.nutriscore_grade.toUpperCase() : 'UNKNOWN';
    
    const nutriments = data.nutriments || {};
    
    // Values per 100g
    this.nutrition = {
      calories: Math.round(nutriments['energy-kcal_100g']) || 0,
      protein: Math.round(nutriments.proteins_100g * 10) / 10 || 0,
      carbs: Math.round(nutriments.carbohydrates_100g * 10) / 10 || 0,
      fat: Math.round(nutriments.fat_100g * 10) / 10 || 0
    };
  }
}
