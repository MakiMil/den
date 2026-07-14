/* ============================================================
   Life OS — Habits Module
   Create any habit, mark completion, beautiful streak
   calendar per habit.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  class HabitsModule {
    constructor(app) { this.app = app; }
    render(root) {
      const s = LifeOS.storage;
      const habits = s.get('habits', []);

      root.innerHTML = `
        <div class="section-header flex flex-between flex-center flex-wrap gap-12">
          <div><h1 class="section-title">Привычки</h1><p class="section-subtitle">${habits.length} активных привычек</p></div>
          <button class="btn btn-primary" id="add-habit">${I.plus} Новая привычка</button>
        </div>
        <div id="habits-list"></div>`;

      root.querySelector('#add-habit').addEventListener('click', () => this.openAdd());
      this.renderList(root.querySelector('#habits-list'));
    }

    renderList(el) {
      const s = LifeOS.storage;
      const habits = s.get('habits', []);
      if (!habits.length) {
        el.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg><h3>Нет привычек</h3><p>Создайте первую привычку</p></div>`;
        return;
      }
      el.innerHTML = habits.map((h) => {
        const history = h.history || {};
        const tk = U.todayKey();
        const done = !!history[tk];
        const streak = LifeOS.AI.currentStreak(history);
        return `
          <div class="habit-item">
            <button class="habit-check ${done ? 'done' : ''}" data-toggle="${h.id}">${I.check}</button>
            <div class="habit-info">
              <div class="habit-name">${h.icon || '⭐'} ${U.escapeHtml(h.name)}</div>
              <div class="habit-streak-text">🔥 Серия: ${streak} дн · всего: ${Object.keys(history).filter((k) => history[k]).length}</div>
              <div class="habit-streak-calendar">${this.calendar(history)}</div>
            </div>
            <button class="btn btn-danger btn-sm" data-del="${h.id}">${I.trash}</button>
          </div>`;
      }).join('');
      el.querySelectorAll('[data-toggle]').forEach((b) => b.addEventListener('click', () => this.toggle(b.dataset.toggle)));
      el.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => this.remove(b.dataset.del)));
    }

    calendar(history) {
      const keys = U.getLastDays(21).reverse();
      const tk = U.todayKey();
      return keys.map((k) => {
        const cls = history[k] ? 'completed' : (k === tk ? 'today' : '');
        return `<div class="streak-day ${cls}" title="${k}">${new Date(k).getDate()}</div>`;
      }).join('');
    }

    toggle(id) {
      const s = LifeOS.storage;
      const habits = s.get('habits', []);
      const h = habits.find((x) => x.id === id);
      if (!h) return;
      h.history = h.history || {};
      const tk = U.todayKey();
      if (h.history[tk]) { delete h.history[tk]; this.app.incr('totalHabits', -1); }
      else { h.history[tk] = true; this.app.incr('totalHabits', 1); }
      s.set('habits', habits);
      LifeOS.toast('Привычка обновлена', 'success');
      this.app.refresh();
    }

    remove(id) {
      const s = LifeOS.storage;
      s.set('habits', s.get('habits', []).filter((x) => x.id !== id));
      LifeOS.toast('Привычка удалена');
      this.app.refresh();
    }

    openAdd() {
      const icons = ['💪', '📚', '🧘', '💧', '🏃', '🥗', '😴', '✍️', '🎯', '🌱'];
      LifeOS.modal('Новая привычка', `
        <div class="form-group"><label class="form-label">Название</label><input class="form-input" id="hb-name" placeholder="Например, Читать 20 минут"></div>
        <div class="form-group"><label class="form-label">Иконка</label>
          <div class="flex flex-wrap gap-8" id="hb-icons">${icons.map((ic, i) => `<button class="mood-option ${i === 0 ? 'selected' : ''}" data-ic="${ic}">${ic}</button>`).join('')}</div>
          <input type="hidden" id="hb-icon" value="${icons[0]}">
        </div>`,
        [
          { label: 'Отмена', cls: 'btn-secondary', onClick: () => LifeOS.closeModal() },
          {
            label: 'Создать', cls: 'btn-primary', onClick: () => {
              const name = document.getElementById('hb-name').value.trim();
              const icon = document.getElementById('hb-icon').value;
              if (!name) { LifeOS.toast('Введите название', 'error'); return; }
              const s = LifeOS.storage;
              const habits = s.get('habits', []);
              habits.push({ id: U.uid(), name, icon, history: {} });
              s.set('habits', habits);
              LifeOS.closeModal();
              LifeOS.toast('Привычка создана', 'success');
              this.app.refresh();
            },
          },
        ]);
      const icWrap = document.getElementById('hb-icons');
      icWrap.querySelectorAll('.mood-option').forEach((b) =>
        b.addEventListener('click', () => {
          icWrap.querySelectorAll('.mood-option').forEach((x) => x.classList.remove('selected'));
          b.classList.add('selected');
          document.getElementById('hb-icon').value = b.dataset.ic;
        })
      );
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.habits = HabitsModule;
})(window.LifeOS);
