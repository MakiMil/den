/* ============================================================
   Life OS — Statistics Module
   Charts for diet completion, sleep, water, habits, activity,
   money spent, dishes cooked by day / week / month.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  class StatisticsModule {
    constructor(app) { this.app = app; this.range = 'week'; }
    render(root) {
      root.innerHTML = `
        <div class="section-header"><h1 class="section-title">Статистика</h1><p class="section-subtitle">Аналитика вашей жизни</p></div>
        <div class="tabs" id="stat-tabs">
          <button class="tab ${this.range==='week'?'active':''}" data-r="week">Неделя</button>
          <button class="tab ${this.range==='month'?'active':''}" data-r="month">Месяц</button>
          <button class="tab ${this.range==='year'?'active':''}" data-r="year">Год</button>
        </div>
        <div class="grid grid-4 mb-16" id="stat-cards"></div>
        <div class="grid grid-2">
          <div class="card"><div class="card-header"><div class="card-title">${I.water} Вода (мл/день)</div></div><div class="chart-bar" id="chart-water"></div></div>
          <div class="card"><div class="card-header"><div class="card-title">${I.walk} Шаги</div></div><div class="chart-bar" id="chart-steps"></div></div>
          <div class="card"><div class="card-header"><div class="card-title">${I.diet} Выполнение рациона (%)</div></div><div class="chart-bar" id="chart-diet"></div></div>
          <div class="card"><div class="card-header"><div class="card-title">${I.sleep} Сон (ч)</div></div><div class="chart-bar" id="chart-sleep"></div></div>
        </div>
        <div class="grid grid-2 mt-16">
          <div class="card"><div class="card-header"><div class="card-title">${I.habits} Привычки (выполнено)</div></div><div class="chart-bar" id="chart-habits"></div></div>
          <div class="card"><div class="card-header"><div class="card-title">${I.diet} Приготовлено блюд</div></div><div class="chart-bar" id="chart-cooked"></div></div>
        </div>`;

      root.querySelectorAll('#stat-tabs .tab').forEach((t) =>
        t.addEventListener('click', () => { this.range = t.dataset.r; this.render(root); })
      );
      this.renderCards(root.querySelector('#stat-cards'));
      this.renderCharts(root);
    }

    keys() {
      if (this.range === 'week') return U.getLastDays(7);
      if (this.range === 'month') return U.getLastDays(30);
      return U.getLastDays(365);
    }

    bars(el, values, fmt) {
      const max = Math.max(1, ...values);
      el.innerHTML = values.map((v) => `<div class="chart-bar-item" style="height:${Math.max(2, (v / max) * 100)}%" data-value="${fmt ? fmt(v) : v}"></div>`).join('');
    }

    renderCards(el) {
      const s = LifeOS.storage;
      const keys = this.keys();
      let water = 0, steps = 0, dietDone = 0, dietTotal = 0, sleep = 0;
      keys.forEach((k) => {
        water += s.get('water.' + k, 0);
        steps += (s.get('activity.' + k, {}) || {}).steps || 0;
        const ds = s.get('dietStatus.' + k, { meals: [] });
        const dk = s.get('diet.daily', null);
        if (ds.meals) { ds.meals.forEach((m) => { dietTotal++; if (m.done) dietDone++; }); }
        const sl = s.get('sleep.' + k, {});
        if (sl.duration) sleep += sl.duration;
      });
      const cards = [
        { label: 'Вода всего', value: (water / 1000).toFixed(1) + ' л', icon: I.water },
        { label: 'Шаги всего', value: steps.toLocaleString('ru-RU'), icon: I.walk },
        { label: 'Рацион', value: dietTotal ? Math.round((dietDone / dietTotal) * 100) + '%' : '—', icon: I.diet },
        { label: 'Сон ср.', value: (sleep / keys.length || 0).toFixed(1) + ' ч', icon: I.sleep },
      ];
      el.innerHTML = cards.map((c) => `
        <div class="stat-card"><div class="stat-icon" style="background:var(--accent)22;color:var(--accent)">${c.icon}</div>
        <div class="stat-value">${c.value}</div><div class="stat-label">${c.label}</div></div>`).join('');
    }

    renderCharts(root) {
      const s = LifeOS.storage;
      const keys = this.keys();
      const labels = keys.map((k) => new Date(k).getDate());
      this.bars(root.querySelector('#chart-water'), keys.map((k) => s.get('water.' + k, 0)), (v) => (v / 1000).toFixed(1) + 'л');
      this.bars(root.querySelector('#chart-steps'), keys.map((k) => (s.get('activity.' + k, {}) || {}).steps || 0));
      this.bars(root.querySelector('#chart-diet'), keys.map((k) => {
        const ds = s.get('dietStatus.' + k, { meals: [] });
        if (!ds.meals || !ds.meals.length) return 0;
        const d = ds.meals.filter((m) => m.done).length;
        return Math.round((d / ds.meals.length) * 100);
      }), (v) => v + '%');
      this.bars(root.querySelector('#chart-sleep'), keys.map((k) => (s.get('sleep.' + k, {}) || {}).duration || 0), (v) => v + 'ч');
      this.bars(root.querySelector('#chart-habits'), keys.map((k) => {
        const habits = s.get('habits', []); let n = 0;
        habits.forEach((h) => { if (h.history && h.history[k]) n++; });
        return n;
      }));
      this.bars(root.querySelector('#chart-cooked'), keys.map((k) => {
        const ds = s.get('dietStatus.' + k, { meals: [] });
        return ds.meals ? ds.meals.filter((m) => m.done).length : 0;
      }));
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.statistics = StatisticsModule;
})(window.LifeOS);
