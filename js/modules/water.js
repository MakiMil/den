/* ============================================================
   Life OS — Water Module
   Daily water tracking with visual glasses + progress.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  class WaterModule {
    constructor(app) { this.app = app; }
    render(root) {
      const s = LifeOS.storage;
      const tk = U.todayKey();
      const val = s.get('water.' + tk, 0);
      const goal = s.get('settings.waterGoal', 2500);
      const glassMl = 250;
      const totalGlasses = Math.ceil(goal / glassMl);
      const filled = Math.round(val / glassMl);
      const pct = Math.min(100, Math.round((val / goal) * 100));

      root.innerHTML = `
        <div class="section-header"><h1 class="section-title">Вода</h1><p class="section-subtitle">${U.formatDate(new Date())}</p></div>
        <div class="card mb-16">
          <div class="flex flex-between flex-center mb-16">
            <div>
              <div class="stat-value">${val} <span class="text-sm text-tertiary">/ ${goal} мл</span></div>
              <div class="text-tertiary text-sm">${pct}% от цели</div>
            </div>
            <div class="flex gap-8">
              <button class="btn btn-danger btn-sm" id="water-dec">−250</button>
              <button class="btn btn-primary btn-sm" id="water-inc">+250</button>
              <button class="btn btn-secondary btn-sm" id="water-custom">${I.plus}</button>
            </div>
          </div>
          <div class="progress-bar mb-16"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="flex flex-wrap gap-12" id="water-glasses"></div>
        </div>`;

      const glasses = root.querySelector('#water-glasses');
      let html = '';
      for (let i = 0; i < totalGlasses; i++) {
        const isFilled = i < filled;
        html += `<div class="water-glass" data-g="${i}" style="border-color:${isFilled ? 'var(--accent)' : 'var(--border-glass)'}">
          <div class="water-fill" style="height:${isFilled ? 100 : 0}%"></div></div>`;
      }
      glasses.innerHTML = html;

      glasses.querySelectorAll('.water-glass').forEach((g) =>
        g.addEventListener('click', () => {
          const target = (+g.dataset.g + 1) * glassMl;
          const s2 = LifeOS.storage;
          const cur = s2.get('water.' + U.todayKey(), 0);
          const newVal = cur === target ? target - glassMl : target;
          s2.set('water.' + U.todayKey(), Math.max(0, newVal));
          if (newVal >= s2.get('settings.waterGoal', 2500)) LifeOS.toast('Дневная норма выполнена! 💧', 'success');
          this.app.refresh();
        })
      );

      root.querySelector('#water-inc').addEventListener('click', () => this.add(glassMl));
      root.querySelector('#water-dec').addEventListener('click', () => this.add(-glassMl));
      root.querySelector('#water-custom').addEventListener('click', () => this.openCustom());
    }

    add(ml) {
      const s = LifeOS.storage;
      const cur = s.get('water.' + U.todayKey(), 0);
      const next = Math.max(0, cur + ml);
      s.set('water.' + U.todayKey(), next);
      if (next >= s.get('settings.waterGoal', 2500)) LifeOS.toast('Дневная норма выполнена! 💧', 'success');
      this.app.refresh();
    }

    openCustom() {
      LifeOS.modal('Добавить воду', `
        <div class="form-group"><label class="form-label">Объём (мл)</label><input class="form-input" type="number" id="wc-ml" value="250"></div>`,
        [
          { label: 'Отмена', cls: 'btn-secondary', onClick: () => LifeOS.closeModal() },
          { label: 'Добавить', cls: 'btn-primary', onClick: () => { this.add(+document.getElementById('wc-ml').value || 0); LifeOS.closeModal(); } },
        ]);
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.water = WaterModule;
})(window.LifeOS);
