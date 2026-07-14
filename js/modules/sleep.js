/* ============================================================
   Life OS — Sleep Module
   Track bed/wake times, quality, view weekly graph & tips.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  class SleepModule {
    constructor(app) { this.app = app; }
    render(root) {
      const s = LifeOS.storage;
      const tk = U.todayKey();
      const rec = s.get('sleep.' + tk, {}) || {};

      root.innerHTML = `
        <div class="section-header"><h1 class="section-title">Сон</h1><p class="section-subtitle">${U.formatDate(new Date())}</p></div>
        <div class="grid grid-2 mb-16">
          <div class="card">
            <div class="card-header"><div class="card-title">${I.moon} Сегодня</div></div>
            <div class="grid grid-2">
              <div class="form-group"><label class="form-label">Отбой</label><input class="form-input" type="time" id="sleep-bed" value="${rec.bed || '23:00'}"></div>
              <div class="form-group"><label class="form-label">Подъём</label><input class="form-input" type="time" id="sleep-wake" value="${rec.wake || '07:00'}"></div>
            </div>
            <div class="form-group">
              <label class="form-label">Качество: <span id="sleep-q-val">${rec.quality || 3}</span>/5</label>
              <input type="range" min="1" max="5" value="${rec.quality || 3}" id="sleep-quality">
            </div>
            <button class="btn btn-primary w-full" id="sleep-save">${I.check} Сохранить</button>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">${I.stats} Средняя продолжительность</div></div>
            <div id="sleep-avg" class="stat-value">—</div>
            <div class="text-tertiary text-sm" id="sleep-tip"></div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">${I.activity} График за 7 дней</div></div>
          <div class="sleep-graph" id="sleep-graph"></div>
        </div>`;

      const bed = root.querySelector('#sleep-bed');
      const wake = root.querySelector('#sleep-wake');
      const q = root.querySelector('#sleep-quality');
      const qv = root.querySelector('#sleep-q-val');
      q.addEventListener('input', () => (qv.textContent = q.value));
      root.querySelector('#sleep-save').addEventListener('click', () => {
        const dur = this.duration(bed.value, wake.value);
        s.set('sleep.' + tk, { bed: bed.value, wake: wake.value, quality: +q.value, duration: dur });
        if (parseInt(bed.value.split(':')[0], 10) <= 23) this.app.incr('earlyStreak', 1, true);
        LifeOS.toast('Сон сохранён', 'success');
        this.app.refresh();
      });
      this.renderAvg(root.querySelector('#sleep-avg'), root.querySelector('#sleep-tip'));
      this.renderGraph(root.querySelector('#sleep-graph'));
    }

    duration(bed, wake) {
      const [bh, bm] = bed.split(':').map(Number);
      const [wh, wm] = wake.split(':').map(Number);
      let mins = wh * 60 + wm - (bh * 60 + bm);
      if (mins <= 0) mins += 24 * 60;
      return Math.round(mins / 60 * 10) / 10;
    }

    renderAvg(el, tip) {
      const s = LifeOS.storage;
      const keys = U.getLastDays(7);
      let sum = 0, n = 0;
      keys.forEach((k) => { const r = s.get('sleep.' + k, {}); if (r && r.duration) { sum += r.duration; n++; } });
      const avg = n ? (sum / n).toFixed(1) : '—';
      el.textContent = avg === '—' ? '—' : avg + ' ч';
      const goal = s.get('settings.sleepGoal', 8);
      tip.textContent = n ? (avg < goal ? `Цель ${goal} ч — спите больше.` : 'Отличный сон, так держать!') : 'Нет данных за неделю.';
    }

    renderGraph(el) {
      const s = LifeOS.storage;
      const keys = U.getLastDays(7);
      const max = 12;
      el.innerHTML = keys.map((k) => {
        const r = s.get('sleep.' + k, {});
        const h = r.duration ? Math.min(100, (r.duration / max) * 100) : 2;
        return `<div class="sleep-bar" style="height:${h}%" title="${U.formatDate(k)}: ${r.duration || 0} ч"></div>`;
      }).join('');
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.sleep = SleepModule;
})(window.LifeOS);
