export class FoodLogEntry {
  constructor(type, item) {
    this.id = crypto.randomUUID(); // Unique ID for the log entry
    this.timestamp = Date.now();
    this.type = type; // 'meal' or 'product'
    this.itemId = item.id;
    this.name = item.name;
    this.image = item.thumbnail || item.image || '';
    
    // Copy nutrition values
    this.nutrition = {
      calories: item.nutrition?.calories || 0,
      protein: item.nutrition?.protein || 0,
      carbs: item.nutrition?.carbs || 0,
      fat: item.nutrition?.fat || 0
    };
    
    if (this.type === 'product') {
      this.brand = item.brand;
    } else {
      this.category = item.category;
    }
  }
}
