/* ============================================================
   Life OS — Menu Generator Module
   Generates fresh menus and lets the user manually swap any
   dish for another from a curated list.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  const typeLabel = (t) => ({ breakfast: 'Завтрак', lunch: 'Обед', dinner: 'Ужин', snack: 'Перекус' }[t] || t);

  class MenuModule {
    constructor(app) { this.app = app; this.scope = 'day'; }
    render(root) {
      const s = LifeOS.storage;
      if (!s.get('profile', null)) {
        root.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/></svg><h3>Сначала заполните профиль</h3><p>Укажите параметры в настройках</p><button class="btn btn-primary mt-16" data-nav="settings">Настройки</button></div>`;
        root.querySelector('[data-nav]').addEventListener('click', () => this.app.navigate('settings'));
        return;
      }
      root.innerHTML = `
        <div class="section-header flex flex-between flex-center flex-wrap gap-12">
          <div><h1 class="section-title">Генератор меню</h1><p class="section-subtitle">Создавайте и заменяйте блюда в один клик</p></div>
          <button class="btn btn-primary" id="gen-new">${I.sparkle} Новое меню</button>
        </div>
        <div class="tabs" id="menu-tabs">
          <button class="tab ${this.scope === 'day' ? 'active' : ''}" data-scope="day">День</button>
          <button class="tab ${this.scope === 'week' ? 'active' : ''}" data-scope="week">Неделя</button>
        </div>
        <div id="menu-content"></div>`;

      root.querySelector('#gen-new').addEventListener('click', () => this.generateNew());
      root.querySelectorAll('#menu-tabs .tab').forEach((t) =>
        t.addEventListener('click', () => { this.scope = t.dataset.scope; this.render(root); })
      );
      this.renderContent(root.querySelector('#menu-content'));
    }

    generateNew() {
      const s = LifeOS.storage;
      const plan = LifeOS.generatePlan(this.scope);
      const diet = s.get('diet', {});
      if (this.scope === 'day') diet.daily = plan;
      else diet.weekly = plan;
      s.set('diet', diet);
      LifeOS.toast('Новое меню готово', 'success');
      this.app.buildShoppingFromDiet();
      this.app.refresh();
    }

    renderContent(el) {
      const s = LifeOS.storage;
      const diet = s.get('diet', {});
      if (this.scope === 'day') {
        const plan = diet.daily || LifeOS.generatePlan('day');
        s.set('diet.daily', plan);
        el.innerHTML = `<div class="card">${this.renderDay(plan, U.todayKey())}</div>`;
      } else {
        const plan = diet.weekly || LifeOS.generatePlan('week');
        s.set('diet.weekly', plan);
        el.innerHTML = Object.keys(plan).map((k) => `
          <div class="card mb-16"><div class="card-header"><div class="card-title">${U.formatDate(k)}</div></div>${this.renderDay(plan[k], k)}</div>`).join('');
      }
      this.bind(el);
    }

    renderDay(plan, dateKey) {
      const status = LifeOS.storage.get('dietStatus', {});
      const ds = status[dateKey] || { meals: [] };
      return plan.meals.map((m, i) => {
        const done = ds.meals && ds.meals[i] && ds.meals[i].done;
        return `
          <div class="meal-card">
            <div class="meal-header">
              <span class="meal-type">${typeLabel(m.type)}</span>
              <div class="flex gap-8">
                <button class="btn btn-secondary btn-sm" data-pick="${dateKey}_${i}">${I.swap} Выбрать</button>
                <button class="btn btn-${done ? 'success' : 'secondary'} btn-sm" data-done="${dateKey}_${i}">${done ? '✅ Готово' : 'Готовил'}</button>
              </div>
            </div>
            <div class="meal-name">${U.escapeHtml(m.name)}</div>
            <div class="meal-calories">${m.calories} ккал · Белки ${m.protein}г · Жиры ${m.fat}г · Углеводы ${m.carbs}г</div>
          </div>`;
      }).join('');
    }

    bind(el) {
      el.querySelectorAll('[data-pick]').forEach((b) =>
        b.addEventListener('click', () => this.pickDish(b.dataset.pick))
      );
      el.querySelectorAll('[data-done]').forEach((b) =>
        b.addEventListener('click', () => this.markDone(b.dataset.done))
      );
    }

    pickDish(ref) {
      const [dateKey, idx] = ref.split('_');
      const s = LifeOS.storage;
      const diet = s.get('diet', {});
      const day = this.scope === 'day' ? diet.daily : diet.weekly[dateKey];
      const meal = day.meals[+idx];
      const profile = s.get('profile', {});
      const alts = LifeOS.data.recipes.filter(
        (r) => r.type === meal.type && r.id !== meal.recipeId &&
        !(profile.dislikes || []).includes(r.name) &&
        !r.tags.some((t) => (profile.allergies || []).includes(t))
      );
      const opts = alts.map((r) => `
        <div class="list-item" data-choose="${r.id}" style="cursor:pointer">
          <div class="activity-icon">${r.emoji}</div>
          <div class="activity-info"><div class="activity-name">${U.escapeHtml(r.name)}</div><div class="activity-meta">${r.calories} ккал · ${r.time} мин</div></div>
        </div>`).join('') || '<p class="text-tertiary">Нет альтернатив</p>';

      LifeOS.modal('Выберите блюдо', `<div id="pick-list">${opts}</div>`, [
        { label: 'Закрыть', cls: 'btn-secondary', onClick: () => LifeOS.closeModal() },
      ]);
      const pl = document.getElementById('pick-list');
      if (pl) pl.querySelectorAll('[data-choose]').forEach((item) =>
        item.addEventListener('click', () => {
          const r = LifeOS.getRecipeById(item.dataset.choose);
          meal.recipeId = r.id; meal.name = r.name; meal.calories = r.calories;
          meal.protein = r.protein; meal.fat = r.fat; meal.carbs = r.carbs;
          s.set('diet', diet);
          LifeOS.closeModal();
          LifeOS.toast('Блюдо выбрано', 'success');
          this.app.refresh();
        })
      );
    }

    markDone(ref) {
      const [dateKey, idx] = ref.split('_');
      const s = LifeOS.storage;
      const status = s.get('dietStatus', {});
      status[dateKey] = status[dateKey] || { meals: [] };
      status[dateKey].meals[+idx] = { done: !(status[dateKey].meals[+idx] && status[dateKey].meals[+idx].done) };
      s.set('dietStatus', status);
      const diet = s.get('diet', {});
      const day = this.scope === 'day' ? diet.daily : diet.weekly[dateKey];
      const recipe = LifeOS.getRecipeById(day.meals[+idx].recipeId);
      if (recipe) this.app.consumeIngredients(recipe);
      this.app.incr('cookedMeals', 1);
      this.app.refresh();
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.menu = MenuModule;
})(window.LifeOS);
