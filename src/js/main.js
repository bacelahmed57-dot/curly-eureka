import { appState } from './state/appState.js';
import { Router } from './router.js';
import { MealsRenderer } from './ui/MealsRenderer.js';
import { MealDetailsRenderer } from './ui/MealDetailsRenderer.js';
import { ProductsRenderer } from './ui/ProductsRenderer.js';
import { FoodLogRenderer } from './ui/FoodLogRenderer.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize UI Renderers (they subscribe to state automatically)
  new MealsRenderer();
  new MealDetailsRenderer();
  new ProductsRenderer();
  new FoodLogRenderer();

  // 2. Initialize Router (this handles initial hash and triggers the first display)
  new Router();

  // 3. Setup Global UI Listeners (Sidebar, etc.)
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const menuBtn = document.getElementById('header-menu-btn');
  const closeBtn = document.getElementById('sidebar-close-btn');

  const toggleSidebar = () => {
    if (sidebar.classList.contains('-translate-x-full')) {
      sidebar.classList.remove('-translate-x-full');
      sidebarOverlay.classList.add('active');
    } else {
      sidebar.classList.add('-translate-x-full');
      sidebarOverlay.classList.remove('active');
    }
  };

  menuBtn?.addEventListener('click', toggleSidebar);
  closeBtn?.addEventListener('click', toggleSidebar);
  sidebarOverlay?.addEventListener('click', toggleSidebar);

  // Setup nav links in sidebar to update hash
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const text = link.textContent.trim().toLowerCase();
      if (text.includes('meals')) {
        window.location.hash = '#home';
      } else if (text.includes('product')) {
        window.location.hash = '#products';
      } else if (text.includes('food log')) {
        window.location.hash = '#foodlog';
      }
      
      // Close sidebar on mobile after clicking
      if (window.innerWidth < 1024) { // typical tailwind lg breakpoint
        sidebar.classList.add('-translate-x-full');
        sidebarOverlay.classList.remove('active');
      }
    });
  });
});
