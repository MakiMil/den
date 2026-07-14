/* ============================================================
   Life OS — Schedule / Today Module
   Recurring weekly schedule with complete / postpone / cancel
   / skip actions. Cancelling frees time -> smart suggestion.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  class ScheduleModule {
    constructor(app) { this.app = app; }
    render(root) {
      const s = LifeOS.storage;
      const today = U.getDayIndex(new Date());
      const all = s.get('schedule', []);
      this.todayEvents = all
        .filter((e) => e.days.includes(today))
        .sort((a, b) => a.start.localeCompare(b.start));

      root.innerHTML = `
        <div class="section-header flex flex-between flex-center flex-wrap gap-12">
          <div>
            <h1 class="section-title">Сегодня</h1>
            <p class="section-subtitle">${U.formatDate(new Date())}</p>
          </div>
          <div class="flex gap-8">
            <button class="btn btn-primary" id="add-event">${I.plus} Добавить</button>
            <button class="btn btn-secondary" id="manage-schedule">${I.settings} Расписание</button>
          </div>
        </div>
        <div id="today-list"></div>`;

      root.querySelector('#add-event').addEventListener('click', () => this.openEventModal());
      root.querySelector('#manage-schedule').addEventListener('click', () => this.openManageModal());
      this.renderList(root.querySelector('#today-list'));
    }

    renderList(el) {
      const s = LifeOS.storage;
      const status = s.get('scheduleStatus', {});
      const overrides = s.get('scheduleOverride', {});
      const tk = U.todayKey();

      if (!this.todayEvents.length) {
        el.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/></svg><h3>Нет событий</h3><p>Добавьте событие в расписание</p></div>`;
        return;
      }

      el.innerHTML = this.todayEvents.map((e) => {
        const ov = overrides[e.id + '_' + tk];
        const start = ov ? ov.start : e.start;
        const end = ov ? ov.end : e.end;
        const st = (status[e.id] && status[e.id][tk]) || 'pending';
        const dim = st === 'done' || st === 'cancelled' || st === 'skipped';
        return `
          <div class="schedule-item ${dim ? 'opacity' : ''}" data-id="${e.id}" style="${dim ? 'opacity:.45' : ''}">
            <div class="schedule-time">${start}<br><span class="text-tertiary text-xs">${end}</span></div>
            <div class="schedule-info">
              <div class="schedule-title">${U.escapeHtml(e.title)} ${st === 'done' ? '✅' : st === 'cancelled' ? '❌' : st === 'skipped' ? '⏭️' : ''}</div>
              <div class="schedule-days">${e.days.map((d) => U.weekDays[d]).join(', ')}</div>
            </div>
            <div class="schedule-actions">
              <button data-act="done" title="Выполнить">${I.check}</button>
              <button data-act="postpone" title="Перенести">${I.clock}</button>
              <button data-act="skip" title="Пропустить">${I.x}</button>
              <button data-act="cancel" title="Отменить">${I.trash}</button>
            </div>
          </div>`;
      }).join('');

      el.querySelectorAll('.schedule-item').forEach((item) => {
        const id = item.dataset.id;
        item.querySelectorAll('.schedule-actions button').forEach((btn) => {
          btn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            this.act(id, btn.dataset.act);
          });
        });
      });
    }

    act(id, action) {
      const s = LifeOS.storage;
      const status = s.get('scheduleStatus', {});
      const tk = U.todayKey();
      status[id] = status[id] || {};
      const ev = s.get('schedule', []).find((e) => e.id === id);

      if (action === 'done') {
        status[id][tk] = 'done';
        LifeOS.toast('Событие выполнено', 'success');
      } else if (action === 'skip') {
        status[id][tk] = 'skipped';
        LifeOS.toast('Событие пропущено');
      } else if (action === 'cancel') {
        status[id][tk] = 'cancelled';
        this.onCancelled(ev);
      } else if (action === 'postpone') {
        this.openPostpone(id);
        return;
      }
      s.set('scheduleStatus', status);
      this.app.refresh();
    }

    onCancelled(ev) {
      const [sh, sm] = ev.start.split(':').map(Number);
      const [eh, em] = ev.end.split(':').map(Number);
      const mins = eh * 60 + em - (sh * 60 + sm);
      const h = Math.floor(mins / 60), m = mins % 60;
      const text = `Отменена «${ev.title}». Освободилось ${h} ч ${m} мин. Предлагаю приготовить еду на завтра или сделать растяжку.`;
      LifeOS.addNotification(text, 'sparkle');
      LifeOS.toast('Событие отменено — время освободилось', 'warning');
      LifeOS.AI.notifySuggestion({ text, icon: 'sparkle' });
    }

    openPostpone(id) {
      const s = LifeOS.storage;
      const ev = s.get('schedule', []).find((e) => e.id === id);
      const ov = s.get('scheduleOverride', {});
      const tk = U.todayKey();
      LifeOS.modal('Перенести событие', `
        <div class="form-group"><label class="form-label">Новое время начала</label><input class="form-input" type="time" id="np-start" value="${ev.start}"></div>
        <div class="form-group"><label class="form-label">Новое время окончания</label><input class="form-input" type="time" id="np-end" value="${ev.end}"></div>`,
        [
          { label: 'Отмена', cls: 'btn-secondary', onClick: () => LifeOS.closeModal() },
          {
            label: 'Сохранить', cls: 'btn-primary', onClick: () => {
              const start = document.getElementById('np-start').value;
              const end = document.getElementById('np-end').value;
              ov[id + '_' + tk] = { start, end };
              s.set('scheduleOverride', ov);
              LifeOS.closeModal();
              LifeOS.toast('Время перенесено', 'success');
              this.app.refresh();
            },
          },
        ]);
    }

    openEventModal() {
      const s = LifeOS.storage;
      LifeOS.modal('Новое событие', `
        <div class="form-group"><label class="form-label">Название</label><input class="form-input" id="ev-title" placeholder="Например, Автошкола"></div>
        <div class="form-group"><label class="form-label">Дни недели</label>
          <div class="flex flex-wrap gap-8" id="ev-days">${U.weekDaysFull.map((d, i) => `<label class="flex flex-center gap-8"><input type="checkbox" value="${i}"> ${U.weekDays[i]}</label>`).join('')}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label">Начало</label><input class="form-input" type="time" id="ev-start" value="09:00"></div>
          <div class="form-group"><label class="form-label">Конец</label><input class="form-input" type="time" id="ev-end" value="10:00"></div>
        </div>`,
        [
          { label: 'Отмена', cls: 'btn-secondary', onClick: () => LifeOS.closeModal() },
          {
            label: 'Добавить', cls: 'btn-primary', onClick: () => {
              const title = document.getElementById('ev-title').value.trim();
              const days = [...document.querySelectorAll('#ev-days input:checked')].map((c) => +c.value);
              const start = document.getElementById('ev-start').value;
              const end = document.getElementById('ev-end').value;
              if (!title || !days.length) { LifeOS.toast('Заполните название и дни', 'error'); return; }
              const list = s.get('schedule', []);
              list.push({ id: U.uid(), title, days, start, end, color: 'var(--accent)' });
              s.set('schedule', list);
              LifeOS.closeModal();
              LifeOS.toast('Событие добавлено', 'success');
              this.app.refresh();
            },
          },
        ]);
    }

    openManageModal() {
      const s = LifeOS.storage;
      const list = s.get('schedule', []);
      const body = list.length ? list.map((e) => `
        <div class="list-item">
          <div class="schedule-info"><div class="schedule-title">${U.escapeHtml(e.title)}</div><div class="schedule-days">${e.days.map((d) => U.weekDays[d]).join(', ')} · ${e.start}–${e.end}</div></div>
          <button class="btn btn-danger btn-sm" data-del="${e.id}">${I.trash}</button>
        </div>`).join('') : `<p class="text-tertiary">Событий нет</p>`;
      LifeOS.modal('Управление расписанием', `<div id="mgr-list">${body}</div>`, [
        { label: 'Закрыть', cls: 'btn-primary', onClick: () => LifeOS.closeModal() },
      ]);
      const mlist = document.getElementById('mgr-list');
      if (mlist) mlist.querySelectorAll('[data-del]').forEach((b) =>
        b.addEventListener('click', () => {
          const nl = s.get('schedule', []).filter((x) => x.id !== b.dataset.del);
          s.set('schedule', nl);
          LifeOS.toast('Событие удалено');
          this.app.refresh();
          this.openManageModal();
        })
      );
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.schedule = ScheduleModule;
})(window.LifeOS);
