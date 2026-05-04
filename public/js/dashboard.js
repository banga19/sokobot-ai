/* === SOKOGATE AI - DASHBOARD LOGIC === */

/**
 * Dashboard Application
 * Handles navigation, pipeline drag-n-drop, analytics, and all interactive elements
 */

class Dashboard {
  constructor() {
    this.currentView = 'pipeline';
    this.isSidebarCollapsed = false;
    this.init();
  }

  init() {
    this.bindEvents();
    this.initDragAndDrop();
    this.renderCharts();
    this.updateActiveNav();
  }

  bindEvents() {
    // Sidebar toggle
    const toggleBtn = document.querySelector('.sidebar-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => this.toggleSidebar());
    }

    // Mobile menu
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener('click', () => this.toggleSidebar());
    }

    // Window resize
    window.addEventListener('resize', () => this.handleResize());
  }

  toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('open');
    // On desktop, toggle collapsed state instead of mobile menu
    if (window.innerWidth >= 1024) {
      sidebar.classList.toggle('collapsed');
    }
  }

  handleResize() {
    const sidebar = document.getElementById('sidebar');
    if (window.innerWidth < 1024) {
      sidebar.classList.remove('collapsed');
    }
  }

  switchView(viewName) {
    this.currentView = viewName;

    // Update view containers
    document.querySelectorAll('.view-container').forEach(el => {
      el.classList.remove('active');
    });
    const targetView = document.getElementById(`${viewName}-view`);
    if (targetView) {
      targetView.classList.add('active');
    }

    // Update breadcrumb
    const breadcrumb = document.getElementById('currentView');
    if (breadcrumb) {
      breadcrumb.textContent = viewName.charAt(0).toUpperCase() + viewName.slice(1);
    }

    // Update navigation
    this.updateActiveNav();

    // Close mobile menu if open
    if (window.innerWidth < 1024) {
      document.getElementById('sidebar').classList.remove('open');
    }

    // Render charts if analytics view
    if (viewName === 'analytics') {
      setTimeout(() => this.renderCharts(), 100);
    }
  }

  updateActiveNav() {
    document.querySelectorAll('.nav-item[data-view]').forEach(el => {
      el.classList.toggle('active', el.dataset.view === this.currentView);
    });

    document.querySelectorAll('.mobile-nav-item').forEach(el => {
      el.classList.toggle('active', el.getAttribute('onclick')?.includes(this.currentView));
    });
  }

  // Drag and Drop for Pipeline
  initDragAndDrop() {
    const cards = document.querySelectorAll('.lead-card');
    const columns = document.querySelectorAll('.pipeline-column');

    cards.forEach(card => {
      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', card.dataset.leadId);
        card.classList.add('dragging');
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
      });
    });

    columns.forEach(column => {
      column.addEventListener('dragover', (e) => {
        e.preventDefault();
        column.style.background = 'rgba(242, 169, 32, 0.1)';
      });

      column.addEventListener('dragleave', () => {
        column.style.background = '';
      });

      column.addEventListener('drop', (e) => {
        e.preventDefault();
        column.style.background = '';

        const leadId = e.dataTransfer.getData('text/plain');
        const leadCard = document.querySelector(`[data-lead-id="${leadId}"]`);
        if (leadCard) {
          column.querySelector('.leads-list')?.appendChild(leadCard);
          this.updateColumnCounts();
          this.showNotification('Lead moved successfully');
        }
      });
    });
  }

  updateColumnCounts() {
    document.querySelectorAll('.pipeline-column').forEach(column => {
      const count = column.querySelectorAll('.lead-card').length;
      const countEl = column.querySelector('.column-count');
      if (countEl) {
        countEl.textContent = count;
      }
    });
  }

  // Chart Rendering
  renderCharts() {
    this.renderRevenueChart();
    this.renderDoughnutChart();
  }

  renderRevenueChart() {
    const container = document.getElementById('revenueChart');
    if (!container) return;

    // Clear existing
    container.innerHTML = '';

    const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    const values = [45, 58, 72, 64, 89, 95]; // in 10,000s
    const maxValue = Math.max(...values);

    months.forEach((month, i) => {
      const barWrapper = document.createElement('div');
      barWrapper.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 1; position: relative;';

      const bar = document.createElement('div');
      bar.className = 'chart-bar';
      bar.style.height = `${(values[i] / maxValue) * 100}%`;
      bar.setAttribute('data-value', `KES ${values[i]}0K`);
      bar.title = `KES ${values[i]}0K`;

      const label = document.createElement('div');
      label.className = 'chart-bar-label';
      label.textContent = month;

      barWrapper.appendChild(bar);
      barWrapper.appendChild(label);
      container.appendChild(barWrapper);
    });
  }

   renderDoughnutChart() {
     const canvas = document.getElementById('leadSourcesChart');
     if (!canvas) return;

     // Simple doughnut chart using canvas
     const ctx = canvas.getContext('2d');
     const centerX = canvas.width / 2;
     const centerY = canvas.height / 2;
     const radius = 70;
     const innerRadius = 45;

     // Colors from design system
     const data = [
       { value: 45, color: '#F59E0B', label: 'SMS' },      // Accent Amber
       { value: 32, color: '#10B981', label: 'Email' },   // Success (matches)
       { value: 18, color: '#0EA5E9', label: 'Social' },  // Primary Sky Blue
       { value: 5, color: '#0F172A', label: 'Direct' }    // Slate 900
     ];

    const total = data.reduce((sum, item) => sum + item.value, 0);
    let currentAngle = -Math.PI / 2;

    data.forEach(segment => {
      const sliceAngle = (segment.value / total) * 2 * Math.PI;

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.arc(centerX, centerY, innerRadius, currentAngle + sliceAngle, currentAngle, true);
      ctx.closePath();
      ctx.fillStyle = segment.color;
      ctx.fill();

      currentAngle += sliceAngle;
    });

     // Add center text
     ctx.fillStyle = '#1E293B';  // Slate 800 from design system
     ctx.font = 'bold 16px Inter, sans-serif';
     ctx.textAlign = 'center';
     ctx.textBaseline = 'middle';
     ctx.fillText('Sources', centerX, centerY);
  }

  // Notifications
  showNotification(message, type = 'success') {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      animation: slideUp 0.3s ease-out;
      background: ${type === 'success' ? '#10B981' : '#EF4444'};
      color: white;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'fadeIn 0.3s ease-out reverse';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
}

// Global functions for inline handlers
function switchView(viewName) {
  dashboard.switchView(viewName);
}

function toggleSidebar() {
  dashboard.toggleSidebar();
}

function addNewLead() {
  dashboard.showNotification('Opening lead form...', 'info');
  // In full implementation: open modal
}

// Initialize dashboard
let dashboard;
document.addEventListener('DOMContentLoaded', () => {
  dashboard = new Dashboard();
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl/Cmd + K to focus search
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    const searchInput = document.querySelector('.search-input');
    if (searchInput) searchInput.focus();
  }

  // Escape to close modals
  if (e.key === 'Escape') {
    // Close any open modals
  }
});
