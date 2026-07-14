/* ============================================================
   Life OS — Settings Module
   Profile, theme, goals, notifications, JSON export / import,
   backup & restore, reset.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  class SettingsModule {
    constructor(app) { this.app = app; }
    render(root) {
      const s = LifeOS.storage;
      const p = s.get('profile', {}) || {};
      const set = s.get('settings', {});

      root.innerHTML = `
        <div class="section-header"><h1 class="section-title">Настройки</h1><p class="section-subtitle">Профиль, темы и данные</p></div>

        <div class="card mb-16">
          <div class="card-header"><div class="card-title">${I.settings} Профиль питания</div></div>
          <div class="grid grid-2">
            <div class="form-group"><label class="form-label">Имя</label><input class="form-input" id="p-name" value="${U.escapeHtml(p.name || '')}"></div>
            <div class="form-group"><label class="form-label">Пол</label>
              <select class="form-select" id="p-gender"><option value="male" ${p.gender==='male'?'selected':''}>Мужской</option><option value="female" ${p.gender==='female'?'selected':''}>Женский</option></select>
            </div>
            <div class="form-group"><label class="form-label">Возраст</label><input class="form-input" type="number" id="p-age" value="${p.age||''}"></div>
            <div class="form-group"><label class="form-label">Рост (см)</label><input class="form-input" type="number" id="p-height" value="${p.height||''}"></div>
            <div class="form-group"><label class="form-label">Вес (кг)</label><input class="form-input" type="number" id="p-weight" value="${p.weight||''}"></div>
            <div class="form-group"><label class="form-label">Цель</label>
              <select class="form-select" id="p-goal">
                <option value="lose" ${p.goal==='lose'?'selected':''}>Похудение</option>
                <option value="maintain" ${p.goal==='maintain'?'selected':''}>Поддержание</option>
                <option value="gain" ${p.goal==='gain'?'selected':''}>Набор массы</option>
              </select>
            </div>
            <div class="form-group"><label class="form-label">Бюджет на питание (₽/мес)</label><input class="form-input" type="number" id="p-budget" value="${p.budget||''}"></div>
            <div class="form-group"><label class="form-label">Приёмов пищи</label>
              <select class="form-select" id="p-meals"><option ${p.mealsPerDay===2?'selected':''}>2</option><option ${p.mealsPerDay===3?'selected':''}>3</option><option ${p.mealsPerDay===4?'selected':''}>4</option><option ${p.mealsPerDay===5?'selected':''}>5</option></select>
            </div>
          </div>
          <div class="form-group"><label class="form-label">Любимые продукты (через запятую)</label><input class="form-input" id="p-fav" value="${U.escapeHtml((p.favorites||[]).join(', '))}"></div>
          <div class="form-group"><label class="form-label">Нелюбимые продукты</label><input class="form-input" id="p-dis" value="${U.escapeHtml((p.dislikes||[]).join(', '))}"></div>
          <div class="form-group"><label class="form-label">Аллергии (через запятую)</label><input class="form-input" id="p-all" value="${U.escapeHtml((p.allergies||[]).join(', '))}"></div>
          <button class="btn btn-primary" id="save-profile">${I.check} Сохранить профиль</button>
        </div>

        <div class="card mb-16">
          <div class="card-header"><div class="card-title">${I.sun} Оформление</div></div>
          <div class="grid grid-2">
            <div class="form-group"><label class="form-label">Тема</label>
              <select class="form-select" id="set-theme">
                <option value="dark" ${set.theme==='dark'?'selected':''}>Тёмная</option>
                <option value="light" ${set.theme==='light'?'selected':''}>Светлая</option>
              </select>
            </div>
            <div class="form-group"><label class="form-label">Акцент</label>
              <select class="form-select" id="set-accent">
                <option value="purple" ${set.accent==='purple'?'selected':''}>Фиолетовый</option>
                <option value="blue" ${set.accent==='blue'?'selected':''}>Синий</option>
                <option value="green" ${set.accent==='green'?'selected':''}>Зелёный</option>
                <option value="pink" ${set.accent==='pink'?'selected':''}>Розовый</option>
                <option value="orange" ${set.accent==='orange'?'selected':''}>Оранжевый</option>
              </select>
            </div>
          </div>
          <div class="grid grid-3">
            <div class="form-group"><label class="form-label">Цель воды (мл)</label><input class="form-input" type="number" id="set-water" value="${set.waterGoal||2500}"></div>
            <div class="form-group"><label class="form-label">Цель сна (ч)</label><input class="form-input" type="number" id="set-sleep" value="${set.sleepGoal||8}"></div>
            <div class="form-group"><label class="form-label">Цель шагов</label><input class="form-input" type="number" id="set-steps" value="${set.stepGoal||10000}"></div>
          </div>
          <label class="flex flex-center gap-8"><input type="checkbox" id="set-notif" ${set.notifications?'checked':''}> Уведомления</label>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">${I.download} Данные</div></div>
          <div class="export-import-actions mb-16">
            <button class="btn btn-secondary" id="export">${I.download} Экспорт JSON</button>
            <button class="btn btn-secondary" id="import">${I.upload} Импорт JSON</button>
            <button class="btn btn-secondary" id="backup">💾 Резервная копия</button>
            <button class="btn btn-secondary" id="restore">♻️ Восстановить</button>
          </div>
          <input type="file" id="import-file" accept="application/json" class="hidden">
          <div id="backup-list" class="mb-16"></div>
          <button class="btn btn-danger" id="reset">${I.trash} Сбросить все данные</button>
        </div>`;

      root.querySelector('#save-profile').addEventListener('click', () => this.saveProfile());
      root.querySelector('#set-theme').addEventListener('change', (e) => this.app.setTheme(e.target.value, s.get('settings.accent','purple')));
      root.querySelector('#set-accent').addEventListener('change', (e) => this.app.setTheme(s.get('settings.theme','dark'), e.target.value));
      root.querySelector('#set-water').addEventListener('change', (e) => { s.set('settings.waterGoal', +e.target.value); LifeOS.toast('Сохранено'); });
      root.querySelector('#set-sleep').addEventListener('change', (e) => { s.set('settings.sleepGoal', +e.target.value); LifeOS.toast('Сохранено'); });
      root.querySelector('#set-steps').addEventListener('change', (e) => { s.set('settings.stepGoal', +e.target.value); LifeOS.toast('Сохранено'); });
      root.querySelector('#set-notif').addEventListener('change', (e) => { s.set('settings.notifications', e.target.checked); LifeOS.toast('Сохранено'); });
      root.querySelector('#export').addEventListener('click', () => this.exportJSON());
      root.querySelector('#import').addEventListener('click', () => root.querySelector('#import-file').click());
      root.querySelector('#import-file').addEventListener('change', (e) => this.importJSON(e));
      root.querySelector('#backup').addEventListener('click', () => { this.app.backup(); this.renderBackups(root.querySelector('#backup-list')); });
      root.querySelector('#restore').addEventListener('click', () => this.renderBackups(root.querySelector('#backup-list')));
      root.querySelector('#reset').addEventListener('click', () => this.reset());
      this.renderBackups(root.querySelector('#backup-list'));
    }

    saveProfile() {
      const s = LifeOS.storage;
      const split = (v) => v.split(',').map((x) => x.trim()).filter(Boolean);
      const profile = {
        name: document.getElementById('p-name').value.trim() || 'Друг',
        gender: document.getElementById('p-gender').value,
        age: +document.getElementById('p-age').value || 0,
        height: +document.getElementById('p-height').value || 0,
        weight: +document.getElementById('p-weight').value || 0,
        goal: document.getElementById('p-goal').value,
        budget: +document.getElementById('p-budget').value || 0,
        mealsPerDay: +document.getElementById('p-meals').value || 3,
        favorites: split(document.getElementById('p-fav').value),
        dislikes: split(document.getElementById('p-dis').value),
        allergies: split(document.getElementById('p-all').value),
        onboarded: true,
      };
      s.set('profile', profile);
      LifeOS.toast('Профиль сохранён', 'success');
      this.app.refresh();
    }

    exportJSON() {
      const data = LifeOS.storage.exportJSON();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'lifeos-backup-' + U.todayKey() + '.json';
      a.click();
      URL.revokeObjectURL(url);
      LifeOS.toast('Данные экспортированы', 'success');
    }

    importJSON(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          LifeOS.storage.importJSON(reader.result);
          LifeOS.toast('Данные импортированы', 'success');
          this.app.applySettings();
          this.app.refresh();
        } catch (err) { LifeOS.toast('Ошибка импорта', 'error'); }
      };
      reader.readAsText(file);
    }

    renderBackups(el) {
      const backups = LifeOS.storage.get('backups', []);
      if (!backups.length) { el.innerHTML = `<p class="text-tertiary text-sm">Резервных копий нет</p>`; return; }
      el.innerHTML = backups.map((b, i) => `
        <div class="list-item">
          <div class="schedule-info"><div class="schedule-title">Копия ${U.formatDate(b.date)}</div><div class="schedule-days">${b.size} символов</div></div>
          <button class="btn btn-secondary btn-sm" data-restore="${i}">Восстановить</button>
        </div>`).join('');
      el.querySelectorAll('[data-restore]').forEach((b) =>
        b.addEventListener('click', () => { this.app.restoreBackup(+b.dataset.restore); this.app.refresh(); })
      );
    }

    reset() {
      LifeOS.modal('Сброс данных', `<p>Вы уверены? Все данные будут удалены безвозвратно.</p>`, [
        { label: 'Отмена', cls: 'btn-secondary', onClick: () => LifeOS.closeModal() },
        { label: 'Сбросить', cls: 'btn-danger', onClick: () => { LifeOS.storage.reset(); LifeOS.closeModal(); LifeOS.toast('Данные сброшены'); this.app.applySettings(); this.app.refresh(); } },
      ]);
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.settings = SettingsModule;
})(window.LifeOS);
