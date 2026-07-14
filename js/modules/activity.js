/* ============================================================
   Life OS — Activity Module
   Steps, walks, workouts, cycling, gym, stretching with
   quick-add buttons and daily log.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  const TYPES = [
    { key: 'steps', label: 'Шаги', icon: 'walk', unit: 'шаг', step: 1000 },
    { key: 'walk', label: 'Прогулка', icon: 'walk', unit: 'мин', step: 15 },
    { key: 'workout', label: 'Тренировка', icon: 'dumbbell', unit: 'мин', step: 30 },
    { key: 'cycling', label: 'Велосипед', icon: 'bike', unit: 'мин', step: 20 },
    { key: 'gym', label: 'Спортзал', icon: 'dumbbell', unit: 'мин', step: 45 },
    { key: 'stretch', label: 'Растяжка', icon: 'leaf', unit: 'мин', step: 10 },
  ];

  class ActivityModule {
    constructor(app) { this.app = app; }
    render(root) {
      const s = LifeOS.storage;
      const tk = U.todayKey();
      const rec = s.get('activity.' + tk, {}) || {};

      root.innerHTML = `
        <div class="section-header"><h1 class="section-title">Активность</h1><p class="section-subtitle">${U.formatDate(new Date())}</p></div>
        <div class="grid grid-3 mb-16" id="act-cards"></div>
        <div class="card">
          <div class="card-header"><div class="card-title">${I.activity} Журнал активности</div></div>
          <div id="act-log"></div>
        </div>`;

      root.querySelector('#act-cards').innerHTML = TYPES.map((t) => `
        <div class="stat-card">
          <div class="stat-icon" style="background:var(--accent)22;color:var(--accent)">${I[t.icon]}</div>
          <div class="stat-value">${rec[t.key] || 0} <span class="text-sm text-tertiary">${t.unit}</span></div>
          <div class="stat-label">${t.label}</div>
          <div class="flex gap-8 mt-8">
            <button class="btn btn-secondary btn-sm" data-dec="${t.key}">−</button>
            <button class="btn btn-primary btn-sm" data-inc="${t.key}" data-step="${t.step}">+${t.step}</button>
          </div>
        </div>`).join('');

      root.querySelectorAll('[data-inc]').forEach((b) =>
        b.addEventListener('click', () => this.add(b.dataset.inc, +b.dataset.step))
      );
      root.querySelectorAll('[data-dec]').forEach((b) =>
        b.addEventListener('click', () => this.add(b.dataset.dec, -1 * (TYPES.find((t) => t.key === b.dataset.dec).step)))
      );
      this.renderLog(root.querySelector('#act-log'), rec);
    }

    add(key, amount) {
      const s = LifeOS.storage;
      const tk = U.todayKey();
      const rec = s.get('activity.' + tk, {}) || {};
      rec[key] = Math.max(0, (rec[key] || 0) + amount);
      s.set('activity.' + tk, rec);
      if (key === 'steps') this.app.incr('totalSteps', amount > 0 ? amount : 0);
      LifeOS.toast('Обновлено', 'success');
      this.app.refresh();
    }

    renderLog(el, rec) {
      const entries = TYPES.filter((t) => (rec[t.key] || 0) > 0);
      if (!entries.length) { el.innerHTML = `<div class="empty-state"><p>Сегодня пока нет активности</p></div>`; return; }
      el.innerHTML = entries.map((t) => `
        <div class="activity-item">
          <div class="activity-icon">${I[t.icon]}</div>
          <div class="activity-info"><div class="activity-name">${t.label}</div><div class="activity-meta">${rec[t.key]} ${t.unit}</div></div>
        </div>`).join('');
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.activity = ActivityModule;
})(window.LifeOS);
