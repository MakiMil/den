/* ============================================================
   Life OS — Diet Module
   Generates daily / weekly / monthly meal plans based on the
   user profile, allows replacing any dish with one click.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  /* Shared plan generator (used by Diet & Menu modules) */
  LifeOS.generatePlan = function (scope) {
    const s = LifeOS.storage;
    const profile = s.get('profile', null);
    if (!profile) return null;

    const mealsPerDay = profile.mealsPerDay || 3;
    const typeOrder =
      mealsPerDay >= 5 ? ['breakfast', 'snack', 'lunch', 'snack', 'dinner'] :
      mealsPerDay === 4 ? ['breakfast', 'lunch', 'snack', 'dinner'] :
      mealsPerDay === 3 ? ['breakfast', 'lunch', 'dinner'] :
      ['breakfast', 'lunch'];

    const favSet = new Set(profile.favorites || []);
    const pool = LifeOS.data.recipes.filter(
      (r) =>
        !(profile.dislikes || []).includes(r.name) &&
        !r.tags.some((t) => (profile.allergies || []).includes(t))
    );

    function pick(type, used, max) {
      let candidates = pool.filter((r) => r.type === type);
      if (!candidates.length) candidates = pool;
      // prefer not over-used; prefer favorites
      candidates.sort((a, b) => {
        const ua = used[a.id] || 0, ub = used[b.id] || 0;
        if (ua !== ub) return ua - ub;
        const fa = favSet.has(a.name) ? 0 : 1, fb = favSet.has(b.name) ? 0 : 1;
        if (fa !== fb) return fa - fb;
        return Math.random() - 0.5;
      });
      const chosen = candidates.find((r) => (used[r.id] || 0) < max) || candidates[0];
      used[chosen.id] = (used[chosen.id] || 0) + 1;
      return {
        recipeId: chosen.id, name: chosen.name, type: chosen.type,
        calories: chosen.calories, protein: chosen.protein, fat: chosen.fat, carbs: chosen.carbs,
      };
    }

    if (scope === 'day') {
      const used = {};
      const meals = typeOrder.map((t) => pick(t, used, 1));
      return { meals };
    }

    if (scope === 'week') {
      const days = {};
      const used = {};
      for (let i = 0; i < 7; i++) {
        const k = U.dateKey(U.addDays(new Date(), i));
        days[k] = { meals: typeOrder.map((t) => pick(t, used, 2)) };
      }
      return days;
    }

    if (scope === 'month') {
      const days = {};
      const used = {};
      for (let i = 0; i < 30; i++) {
        const k = U.dateKey(U.addDays(new Date(), i));
        days[k] = { meals: typeOrder.map((t) => pick(t, used, 6)) };
      }
      return days;
    }
    return null;
  };

  const typeLabel = (t) => ({ breakfast: 'Завтрак', lunch: 'Обед', dinner: 'Ужин', snack: 'Перекус' }[t] || t);

  class DietModule {
    constructor(app) { this.app = app; this.scope = 'day'; }
    render(root) {
      const s = LifeOS.storage;
      if (!s.get('profile', null)) {
        root.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20"/></svg><h3>Заполните профиль</h3><p>Перейдите в настройки, чтобы указать параметры питания</p><button class="btn btn-primary mt-16" data-nav="settings">Настройки</button></div>`;
        root.querySelector('[data-nav]').addEventListener('click', () => this.app.navigate('settings'));
        return;
      }
      root.innerHTML = `
        <div class="section-header flex flex-between flex-center flex-wrap gap-12">
          <div><h1 class="section-title">Рацион</h1><p class="section-subtitle">Автоматически сгенерированный план питания</p></div>
          <button class="btn btn-primary" id="regen">${I.refresh} Сгенерировать</button>
        </div>
        <div class="tabs" id="diet-tabs">
          <button class="tab ${this.scope === 'day' ? 'active' : ''}" data-scope="day">День</button>
          <button class="tab ${this.scope === 'week' ? 'active' : ''}" data-scope="week">Неделя</button>
          <button class="tab ${this.scope === 'month' ? 'active' : ''}" data-scope="month">Месяц</button>
        </div>
        <div id="diet-content"></div>`;

      root.querySelector('#regen').addEventListener('click', () => this.regenerate());
      root.querySelectorAll('#diet-tabs .tab').forEach((t) =>
        t.addEventListener('click', () => { this.scope = t.dataset.scope; this.render(root); })
      );
      this.renderContent(root.querySelector('#diet-content'));
    }

    regenerate() {
      const s = LifeOS.storage;
      const plan = LifeOS.generatePlan(this.scope);
      const diet = s.get('diet', {});
      if (this.scope === 'day') diet.daily = plan;
      else if (this.scope === 'week') diet.weekly = plan;
      else diet.monthly = plan;
      s.set('diet', diet);
      LifeOS.toast('План сгенерирован', 'success');
      this.app.buildShoppingFromDiet();
      this.app.refresh();
    }

    renderContent(el) {
      const s = LifeOS.storage;
      const diet = s.get('diet', {});
      if (this.scope === 'day') {
        const plan = diet.daily || LifeOS.generatePlan('day');
        s.set('diet.daily', plan);
        el.innerHTML = this.renderDay(plan, U.todayKey());
      } else if (this.scope === 'week') {
        const plan = diet.weekly || LifeOS.generatePlan('week');
        s.set('diet.weekly', plan);
        el.innerHTML = Object.keys(plan).map((k) => `
          <div class="card mb-16"><div class="card-header"><div class="card-title">${U.formatDate(k)}</div></div>${this.renderDay(plan[k], k)}</div>`).join('');
      } else {
        const plan = diet.monthly || LifeOS.generatePlan('month');
        s.set('diet.monthly', plan);
        el.innerHTML = Object.keys(plan).map((k) => `
          <div class="card mb-16"><div class="card-header"><div class="card-title">${U.formatDate(k)}</div></div>${this.renderDay(plan[k], k, true)}</div>`).join('');
      }
      this.bind(el);
    }

    renderDay(plan, dateKey, compact) {
      const status = LifeOS.storage.get('dietStatus', {});
      const ds = status[dateKey] || { meals: [] };
      const meals = plan.meals.map((m, i) => {
        const done = ds.meals && ds.meals[i] && ds.meals[i].done;
        return `
          <div class="meal-card">
            <div class="meal-header">
              <span class="meal-type">${typeLabel(m.type)}</span>
              <div class="flex gap-8">
                <button class="btn btn-secondary btn-sm" data-replace="${dateKey}_${i}">${I.swap} Заменить</button>
                <button class="btn btn-${done ? 'success' : 'secondary'} btn-sm" data-cook="${dateKey}_${i}">${done ? I.check + ' Готово' : 'Готовил'}</button>
              </div>
            </div>
            <div class="meal-name">${U.escapeHtml(m.name)}</div>
            <div class="meal-calories">${m.calories} ккал · Б ${m.protein} · Ж ${m.fat} · У ${m.carbs}</div>
          </div>`;
      }).join('');
      return meals;
    }

    bind(el) {
      const s = LifeOS.storage;
      el.querySelectorAll('[data-replace]').forEach((b) =>
        b.addEventListener('click', () => this.replaceDish(b.dataset.replace))
      );
      el.querySelectorAll('[data-cook]').forEach((b) =>
        b.addEventListener('click', () => this.markCooked(b.dataset.cook))
      );
    }

    replaceDish(ref) {
      const [dateKey, idx] = ref.split('_');
      const s = LifeOS.storage;
      const diet = s.get('diet', {});
      let day;
      if (this.scope === 'day') day = diet.daily;
      else if (this.scope === 'week') day = diet.weekly[dateKey];
      else day = diet.monthly[dateKey];
      const meal = day.meals[+idx];
      const profile = s.get('profile', {});
      const favSet = new Set(profile.favorites || []);
      const alts = LifeOS.data.recipes.filter(
        (r) => r.type === meal.type && r.id !== meal.recipeId &&
        !(profile.dislikes || []).includes(r.name) &&
        !r.tags.some((t) => (profile.allergies || []).includes(t))
      );
      if (!alts.length) { LifeOS.toast('Нет альтернатив', 'warning'); return; }
      const choice = alts[Math.floor(Math.random() * alts.length)];
      meal.recipeId = choice.id;
      meal.name = choice.name;
      meal.calories = choice.calories;
      meal.protein = choice.protein; meal.fat = choice.fat; meal.carbs = choice.carbs;
      s.set('diet', diet);
      LifeOS.toast('Блюдо заменено', 'success');
      this.app.refresh();
    }

    markCooked(ref) {
      const [dateKey, idx] = ref.split('_');
      const s = LifeOS.storage;
      const status = s.get('dietStatus', {});
      status[dateKey] = status[dateKey] || { meals: [] };
      status[dateKey].meals[+idx] = { done: !(status[dateKey].meals[+idx] && status[dateKey].meals[+idx].done) };
      s.set('dietStatus', status);
      // update pantry: reduce ingredient quantities
      const diet = s.get('diet', {});
      let day = this.scope === 'day' ? diet.daily : this.scope === 'week' ? diet.weekly[dateKey] : diet.monthly[dateKey];
      const meal = day.meals[+idx];
      const recipe = LifeOS.getRecipeById(meal.recipeId);
      if (recipe) this.app.consumeIngredients(recipe);
      // achievement progress
      const cooked = s.get('achievements', {});
      this.app.incr('cookedMeals', 1);
      this.app.refresh();
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.diet = DietModule;
})(window.LifeOS);
