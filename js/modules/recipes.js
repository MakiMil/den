/* ============================================================
   Life OS — Recipes Module
   Browse all recipes with search; view ingredients, steps,
   nutrition and time. Open any dish added to the diet.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  class RecipesModule {
    constructor(app) { this.app = app; this.query = ''; }
    render(root) {
      const all = LifeOS.data.recipes;
      root.innerHTML = `
        <div class="section-header">
          <h1 class="section-title">Рецепты</h1>
          <p class="section-subtitle">${all.length} блюд в базе</p>
        </div>
        <div class="search-bar">
          ${I.search}
          <input type="text" id="recipe-search" placeholder="Поиск по названию или ингредиенту..." value="${U.escapeHtml(this.query)}">
        </div>
        <div class="grid grid-3" id="recipe-grid"></div>`;

      const input = root.querySelector('#recipe-search');
      input.addEventListener('input', () => { this.query = input.value; this.renderGrid(root.querySelector('#recipe-grid')); });
      this.renderGrid(root.querySelector('#recipe-grid'));
    }

    renderGrid(el) {
      const q = this.query.toLowerCase();
      const list = LifeOS.data.recipes.filter(
        (r) => !q || r.name.toLowerCase().includes(q) || r.ingredients.some((i) => i.name.toLowerCase().includes(q)) || r.tags.some((t) => t.includes(q))
      );
      if (!list.length) { el.innerHTML = `<div class="empty-state"><p>Ничего не найдено</p></div>`; return; }
      el.innerHTML = list.map((r) => `
        <div class="recipe-card" data-id="${r.id}">
          <div class="recipe-card-image">${r.emoji}</div>
          <div class="recipe-card-body">
            <div class="recipe-card-title">${U.escapeHtml(r.name)}</div>
            <div class="recipe-card-meta">
              <span>${I.clock} ${r.time} мин</span>
              <span>${I.fire} ${r.calories} ккал</span>
              <span>${U.escapeHtml(({ breakfast: 'Завтрак', lunch: 'Обед', dinner: 'Ужин', snack: 'Перекус' }[r.type]))}</span>
            </div>
          </div>
        </div>`).join('');
      el.querySelectorAll('.recipe-card').forEach((c) =>
        c.addEventListener('click', () => this.openRecipe(c.dataset.id))
      );
    }

    openRecipe(id) {
      const r = LifeOS.getRecipeById(id);
      if (!r) return;
      LifeOS.modal(r.name, `
        <div style="font-size:48px;text-align:center;margin-bottom:8px">${r.emoji}</div>
        <div class="flex gap-12 flex-center flex-wrap mb-16">
          <span class="badge badge-info">${I.clock} ${r.time} мин</span>
          <span class="badge badge-info">${r.servings} порций</span>
          <span class="badge badge-success">${r.calories} ккал</span>
        </div>
        <div class="grid grid-4 mb-16">
          <div class="stat-card" style="padding:12px"><div class="stat-value" style="font-size:18px">${r.protein}г</div><div class="stat-label">Белки</div></div>
          <div class="stat-card" style="padding:12px"><div class="stat-value" style="font-size:18px">${r.fat}г</div><div class="stat-label">Жиры</div></div>
          <div class="stat-card" style="padding:12px"><div class="stat-value" style="font-size:18px">${r.carbs}г</div><div class="stat-label">Углеводы</div></div>
          <div class="stat-card" style="padding:12px"><div class="stat-value" style="font-size:18px">${r.calories}</div><div class="stat-label">Ккал</div></div>
        </div>
        <h3 style="margin-bottom:8px">Ингредиенты</h3>
        <div class="mb-16">${r.ingredients.map((i) => `<div class="recipe-ingredient"><span class="ingredient-name">${U.escapeHtml(i.name)}</span><span class="ingredient-amount">${i.qty} ${i.unit}</span></div>`).join('')}</div>
        <h3 style="margin-bottom:8px">Приготовление</h3>
        <div>${r.steps.map((st, i) => `<div class="recipe-step"><span class="step-number">${i + 1}</span><span class="step-text">${U.escapeHtml(st)}</span></div>`).join('')}</div>`,
        [{ label: 'Закрыть', cls: 'btn-primary', onClick: () => LifeOS.closeModal() }]
      );
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.recipes = RecipesModule;
})(window.LifeOS);
