import { appState } from '../state/appState.js';
import { foodLogService } from '../services/foodLogService.js';

export class FoodLogRenderer {
  constructor() {
    this.listContainer = document.getElementById('logged-items-list');
    this.dateEl = document.getElementById('foodlog-date');
    this.clearBtn = document.getElementById('clear-foodlog');
    
    this.bindEvents();
    
    // Subscribe to state to refresh when navigating to food log
    appState.subscribe(state => {
      if (state.currentRoute === 'foodlog') {
        this.render();
      }
    });
  }

  bindEvents() {
    // Clear all
    this.clearBtn?.addEventListener('click', () => {
      if (window.Swal) {
        Swal.fire({
          title: 'Are you sure?',
          text: "This will clear today's log!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#059669', // emerald-600
          cancelButtonColor: '#d33',
          confirmButtonText: 'Yes, clear it!'
        }).then((result) => {
          if (result.isConfirmed) {
            foodLogService.clearLog();
            this.render();
            Swal.fire('Cleared!', 'Your food log has been emptied.', 'success');
          }
        });
      } else {
        if (confirm('Clear entire food log?')) {
          foodLogService.clearLog();
          this.render();
        }
      }
    });

    // Remove item delegation
    this.listContainer?.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('.remove-item-btn');
      if (removeBtn) {
        const id = removeBtn.dataset.id;
        foodLogService.removeEntry(id);
        this.render();
      }
    });
  }

  render() {
    this.renderDate();
    this.renderList();
    this.renderProgressBars();
    this.renderChart();
  }

  renderDate() {
    if (this.dateEl) {
      this.dateEl.textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
      });
    }
  }

  renderList() {
    if (!this.listContainer) return;
    
    const todayLog = foodLogService.getTodayLog();
    
    if (todayLog.length === 0) {
      this.listContainer.innerHTML = `
        <div class="text-center py-8 text-gray-500">
          <i class="fa-solid fa-plate-wheat text-3xl mb-3 text-gray-300"></i>
          <p>No food logged yet today.</p>
        </div>
      `;
      return;
    }

    this.listContainer.innerHTML = todayLog.map(entry => `
      <div class="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:shadow-md transition-shadow bg-white">
        <div class="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-gray-50">
          ${entry.image 
            ? `<img src="${entry.image}" class="w-full h-full object-cover" alt="${entry.name}">`
            : `<div class="w-full h-full flex items-center justify-center"><i class="fa-solid fa-utensils text-gray-400"></i></div>`
          }
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="font-bold text-gray-900 truncate">${entry.name}</h4>
          <p class="text-xs text-gray-500 mt-1">${entry.type === 'meal' ? entry.category : entry.brand}</p>
        </div>
        <div class="text-right">
          <p class="font-bold text-emerald-600">${entry.nutrition.calories} cal</p>
          <div class="text-[10px] text-gray-500 flex gap-2 mt-1">
            <span>P: ${entry.nutrition.protein}g</span>
            <span>C: ${entry.nutrition.carbs}g</span>
            <span>F: ${entry.nutrition.fat}g</span>
          </div>
        </div>
        <button class="remove-item-btn w-8 h-8 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 flex items-center justify-center transition-colors shrink-0" data-id="${entry.id}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `).join('');
  }

  renderProgressBars() {
    const totals = foodLogService.getTodayTotals();
    const targets = foodLogService.getTargets();

    // Calories
    const calEl = document.getElementById('foodlog-today-section');
    if (calEl) {
      const calTitle = calEl.querySelector('h3.text-3xl');
      if (calTitle) calTitle.textContent = totals.calories;
      
      const calSubtitle = calEl.querySelector('p.text-sm');
      if (calSubtitle) calSubtitle.textContent = `/ ${targets.calories} kcal`;

      // Warning color if exceeded
      if (totals.calories > targets.calories && calTitle) {
        calTitle.classList.remove('text-emerald-600');
        calTitle.classList.add('text-red-600');
      } else if (calTitle) {
        calTitle.classList.add('text-emerald-600');
        calTitle.classList.remove('text-red-600');
      }
    }

    const updateBar = (name, val, target, colorClass) => {
      // Find the label span e.g. "Protein", then find sibling for value and next div for bar
      const labels = document.querySelectorAll('#foodlog-today-section .text-gray-700');
      let targetLabel = null;
      labels.forEach(l => { if (l.textContent.includes(name)) targetLabel = l; });
      
      if (targetLabel) {
        const valSpan = targetLabel.parentElement.nextElementSibling;
        if (valSpan) valSpan.textContent = `${val}g`;
        
        const barContainer = targetLabel.parentElement.parentElement.nextElementSibling;
        if (barContainer) {
          const bar = barContainer.querySelector('div');
          let pct = (val / target) * 100;
          if (pct > 100) pct = 100; // cap width at 100%
          
          if (bar) {
            bar.style.width = `${pct}%`;
            if (val > target) {
              // Turn red if over macro target
              bar.className = 'bg-red-500 h-2 rounded-full transition-all duration-1000';
            } else {
              bar.className = `bg-${colorClass} h-2 rounded-full transition-all duration-1000`;
            }
          }
        }
      }
    };

    updateBar('Protein', totals.protein, targets.protein, 'emerald-500');
    updateBar('Carbs', totals.carbs, targets.carbs, 'blue-500');
    updateBar('Fat', totals.fat, targets.fat, 'purple-500');
  }

  renderChart() {
    const chartDiv = document.getElementById('weekly-chart');
    if (!chartDiv || !window.Plotly) return;

    const weeklyData = foodLogService.getWeeklyData();
    const targets = foodLogService.getTargets();
    
    const trace = {
      x: weeklyData.map(d => d.date),
      y: weeklyData.map(d => d.calories),
      type: 'bar',
      marker: {
        color: weeklyData.map(d => d.calories > targets.calories ? '#ef4444' : '#10b981')
      },
      name: 'Calories'
    };

    const targetLine = {
      x: weeklyData.map(d => d.date),
      y: weeklyData.map(() => targets.calories),
      type: 'scatter',
      mode: 'lines',
      line: {
        color: '#6366f1',
        dash: 'dash',
        width: 2
      },
      name: 'Target'
    };

    const layout = {
      margin: { t: 10, b: 30, l: 40, r: 10 },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      showlegend: false,
      xaxis: { fixedrange: true },
      yaxis: { fixedrange: true, gridcolor: '#f3f4f6' }
    };

    Plotly.newPlot(chartDiv, [trace, targetLine], layout, { displayModeBar: false, responsive: true });
  }
}
