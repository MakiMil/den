/* ============================================================
   Life OS — Storage & Utilities Module
   Handles LocalStorage persistence, helpers, icons, toasts,
   notifications, drag & drop, and AI suggestions storage.
   ============================================================ */

window.LifeOS = window.LifeOS || {};

(function (LifeOS) {
  'use strict';

  const STORAGE_KEY = 'lifeos_data_v1';

  /* ---------- Storage ---------- */
  class Storage {
    constructor() {
      this.key = STORAGE_KEY;
      this.defaults = {
        profile: null,
        settings: {
          theme: 'dark',
          accent: 'purple',
          notifications: true,
          waterGoal: 2500,
          sleepGoal: 8,
          stepGoal: 10000,
          compactMode: false,
        },
        schedule: [],
        diet: {},
        shopping: [],
        pantry: [],
        recipes: null,
        activity: {},
        water: {},
        sleep: {},
        habits: [],
        mood: {},
        achievements: {},
        aiSuggestions: [],
        notifications: [],
        tipsSeen: [],
        backups: [],
      };
      this.data = this.load();
    }

    load() {
      try {
        const raw = localStorage.getItem(this.key);
        if (!raw) return JSON.parse(JSON.stringify(this.defaults));
        const parsed = JSON.parse(raw);
        return this.mergeDefaults(parsed);
      } catch (e) {
        console.warn('Storage load failed, resetting.', e);
        return JSON.parse(JSON.stringify(this.defaults));
      }
    }

    mergeDefaults(obj) {
      const merged = JSON.parse(JSON.stringify(this.defaults));
      const deepMerge = (target, source) => {
        for (const k in source) {
          if (source[k] && typeof source[k] === 'object' && !Array.isArray(source[k])) {
            target[k] = deepMerge(target[k] || {}, source[k]);
          } else if (source[k] !== undefined) {
            target[k] = source[k];
          }
        }
        return target;
      };
      return deepMerge(merged, obj);
    }

    save() {
      try {
        localStorage.setItem(this.key, JSON.stringify(this.data));
        document.dispatchEvent(new CustomEvent('lifeos:updated'));
      } catch (e) {
        console.error('Save failed', e);
        LifeOS.toast('Ошибка сохранения данных', 'error');
      }
    }

      get(path, fallback) {
        const parts = path.split('.');
        let cur = this.data;
        for (const p of parts) {
          if (cur == null) return fallback;
          cur = cur[p];
        }
        return (cur === undefined || cur === null) ? fallback : cur;
      }

    set(path, value) {
      const parts = path.split('.');
      let cur = this.data;
      for (let i = 0; i < parts.length - 1; i++) {
        if (typeof cur[parts[i]] !== 'object' || cur[parts[i]] === null) cur[parts[i]] = {};
        cur = cur[parts[i]];
      }
      cur[parts[parts.length - 1]] = value;
      this.save();
    }

    push(path, value) {
      const arr = this.get(path, []);
      arr.push(value);
      this.set(path, arr);
    }

    exportJSON() {
      return JSON.stringify(this.data, null, 2);
    }

    importJSON(json) {
      const parsed = JSON.parse(json);
      this.data = this.mergeDefaults(parsed);
      this.save();
    }

    reset() {
      this.data = JSON.parse(JSON.stringify(this.defaults));
      this.save();
    }
  }

  /* ---------- Helpers ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const toKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const asLocal = (date) => (date instanceof Date ? new Date(date) : new Date(String(date).length <= 10 ? date + 'T00:00:00' : date));

  const Utils = {
    uid: () => 'id_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36),
    todayKey: () => toKey(new Date()),
    dateKey: (d) => (d instanceof Date ? toKey(d) : toKey(asLocal(d))),
    formatDate: (d) => {
      const date = asLocal(d);
      return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    },
    formatTime: (t) => t,
    escapeHtml: (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
    ),
    clamp: (v, min, max) => Math.max(min, Math.min(max, v)),
    round: (v, p = 0) => {
      const f = Math.pow(10, p);
      return Math.round(v * f) / f;
    },
    daysBetween: (a, b) => Math.round((asLocal(b) - asLocal(a)) / 86400000),
    weekDays: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    weekDaysFull: ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'],
    monthNames: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
    getDayIndex: (date) => {
      const d = asLocal(date).getDay();
      return d === 0 ? 6 : d - 1; // Mon=0 ... Sun=6
    },
    startOfWeek: (date) => {
      const d = asLocal(date);
      const day = d.getDay();
      const diff = d.getDate() - (day === 0 ? 6 : day - 1);
      d.setDate(diff);
      return d;
    },
    addDays: (date, n) => {
      const d = asLocal(date);
      d.setDate(d.getDate() + n);
      return d;
    },
    weekKeys: (ref = new Date()) => {
      const start = Utils.startOfWeek(ref);
      const keys = [];
      for (let i = 0; i < 7; i++) keys.push(Utils.dateKey(Utils.addDays(start, i)));
      return keys;
    },
    monthKeys: (ref = new Date()) => {
      const y = ref.getFullYear(), m = ref.getMonth();
      const days = new Date(y, m + 1, 0).getDate();
      const keys = [];
      for (let i = 1; i <= days; i++) keys.push(Utils.dateKey(new Date(y, m, i)));
      return keys;
    },
    getLastDays: (n) => {
      const keys = [];
      for (let i = n - 1; i >= 0; i--) keys.push(Utils.dateKey(Utils.addDays(new Date(), -i)));
      return keys;
    },
  };

  /* ---------- SVG Icons ---------- */
  const Icons = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    today: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    diet: '<svg viewBox="0 0 24 24"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0 5 5M21 15a5 5 0 0 1-5 5H9"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    shopping: '<svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    recipes: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    activity: '<svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    water: '<svg viewBox="0 0 24 24"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    sleep: '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    habits: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    stats: '<svg viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    check: '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
    x: '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    refresh: '<svg viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
    swap: '<svg viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="M19 14l.8 2.4L22 17l-2.2.6L19 20l-.8-2.4L16 17l2.2-.6z"/></svg>',
    fire: '<svg viewBox="0 0 24 24"><path d="M12 2s4 4 4 8a4 4 0 0 1-8 0c0-1 .5-2 1-3"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    trophy: '<svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
    coffee: '<svg viewBox="0 0 24 24"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>',
    dumbbell: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M21 21l-1-1M3 3l1 1M18 22l4-4M2 6l4-4"/></svg>',
    bike: '<svg viewBox="0 0 24 24"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM12 17l-3-6h4l3 6M9 11h5"/></svg>',
    walk: '<svg viewBox="0 0 24 24"><circle cx="13" cy="4" r="2"/><path d="M9 21l3-6-3-3 1-6 4 3 3 3 3 1"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M11 20A7 7 0 0 1 4 13c0-6 7-9 16-9 0 9-3 16-9 16z"/><path d="M4 20c4-4 7-7 11-9"/></svg>',
  };

  /* ---------- Toasts ---------- */
  LifeOS.toast = function (message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = {
      success: Icons.check,
      error: Icons.x,
      warning: Icons.fire,
      info: Icons.sparkle,
    };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || Icons.sparkle}</span>
      <span class="toast-content">${Utils.escapeHtml(message)}</span>
      <button class="toast-close">&times;</button>`;
    container.appendChild(toast);
    const closeBtn = toast.querySelector('.toast-close');
    const remove = () => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      setTimeout(() => toast.remove(), 300);
    };
    closeBtn.addEventListener('click', remove);
    setTimeout(remove, 4000);
  };

  /* ---------- Notifications (in-app) ---------- */
  LifeOS.addNotification = function (text, icon = 'bell') {
    const notif = { id: Utils.uid(), text, icon, date: Date.now(), read: false };
    LifeOS.storage.push('notifications', notif);
    return notif;
  };

  LifeOS.getUnreadNotifications = function () {
    return (LifeOS.storage.get('notifications', []) || []).filter((n) => !n.read);
  };

  LifeOS.markNotificationsRead = function () {
    const list = LifeOS.storage.get('notifications', []);
    list.forEach((n) => (n.read = true));
    LifeOS.storage.set('notifications', list);
  };

  /* ---------- Drag & Drop helper ---------- */
  LifeOS.makeDraggable = function (container, itemSelector, onDrop) {
    let dragEl = null;
    container.addEventListener('dragstart', (e) => {
      const item = e.target.closest(itemSelector);
      if (!item) return;
      dragEl = item;
      item.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    container.addEventListener('dragend', (e) => {
      if (dragEl) dragEl.classList.remove('dragging');
      dragEl = null;
    });
    container.addEventListener('dragover', (e) => {
      e.preventDefault();
      const after = getDragAfterElement(container, e.clientY, itemSelector);
      if (!dragEl) return;
      if (after == null) container.appendChild(dragEl);
      else container.insertBefore(dragEl, after);
    });
    container.addEventListener('drop', (e) => {
      e.preventDefault();
      if (dragEl && onDrop) onDrop();
    });
  };

  function getDragAfterElement(container, y, selector) {
    const els = [...container.querySelectorAll(selector + ':not(.dragging)')];
    return els.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) return { offset, element: child };
        return closest;
      },
      { offset: Number.NEGATIVE_INFINITY, element: null }
    ).element;
  }

  LifeOS.Storage = Storage;
  LifeOS.Utils = Utils;
  LifeOS.Icons = Icons;
  LifeOS.storage = new Storage();
})(window.LifeOS);
