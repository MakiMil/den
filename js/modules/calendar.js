/* ============================================================
   Life OS — Calendar Module
   Month view with schedule events and daily hints.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  class CalendarModule {
    constructor(app) { this.app = app; this.view = new Date(); }
    render(root) {
      this.root = root;
      root.innerHTML = `
        <div class="section-header flex flex-between flex-center flex-wrap gap-12">
          <div><h1 class="section-title">Календарь</h1><p class="section-subtitle" id="cal-sub"></p></div>
          <div class="flex gap-8">
            <button class="btn btn-secondary btn-icon" id="cal-prev">‹</button>
            <button class="btn btn-secondary" id="cal-today">Сегодня</button>
            <button class="btn btn-secondary btn-icon" id="cal-next">›</button>
          </div>
        </div>
        <div class="card">
          <div class="calendar-grid" id="cal-grid"></div>
          <div id="cal-detail" class="mt-16"></div>
        </div>`;
      root.querySelector('#cal-prev').addEventListener('click', () => { this.view = U.addDays(this.view, -30); this.renderGrid(); });
      root.querySelector('#cal-next').addEventListener('click', () => { this.view = U.addDays(this.view, 30); this.renderGrid(); });
      root.querySelector('#cal-today').addEventListener('click', () => { this.view = new Date(); this.renderGrid(); });
      this.renderGrid();
    }

    renderGrid() {
      const root = this.root;
      const grid = root.querySelector('#cal-grid');
      const sub = root.querySelector('#cal-sub');
      const y = this.view.getFullYear(), m = this.view.getMonth();
      sub.textContent = `${U.monthNames[m]} ${y}`;
      const first = new Date(y, m, 1);
      const startDay = U.getDayIndex(first);
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      const prevDays = new Date(y, m, 0).getDate();
      const todayKey = U.todayKey();

      let cells = '';
      for (let i = startDay - 1; i >= 0; i--) cells += `<div class="calendar-day other-month">${prevDays - i}</div>`;
      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(y, m, d);
        const key = U.dateKey(date);
        const dayIdx = U.getDayIndex(date);
        const hasEvents = this.dayEvents(dayIdx).length > 0;
        const cls = 'calendar-day' + (key === todayKey ? ' today' : '') + (hasEvents ? ' has-events' : '');
        cells += `<div class="${cls}" data-key="${key}">${d}</div>`;
      }
      const total = startDay + daysInMonth;
      const tail = (7 - (total % 7)) % 7;
      for (let i = 1; i <= tail; i++) cells += `<div class="calendar-day other-month">${i}</div>`;
      grid.innerHTML = U.weekDays.map((w) => `<div class="calendar-day-header">${w}</div>`).join('') + cells;

      grid.querySelectorAll('.calendar-day[data-key]').forEach((c) =>
        c.addEventListener('click', () => this.showDetail(c.dataset.key))
      );
      this.showDetail(todayKey);
    }

    dayEvents(dayIdx) {
      return LifeOS.storage.get('schedule', []).filter((e) => e.days.includes(dayIdx));
    }

    showDetail(key) {
      const el = this.root.querySelector('#cal-detail');
      const dayIdx = U.getDayIndex(key);
      const evs = this.dayEvents(dayIdx);
      const meals = this.app.dietForDate(key);
      el.innerHTML = `
        <h3 class="mb-16">${U.formatDate(key)}</h3>
        <div class="card-title mb-8">${I.clock} События</div>
        ${evs.length ? evs.map((e) => `<div class="list-item"><div class="schedule-info"><div class="schedule-title">${U.escapeHtml(e.title)}</div><div class="schedule-days">${e.start}–${e.end}</div></div></div>`).join('') : '<p class="text-tertiary text-sm">Нет событий</p>'}
        <div class="card-title mb-8 mt-16">${I.diet} Питание</div>
        ${meals.length ? meals.map((m) => `<div class="meal-card"><div class="meal-header"><span class="meal-type">${({breakfast:'Завтрак',lunch:'Обед',dinner:'Ужин',snack:'Перекус'}[m.type])}</span></div><div class="meal-name">${U.escapeHtml(m.name)}</div></div>`).join('') : '<p class="text-tertiary text-sm">Нет плана</p>'}`;
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.calendar = CalendarModule;
})(window.LifeOS);
