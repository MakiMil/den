/* ============================================================
   Life OS — Onboarding Module
   First-run profile wizard (age, height, weight, gender, goal,
   budget, meals, favorites, dislikes, allergies).
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  const Onboarding = {
    start(app) {
      LifeOS.modal('Добро пожаловать в Life OS 🌿', `
        <p class="text-secondary mb-16">Расскажите о себе, чтобы мы сгенерировали рацион и планы. Это можно изменить в настройках.</p>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label">Имя</label><input class="form-input" id="ob-name" placeholder="Друг"></div>
          <div class="form-group"><label class="form-label">Пол</label>
            <select class="form-select" id="ob-gender"><option value="male">Мужской</option><option value="female">Женский</option></select>
          </div>
          <div class="form-group"><label class="form-label">Возраст</label><input class="form-input" type="number" id="ob-age" placeholder="25"></div>
          <div class="form-group"><label class="form-label">Рост (см)</label><input class="form-input" type="number" id="ob-height" placeholder="175"></div>
          <div class="form-group"><label class="form-label">Вес (кг)</label><input class="form-input" type="number" id="ob-weight" placeholder="70"></div>
          <div class="form-group"><label class="form-label">Цель</label>
            <select class="form-select" id="ob-goal"><option value="lose">Похудение</option><option value="maintain" selected>Поддержание</option><option value="gain">Набор массы</option></select>
          </div>
          <div class="form-group"><label class="form-label">Бюджет (₽/мес)</label><input class="form-input" type="number" id="ob-budget" placeholder="15000"></div>
          <div class="form-group"><label class="form-label">Приёмов пищи</label>
            <select class="form-select" id="ob-meals"><option>2</option><option selected>3</option><option>4</option><option>5</option></select>
          </div>
        </div>
        <div class="form-group"><label class="form-label">Любимые продукты (через запятую)</label><input class="form-input" id="ob-fav" placeholder="Курица, Авокадо"></div>
        <div class="form-group"><label class="form-label">Нелюбимые продукты</label><input class="form-input" id="ob-dis"></div>
        <div class="form-group"><label class="form-label">Аллергии</label><input class="form-input" id="ob-all"></div>`,
        [{ label: 'Начать', cls: 'btn-primary', onClick: () => Onboarding.finish(app) }]
      );
    },
    finish(app) {
      const s = LifeOS.storage;
      const split = (v) => v.split(',').map((x) => x.trim()).filter(Boolean);
      const profile = {
        name: document.getElementById('ob-name').value.trim() || 'Друг',
        gender: document.getElementById('ob-gender').value,
        age: +document.getElementById('ob-age').value || 0,
        height: +document.getElementById('ob-height').value || 0,
        weight: +document.getElementById('ob-weight').value || 0,
        goal: document.getElementById('ob-goal').value,
        budget: +document.getElementById('ob-budget').value || 0,
        mealsPerDay: +document.getElementById('ob-meals').value || 3,
        favorites: split(document.getElementById('ob-fav').value),
        dislikes: split(document.getElementById('ob-dis').value),
        allergies: split(document.getElementById('ob-all').value),
        onboarded: true,
      };
      s.set('profile', profile);
      LifeOS.closeModal();
      LifeOS.toast('Профиль создан! Генерируем рацион...', 'success');
      app.buildShoppingFromDiet();
      app.refresh();
    },
  };

  LifeOS.Onboarding = Onboarding;
})(window.LifeOS);
