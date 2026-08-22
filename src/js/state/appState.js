class AppState {
  #state = {
    currentRoute: 'home', // home, products, foodlog, meal/:id
    
    // Meals State
    categories: [],
    meals: [],
    activeCategory: 'All Recipes',
    searchQuery: '',
    
    // Product State
    productSearchResults: [],
    
    // Food Log State
    foodLog: [], // Will be loaded from LocalStorage
    dailyTargets: {}
  };

  #subscribers = [];

  constructor() {}

  /**
   * Get a copy of the current state or a specific key
   */
  get(key = null) {
    if (key) {
      return this.#state[key];
    }
    return { ...this.#state };
  }

  /**
   * Update state and notify subscribers
   */
  set(updates) {
    this.#state = { ...this.#state, ...updates };
    this.notify();
  }

  /**
   * Subscribe to state changes
   * @param {Function} callback 
   */
  subscribe(callback) {
    this.#subscribers.push(callback);
    return () => {
      this.#subscribers = this.#subscribers.filter(cb => cb !== callback);
    };
  }

  /**
   * Notify all subscribers
   */
  notify() {
    this.#subscribers.forEach(callback => callback(this.#state));
  }
}

export const appState = new AppState();
