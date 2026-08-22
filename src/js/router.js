import { appState } from './state/appState.js';

export class Router {
  constructor() {
    this.routes = ['home', 'meal', 'products', 'foodlog'];
    this.init();
  }

  init() {
    window.addEventListener('hashchange', () => this.handleRouteChange());
    // Handle initial route
    this.handleRouteChange();
  }

  handleRouteChange() {
    const hash = window.location.hash.slice(1) || 'home'; // default to home
    const parts = hash.split('/');
    const route = parts[0];
    const id = parts[1];

    if (!this.routes.includes(route)) {
      this.navigate('home');
      return;
    }

    // Hide all sections first
    const sections = {
      home: ['search-filters-section', 'meal-categories-section', 'all-recipes-section'],
      meal: ['meal-details'],
      products: ['products-section'],
      foodlog: ['foodlog-section']
    };

    // Hide everything
    Object.values(sections).flat().forEach(sectionId => {
      const el = document.getElementById(sectionId);
      if (el) el.style.display = 'none';
    });

    // Show active route sections
    sections[route].forEach(sectionId => {
      const el = document.getElementById(sectionId);
      if (el) el.style.display = '';
    });

    // Update state
    appState.set({ currentRoute: route, activeMealId: id });
    
    // Update active nav links
    this.updateNavLinks(route);
  }

  navigate(hash) {
    window.location.hash = hash;
  }

  updateNavLinks(route) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.classList.remove('bg-emerald-50', 'text-emerald-700', 'font-semibold');
      link.classList.add('text-gray-600', 'font-medium');
      
      const icon = link.querySelector('i');
      if (icon) {
        icon.classList.remove('text-emerald-600');
      }

      // We match based on text content since hrefs might be empty in starter
      const text = link.textContent.trim().toLowerCase();
      if ((route === 'home' || route === 'meal') && text.includes('meals')) {
        link.classList.add('bg-emerald-50', 'text-emerald-700', 'font-semibold');
        link.classList.remove('text-gray-600', 'font-medium');
      } else if (route === 'products' && text.includes('product')) {
        link.classList.add('bg-emerald-50', 'text-emerald-700', 'font-semibold');
        link.classList.remove('text-gray-600', 'font-medium');
      } else if (route === 'foodlog' && text.includes('food log')) {
        link.classList.add('bg-emerald-50', 'text-emerald-700', 'font-semibold');
        link.classList.remove('text-gray-600', 'font-medium');
      }
    });
  }
}
