import { CONFIG } from '../config.js';

class FoodLogService {
  constructor() {
    this.storageKey = 'nutriplan_food_log';
    this.targetsKey = 'nutriplan_targets';
  }

  /**
   * Get all logged items
   */
  getLog() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to parse food log from LocalStorage', e);
      return [];
    }
  }

  /**
   * Add a new item to the log
   */
  addEntry(entry) {
    const log = this.getLog();
    log.push(entry);
    localStorage.setItem(this.storageKey, JSON.stringify(log));
    return log;
  }

  /**
   * Remove an item from the log by ID
   */
  removeEntry(id) {
    const log = this.getLog();
    const updatedLog = log.filter(entry => entry.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(updatedLog));
    return updatedLog;
  }

  /**
   * Clear all log entries
   */
  clearLog() {
    localStorage.setItem(this.storageKey, JSON.stringify([]));
    return [];
  }

  /**
   * Get today's log entries
   */
  getTodayLog() {
    const log = this.getLog();
    const today = new Date().toDateString();
    return log.filter(entry => new Date(entry.timestamp).toDateString() === today);
  }

  /**
   * Get daily totals for today
   */
  getTodayTotals() {
    const todayLog = this.getTodayLog();
    return todayLog.reduce((totals, entry) => {
      totals.calories += (entry.nutrition?.calories || 0);
      totals.protein += (entry.nutrition?.protein || 0);
      totals.carbs += (entry.nutrition?.carbs || 0);
      totals.fat += (entry.nutrition?.fat || 0);
      return totals;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }

  /**
   * Get daily targets
   */
  getTargets() {
    try {
      const data = localStorage.getItem(this.targetsKey);
      return data ? JSON.parse(data) : CONFIG.DEFAULT_NUTRITION_TARGETS;
    } catch (e) {
      return CONFIG.DEFAULT_NUTRITION_TARGETS;
    }
  }

  /**
   * Set daily targets
   */
  setTargets(targets) {
    const current = this.getTargets();
    const updated = { ...current, ...targets };
    localStorage.setItem(this.targetsKey, JSON.stringify(updated));
    return updated;
  }

  /**
   * Get data for weekly chart
   * Returns an array of 7 objects (last 7 days including today)
   */
  getWeeklyData() {
    const log = this.getLog();
    const data = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toDateString();
      
      const dayLog = log.filter(entry => new Date(entry.timestamp).toDateString() === dateString);
      const calories = dayLog.reduce((sum, entry) => sum + (entry.nutrition?.calories || 0), 0);
      
      data.push({
        date: date.toLocaleDateString('en-US', { weekday: 'short' }),
        calories
      });
    }
    
    return data;
  }
}

export const foodLogService = new FoodLogService();
