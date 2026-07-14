/* ============================================================
   Life OS — Home Module
   Dashboard: greeting, date, next event, day progress, menu,
   water, steps, mood, task completion %.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  class HomeModule {
    constructor(app) { this.app = app; }
    render(root) {
      const s = LifeOS.storage;
      const profile = s.get('profile', null);
      const name = profile ? profile.name : 'Друг';
      const hour = new Date().getHours();
      const greet = hour < 6 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';

      root.innerHTML = `
        <div class="section-header">
          <h1 class="section-title">${greet}, ${U.escapeHtml(name)} 👋</h1>
          <p class="section-subtitle">${U.formatDate(new Date())} · ${U.weekDaysFull[U.getDayIndex(new Date())]}</p>
        </div>
        <div id="ai-home"></div>
        <div class="grid grid-4" id="home-stats"></div>
        <div class="grid grid-2 mt-16">
          <div class="card">
            <div class="card-header"><div class="card-title">${I.clock} Ближайшее событие</div></div>
            <div id="home-next"></div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">${I.diet} Меню на сегодня</div><button class="btn btn-secondary btn-sm" data-nav="diet">Открыть</button></div>
            <div id="home-menu"></div>
          </div>
        </div>
        <div class="grid grid-3 mt-16">
          <div class="card">
            <div class="card-header"><div class="card-title">${I.water} Вода</div></div>
            <div id="home-water"></div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">${I.walk} Шаги</div></div>
            <div id="home-steps"></div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">${I.leaf} Настроение</div></div>
            <div id="home-mood"></div>
          </div>
        </div>`;

      this.renderAI(root.querySelector('#ai-home'));
      this.renderStats(root.querySelector('#home-stats'));
      this.renderNext(root.querySelector('#home-next'));
      this.renderMenu(root.querySelector('#home-menu'));
      this.renderWater(root.querySelector('#home-water'));
      this.renderSteps(root.querySelector('#home-steps'));
      this.renderMood(root.querySelector('#home-mood'));

      root.querySelectorAll('[data-nav]').forEach((b) =>
        b.addEventListener('click', () => this.app.navigate(b.dataset.nav))
      );
    }

    renderAI(el) {
      const sug = LifeOS.AI.analyze();
      if (!sug.length) { el.innerHTML = ''; return; }
      el.innerHTML = sug.map((x) => `
        <div class="ai-suggestion">
          <span class="ai-suggestion-icon">${I[x.icon] || I.sparkle}</span>
          <div class="ai-suggestion-text">${x.text}</div>
        </div>`).join('');
    }

    renderStats(el) {
      const pct = this.app.dayProgress();
      const cards = [
        { icon: I.target, label: 'Прогресс дня', value: pct + '%', color: 'var(--accent)' },
        { icon: I.check, label: 'Задачи', value: this.app.taskDone() + '/' + this.app.taskTotal(), color: 'var(--success)' },
        { icon: I.diet, label: 'Калории', value: this.app.todayCalories() + ' ккал', color: 'var(--warning)' },
        { icon: I.fire, label: 'Серия', value: this.app.bestStreak() + ' дн', color: 'var(--danger)' },
      ];
      el.innerHTML = cards.map((c) => `
        <div class="stat-card">
          <div class="stat-icon" style="background:${c.color}22;color:${c.color}">${c.icon}</div>
          <div class="stat-value">${c.value}</div>
          <div class="stat-label">${c.label}</div>
        </div>`).join('');
    }

    renderNext(el) {
      const next = this.app.nextEvent();
      if (!next) { el.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24">${''}</svg><p>Нет событий на сегодня</p></div>`; return; }
      el.innerHTML = `
        <div class="schedule-item" style="cursor:default">
          <div class="schedule-time">${next.start}</div>
          <div class="schedule-info">
            <div class="schedule-title">${U.escapeHtml(next.title)}</div>
            <div class="schedule-days">${next.start} – ${next.end}</div>
          </div>
        </div>`;
    }

    renderMenu(el) {
      const meals = this.app.todayMeals();
      if (!meals.length) { el.innerHTML = `<div class="empty-state"><p>Меню не сгенерировано</p></div>`; return; }
      el.innerHTML = meals.map((m) => `
        <div class="meal-card">
          <div class="meal-header">
            <span class="meal-type">${labelOf(m.type)}</span>
            <span class="meal-calories">${m.calories} ккал</span>
          </div>
          <div class="meal-name">${U.escapeHtml(m.name)} ${m.done ? '✅' : ''}</div>
        </div>`).join('');
    }

    renderWater(el) {
      const s = LifeOS.storage;
      const val = s.get('water.' + U.todayKey(), 0);
      const goal = s.get('settings.waterGoal', 2500);
      const pct = Math.min(100, Math.round((val / goal) * 100));
      el.innerHTML = `
        <div class="stat-value">${val} <span class="text-sm text-tertiary">/ ${goal} мл</span></div>
        <div class="progress-bar mt-8"><div class="progress-fill" style="width:${pct}%"></div></div>`;
    }

    renderSteps(el) {
      const s = LifeOS.storage;
      const val = (s.get('activity.' + U.todayKey(), {}) || {}).steps || 0;
      const goal = s.get('settings.stepGoal', 10000);
      const pct = Math.min(100, Math.round((val / goal) * 100));
      el.innerHTML = `
        <div class="stat-value">${val.toLocaleString('ru-RU')} <span class="text-sm text-tertiary">/ ${goal.toLocaleString('ru-RU')}</span></div>
        <div class="progress-bar mt-8"><div class="progress-fill" style="width:${pct}%"></div></div>`;
    }

    renderMood(el) {
      const s = LifeOS.storage;
      const mood = s.get('mood.' + U.todayKey(), null);
      const moods = { '😄': 'Отлично', '🙂': 'Хорошо', '😐': 'Нормально', '😔': 'Грустно', '😡': 'Зло' };
      if (!mood) {
        el.innerHTML = `<div class="mood-selector">${Object.keys(moods).map((m) => `<span class="mood-option" data-mood="${m}">${m}</span>`).join('')}</div>`;
        el.querySelectorAll('.mood-option').forEach((o) =>
          o.addEventListener('click', () => { s.set('mood.' + U.todayKey(), o.dataset.mood); this.renderMood(el); LifeOS.toast('Настроение сохранено'); })
        );
      } else {
        el.innerHTML = `<div style="font-size:48px;text-align:center">${mood}</div><p class="text-center text-tertiary text-sm">${moods[mood] || ''}</p>`;
      }
    }
  }

  function labelOf(t) {
    return { breakfast: 'Завтрак', lunch: 'Обед', dinner: 'Ужин', snack: 'Перекус' }[t] || t;
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.home = HomeModule;
})(window.LifeOS);
