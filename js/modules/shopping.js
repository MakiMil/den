/* ============================================================
   Life OS — Shopping Module
   Auto-built from the diet plan, respects pantry stock, allows
   check-off (moves to pantry), add, delete and drag & drop.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  class ShoppingModule {
    constructor(app) { this.app = app; }
    render(root) {
      const s = LifeOS.storage;
      const list = s.get('shopping', []);

      root.innerHTML = `
        <div class="section-header flex flex-between flex-center flex-wrap gap-12">
          <div><h1 class="section-title">Покупки</h1><p class="section-subtitle">Список на основе вашего рациона</p></div>
          <div class="flex gap-8">
            <button class="btn btn-secondary" id="rebuild">${I.refresh} Из рациона</button>
            <button class="btn btn-primary" id="add-item">${I.plus} Добавить</button>
          </div>
        </div>
        <div class="card">
          <div id="shopping-list"></div>
        </div>`;

      root.querySelector('#rebuild').addEventListener('click', () => { this.app.buildShoppingFromDiet(); this.app.refresh(); });
      root.querySelector('#add-item').addEventListener('click', () => this.openAdd());
      this.renderList(root.querySelector('#shopping-list'));
    }

    renderList(el) {
      const s = LifeOS.storage;
      const list = s.get('shopping', []);
      if (!list.length) {
        el.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg><h3>Список пуст</h3><p>Сгенерируйте рацион или добавьте товар вручную</p></div>`;
        return;
      }
      el.innerHTML = list.map((it) => `
        <div class="shopping-item ${it.checked ? 'checked' : ''}" data-id="${it.id}" draggable="true">
          <span class="drag-handle">⠿</span>
          <input type="checkbox" class="shopping-checkbox" ${it.checked ? 'checked' : ''} data-check="${it.id}">
          <span class="shopping-name">${U.escapeHtml(it.name)}</span>
          <span class="shopping-quantity">${it.qty} ${it.unit || ''}</span>
          <button class="btn btn-danger btn-sm" data-del="${it.id}">${I.trash}</button>
        </div>`).join('');

      el.querySelectorAll('[data-check]').forEach((c) =>
        c.addEventListener('change', () => this.toggle(c.dataset.check, c.checked))
      );
      el.querySelectorAll('[data-del]').forEach((b) =>
        b.addEventListener('click', () => this.remove(b.dataset.del))
      );
      LifeOS.makeDraggable(el, '.shopping-item', () => this.persistOrder(el));
    }

    persistOrder(el) {
      const s = LifeOS.storage;
      const order = [...el.querySelectorAll('.shopping-item')].map((i) => i.dataset.id);
      let list = s.get('shopping', []);
      list.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
      s.set('shopping', list);
    }

    toggle(id, checked) {
      const s = LifeOS.storage;
      const list = s.get('shopping', []);
      const item = list.find((i) => i.id === id);
      if (!item) return;
      item.checked = checked;
      s.set('shopping', list);
      if (checked) {
        // move to pantry
        const pantry = s.get('pantry', []);
        const existing = pantry.find((p) => p.name === item.name);
        if (existing) existing.qty += item.qty || 1;
        else pantry.push({ name: item.name, qty: item.qty || 1, unit: item.unit, threshold: 1 });
        s.set('pantry', pantry);
        LifeOS.toast(`«${item.name}» добавлено в запасы`, 'success');
      }
      this.app.refresh();
    }

    remove(id) {
      const s = LifeOS.storage;
      s.set('shopping', s.get('shopping', []).filter((i) => i.id !== id));
      LifeOS.toast('Товар удалён');
      this.app.refresh();
    }

    openAdd() {
      LifeOS.modal('Добавить товар', `
        <div class="form-group"><label class="form-label">Название</label><input class="form-input" id="si-name" placeholder="Например, Молоко"></div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label">Количество</label><input class="form-input" id="si-qty" type="number" value="1"></div>
          <div class="form-group"><label class="form-label">Единица</label><input class="form-input" id="si-unit" value="шт"></div>
        </div>`,
        [
          { label: 'Отмена', cls: 'btn-secondary', onClick: () => LifeOS.closeModal() },
          {
            label: 'Добавить', cls: 'btn-primary', onClick: () => {
              const name = document.getElementById('si-name').value.trim();
              const qty = +document.getElementById('si-qty').value || 1;
              const unit = document.getElementById('si-unit').value;
              if (!name) { LifeOS.toast('Введите название', 'error'); return; }
              const s = LifeOS.storage;
              const list = s.get('shopping', []);
              list.push({ id: U.uid(), name, qty, unit, checked: false });
              s.set('shopping', list);
              LifeOS.closeModal();
              LifeOS.toast('Товар добавлен', 'success');
              this.app.refresh();
            },
          },
        ]);
    }
  }

  LifeOS.Modules = LifeOS.Modules || {};
  LifeOS.Modules.shopping = ShoppingModule;
})(window.LifeOS);
