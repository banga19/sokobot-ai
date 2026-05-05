/* === SOKOGATE AI - DASHBOARD LOGIC === */

/**
 * Dashboard Application
 * Handles navigation, pipeline drag-n-drop, analytics, and all interactive elements
 */

class Dashboard {
  constructor() {
    this.currentView = 'pipeline';
    this.isSidebarCollapsed = false;
    this.leads = [];
    this.init();
  }

  init() {
    this.bindEvents();
    this.initDragAndDrop();
    this.fetchLeads();
    this.fetchStats();
    this.renderCharts();
    this.updateActiveNav();
  }

  bindEvents() {
    const toggleBtn = document.querySelector('.sidebar-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => this.toggleSidebar());
    }

    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener('click', () => this.toggleSidebar());
    }

    window.addEventListener('resize', () => this.handleResize());

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => this.filterLeads(e.target.value));
    }
  }

  toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('open');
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

    document.querySelectorAll('.view-container').forEach(el => {
      el.classList.remove('active');
    });
    const targetView = document.getElementById(`${viewName}-view`);
    if (targetView) {
      targetView.classList.add('active');
    }

    const breadcrumb = document.getElementById('currentView');
    if (breadcrumb) {
      breadcrumb.textContent = viewName.charAt(0).toUpperCase() + viewName.slice(1);
    }

    this.updateActiveNav();

    if (window.innerWidth < 1024) {
      document.getElementById('sidebar').classList.remove('open');
    }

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

  initDragAndDrop() {
    this.initColumnDrops();
    this.bindAllCards();
  }

  initColumnDrops() {
    const columns = document.querySelectorAll('.pipeline-column');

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
          const list = column.querySelector('.leads-list');
          if (list) {
            list.appendChild(leadCard);
            const lead = this.leads.find(l => l.id === leadId);
            if (lead) {
              const statusMap = {
                'new': 'New',
                'contacted': 'Contacted',
                'negotiation': 'Negotiation',
                'won': 'Closed Won'
              };
              lead.status = statusMap[column.dataset.status] || 'New';
            }
            this.updateColumnCounts();
            this.showNotification('Lead moved successfully');
          }
        }
      });
    });
  }

  bindAllCards() {
    document.querySelectorAll('.lead-card').forEach(card => this.bindCardEvents(card));
  }

  bindCardEvents(card) {
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', card.dataset.leadId);
      card.classList.add('dragging');
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
    });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  async fetchLeads() {
    try {
      const res = await fetch('/api/leads');
      if (!res.ok) throw new Error('Failed to fetch leads');
      this.leads = await res.json();
      this.renderLeads();
    } catch (error) {
      console.error(error);
    }
  }

  renderLeads() {
    document.querySelectorAll('.leads-list').forEach(list => list.innerHTML = '');

    const statusMap = {
      'New': 'new',
      'Contacted': 'contacted',
      'Negotiation': 'negotiation',
      'Closed Won': 'won',
      'Closed': 'won'
    };

    this.leads.forEach(lead => {
      const columnId = statusMap[lead.status] || 'new';
      const column = document.querySelector(`.pipeline-column[data-status="${columnId}"]`);
      if (column) {
        const card = this.createLeadCard(lead);
        column.querySelector('.leads-list').appendChild(card);
        this.bindCardEvents(card);
      }
    });

    this.updateColumnCounts();
  }

  createLeadCard(lead) {
    const div = document.createElement('div');
    div.className = 'lead-card';
    div.draggable = true;
    div.dataset.leadId = lead.id;

    const score = lead.score || 0;
    const scoreClass = score >= 80 ? '' : score >= 60 ? 'medium' : 'low';
    const scoreClassAttr = scoreClass ? ` ${scoreClass}` : '';

    const intentTag = lead.intent || 'general';
    const industryTag = lead.leadInfo && lead.leadInfo.industry ? lead.leadInfo.industry : (lead.leadInfo?.company || 'lead');

    div.innerHTML = `
      <div class="lead-header">
        <div class="lead-company">${this.escapeHtml(lead.name || lead.company || 'Unknown')}</div>
        <div class="lead-score${scoreClassAttr}">${score}</div>
      </div>
      <div class="lead-contact">${this.escapeHtml(lead.email || lead.phone || 'No contact')}</div>
      <div class="lead-meta">
        <span class="lead-tag">${this.escapeHtml(intentTag)}</span>
        <span class="lead-tag">${this.escapeHtml(industryTag)}</span>
      </div>
    `;
    return div;
  }

  updateColumnCounts() {
    document.querySelectorAll('.pipeline-column').forEach(column => {
      const count = column.querySelectorAll('.lead-card:not([style*="display: none"])').length;
      const countEl = column.querySelector('.column-count');
      if (countEl) {
        countEl.textContent = count;
      }
    });
  }

  filterLeads(query) {
    const lower = query.toLowerCase();
    document.querySelectorAll('.lead-card').forEach(card => {
      const company = card.querySelector('.lead-company').textContent.toLowerCase();
      const contact = card.querySelector('.lead-contact').textContent.toLowerCase();
      const match = company.includes(lower) || contact.includes(lower);
      card.style.display = match ? '' : 'none';
    });
    this.updateColumnCounts();
  }

  async fetchStats() {
    try {
      const res = await fetch('/api/analytics');
      if (!res.ok) throw new Error('Failed to fetch analytics');
      const data = await res.json();
      const cards = document.querySelectorAll('.stat-card');
      if (cards[0]) cards[0].querySelector('.stat-value').textContent = data.totalLeads;
      if (cards[2]) cards[2].querySelector('.stat-value').textContent = data.qualifiedLeads;
      if (cards[3]) cards[3].querySelector('.stat-value').textContent = data.conversionRate + '%';
    } catch (error) {
      console.error(error);
    }
  }

  renderCharts() {
    this.renderRevenueChart();
    this.renderDoughnutChart();
  }

  renderRevenueChart() {
    const container = document.getElementById('revenueChart');
    if (!container) return;

    container.innerHTML = '';

    const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    const values = [45, 58, 72, 64, 89, 95];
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

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 70;
    const innerRadius = 45;

    const data = [
      { value: 45, color: '#F59E0B', label: 'SMS' },
      { value: 32, color: '#10B981', label: 'Email' },
      { value: 18, color: '#0EA5E9', label: 'Social' },
      { value: 5, color: '#0F172A', label: 'Direct' }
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

    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Sources', centerX, centerY);
  }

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
}

let dashboard;
document.addEventListener('DOMContentLoaded', () => {
  dashboard = new Dashboard();
});

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    const searchInput = document.querySelector('.search-input');
    if (searchInput) searchInput.focus();
  }

  if (e.key === 'Escape') {
    // Close any open modals
  }
});
