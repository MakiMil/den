/* ============================================================
   Life OS — Main Application Controller
   Routing, modal system, shared helpers, achievements,
   theming, backup/restore, and module orchestration.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils, I = LifeOS.Icons;

  const ACCENTS = {
    purple: ['#6c5ce7', '#a29bfe', '#5a4bd1'],
    blue: ['#0984e3', '#74b9ff', '#0770c0'],
    green: ['#00b894', '#55efc4', '#00a381'],
    pink: ['#e84393', '#fd79a8', '#c0392b'],
    orange: ['#e17055', '#fab1a0', '#d35400'],
  };

  const NAV = [
    { id: 'home', label: 'Главная', icon: 'home' },
    { id: 'schedule', label: 'Сегодня', icon: 'today' },
    { id: 'calendar', label: 'Календарь', icon: 'calendar' },
    { id: 'diet', label: 'Рацион', icon: 'diet' },
    { id: 'menu', label: 'Генератор меню', icon: 'menu' },
    { id: 'shopping', label: 'Покупки', icon: 'shopping' },
    { id: 'recipes', label: 'Рецепты', icon: 'recipes' },
    { id: 'activity', label: 'Активность', icon: 'activity' },
    { id: 'water', label: 'Вода', icon: 'water' },
    { id: 'sleep', label: 'Сон', icon: 'sleep' },
    { id: 'habits', label: 'Привычки', icon: 'habits' },
    { id: 'statistics', label: 'Статистика', icon: 'stats' },
    { id: 'settings', label: 'Настройки', icon: 'settings' },
    { id: 'achievements', label: 'Достижения', icon: 'trophy', special: 'achievements' },
  ];

  /* ---------- Modal system ---------- */
  LifeOS.modal = function (title, bodyHTML, actions) {
    let overlay = document.getElementById('modal-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.id = 'modal-overlay';
      overlay.innerHTML = '<div class="modal"><div class="modal-header"><div class="modal-title"></div><button class="modal-close">&times;</button></div><div class="modal-body"></div><div class="modal-actions" style="display:flex;gap:10px;justify-content:flex-end;margin-top:20px"></div></div>';
      document.body.appendChild(overlay);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) LifeOS.closeModal(); });
      overlay.querySelector('.modal-close').addEventListener('click', () => LifeOS.closeModal());
    }
    overlay.querySelector('.modal-title').textContent = title;
    overlay.querySelector('.modal-body').innerHTML = bodyHTML;
    const actWrap = overlay.querySelector('.modal-actions');
    actWrap.innerHTML = '';
    (actions || [{ label: 'OK', cls: 'btn-primary', onClick: () => LifeOS.closeModal() }]).forEach((a) => {
      const b = document.createElement('button');
      b.className = 'btn ' + (a.cls || 'btn-secondary');
      b.textContent = a.label;
      b.addEventListener('click', () => a.onClick && a.onClick());
      actWrap.appendChild(b);
    });
    overlay.classList.add('active');
    return overlay;
  };
  LifeOS.closeModal = function () {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.remove('active');
  };

  class App {
    constructor() {
      this.modules = {};
      this.current = 'home';
    }

    init() {
      this.applySettings();
      this.buildShell();
      this.bindGlobal();
      // instantiate modules
      NAV.forEach((n) => {
        if (n.special) return;
        const Cls = LifeOS.Modules[n.id];
        if (Cls) this.modules[n.id] = new Cls(this);
      });
      this.trackOpenStreak();
      this.showDailyTip();
      this.navigate(LifeOS.storage.get('profile', null) && LifeOS.storage.get('profile').onboarded ? 'home' : 'home');
      // onboarding on first run
      if (!LifeOS.storage.get('profile', null)) {
        setTimeout(() => LifeOS.Onboarding.start(this), 400);
      }
      this.checkAchievements(true);
      this.updateBell();
    }

    buildShell() {
      const nav = document.getElementById('sidebar-nav');
      nav.innerHTML = NAV.map((n) => `
        <div class="nav-item" data-nav="${n.id}">
          <span class="nav-icon">${I[n.icon]}</span>
          <span class="nav-label">${n.label}</span>
          ${n.id === 'shopping' ? '<span class="nav-badge" id="nav-shop-badge" style="display:none"></span>' : ''}
        </div>`).join('');

      // sections
      const main = document.getElementById('main-content');
      main.innerHTML = NAV.filter((n) => !n.special).map((n) => `<section class="section" id="section-${n.id}"></section>`).join('');

      nav.querySelectorAll('.nav-item').forEach((item) =>
        item.addEventListener('click', () => {
          const id = item.dataset.nav;
          const cfg = NAV.find((n) => n.id === id);
          if (cfg && cfg.special === 'achievements') this.openAchievements();
          else this.navigate(id);
          document.getElementById('sidebar').classList.remove('open');
          document.getElementById('page-overlay').classList.remove('active');
        })
      );

      document.getElementById('sidebar-user').addEventListener('click', () => this.navigate('settings'));
      document.getElementById('bell-btn').addEventListener('click', () => this.openNotifications());
      document.getElementById('trophy-btn').addEventListener('click', () => this.openAchievements());
      document.getElementById('mobile-menu').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
        document.getElementById('page-overlay').classList.toggle('active');
      });
      document.getElementById('page-overlay').addEventListener('click', () => {
        document.getElementById('sidebar').classList.remove('open');
        document.getElementById('page-overlay').classList.remove('active');
      });
    }

    bindGlobal() {
      document.addEventListener('lifeos:updated', () => this.updateBell());
    }

    navigate(name) {
      this.current = name;
      document.querySelectorAll('.nav-item').forEach((i) => i.classList.toggle('active', i.dataset.nav === name));
      document.querySelectorAll('.section').forEach((s) => s.classList.remove('active'));
      const sec = document.getElementById('section-' + name);
      if (sec && this.modules[name]) {
        this.modules[name].render(sec);
        sec.classList.add('active');
      }
    }

    refresh() {
      this.navigate(this.current);
      this.checkAchievements(false);
      this.updateShopBadge();
    }

    /* ---------- Shared helpers used by modules ---------- */
    applySettings() {
      const set = LifeOS.storage.get('settings', {});
      document.documentElement.setAttribute('data-theme', set.theme || 'dark');
      const a = ACCENTS[set.accent || 'purple'] || ACCENTS.purple;
      document.documentElement.style.setProperty('--accent', a[0]);
      document.documentElement.style.setProperty('--accent-light', a[1]);
      document.documentElement.style.setProperty('--accent-dark', a[2]);
    }

    setTheme(theme, accent) {
      LifeOS.storage.set('settings.theme', theme);
      LifeOS.storage.set('settings.accent', accent);
      this.applySettings();
    }

    todayMeals() {
      const meals = this.dietForDate(U.todayKey());
      const status = LifeOS.storage.get('dietStatus.' + U.todayKey(), { meals: [] });
      return meals.map((m, i) => ({ ...m, done: status.meals && status.meals[i] && status.meals[i].done }));
    }

    dietForDate(key) {
      const diet = LifeOS.storage.get('diet', {});
      if (diet.weekly && diet.weekly[key]) return diet.weekly[key].meals;
      if (diet.monthly && diet.monthly[key]) return diet.monthly[key].meals;
      if (key === U.todayKey() && diet.daily) return diet.daily.meals;
      return [];
    }

    todayCalories() {
      return this.todayMeals().reduce((s, m) => s + (m.calories || 0), 0);
    }

    nextEvent() {
      const tk = U.todayKey();
      const now = new Date().getHours() * 60 + new Date().getMinutes();
      const list = LifeOS.storage.get('schedule', []).filter((e) => e.days.includes(U.getDayIndex(new Date())));
      const status = LifeOS.storage.get('scheduleStatus', {});
      const upcoming = list
        .filter((e) => {
          const st = (status[e.id] && status[e.id][tk]) || 'pending';
          const mins = e.start.split(':').map(Number).reduce((a, b) => a * 60 + b);
          return st === 'pending' && mins >= now;
        })
        .sort((a, b) => a.start.localeCompare(b.start));
      return upcoming[0] || null;
    }

    taskTotal() {
      const tk = U.todayKey();
      const events = LifeOS.storage.get('schedule', []).filter((e) => e.days.includes(U.getDayIndex(new Date())));
      const status = LifeOS.storage.get('scheduleStatus', {});
      const activeEvents = events.filter((e) => { const st = (status[e.id] && status[e.id][tk]) || 'pending'; return st !== 'cancelled'; });
      const meals = this.todayMeals().length;
      const habits = LifeOS.storage.get('habits', []).length;
      return activeEvents.length + meals + habits;
    }

    taskDone() {
      const tk = U.todayKey();
      const status = LifeOS.storage.get('scheduleStatus', {});
      const events = LifeOS.storage.get('schedule', []).filter((e) => e.days.includes(U.getDayIndex(new Date())));
      const doneEvents = events.filter((e) => { const st = (status[e.id] && status[e.id][tk]) || 'pending'; return st === 'done'; }).length;
      const doneMeals = this.todayMeals().filter((m) => m.done).length;
      const habits = LifeOS.storage.get('habits', []);
      const doneHabits = habits.filter((h) => h.history && h.history[tk]).length;
      return doneEvents + doneMeals + doneHabits;
    }

    dayProgress() {
      const total = this.taskTotal();
      return total ? Math.round((this.taskDone() / total) * 100) : 0;
    }

    bestStreak() {
      const habits = LifeOS.storage.get('habits', []);
      return habits.reduce((mx, h) => Math.max(mx, LifeOS.AI.currentStreak(h.history || {})), 0);
    }

    incr(key, amount, daily) {
      const s = LifeOS.storage;
      const stats = s.get('stats', {});
      if (daily) {
        const dk = U.todayKey();
        if (stats['_' + key + '_day'] === dk) return;
        stats['_' + key + '_day'] = dk;
        stats[key] = (stats[key] || 0) + 1;
      } else {
        stats[key] = (stats[key] || 0) + (amount || 0);
      }
      s.set('stats', stats);
    }

    buildShoppingFromDiet() {
      const s = LifeOS.storage;
      const diet = s.get('diet', {});
      const pantry = s.get('pantry', []);
      const agg = {};
      const add = (name, qty, unit) => {
        const key = name + '|' + unit;
        agg[key] = agg[key] || { name, qty: 0, unit };
        agg[key].qty += qty;
      };
      const plan = diet.weekly ? Object.values(diet.weekly) : (diet.daily ? [diet.daily] : []);
      plan.forEach((day) => (day.meals || []).forEach((m) => {
        const r = LifeOS.getRecipeById(m.recipeId);
        if (r) r.ingredients.forEach((ing) => add(ing.name, ing.qty, ing.unit));
      }));
      const shopping = s.get('shopping', []);
      Object.values(agg).forEach((it) => {
        const have = pantry.find((p) => p.name === it.name);
        const need = have ? Math.max(0, it.qty - have.qty) : it.qty;
        if (need <= 0) return;
        const existing = shopping.find((x) => x.name === it.name);
        if (existing) existing.qty = Math.ceil(need);
        else shopping.push({ id: U.uid(), name: it.name, qty: Math.ceil(need), unit: it.unit, checked: false });
      });
      s.set('shopping', shopping);
      this.updateShopBadge();
    }

    consumeIngredients(recipe) {
      const s = LifeOS.storage;
      const pantry = s.get('pantry', []);
      recipe.ingredients.forEach((ing) => {
        const p = pantry.find((x) => x.name === ing.name);
        if (p) {
          p.qty = Math.max(0, p.qty - ing.qty);
          if (p.qty <= 0.5 * (p.threshold || 1)) {
            const shopping = s.get('shopping', []);
            if (!shopping.some((x) => x.name === p.name)) {
              shopping.push({ id: U.uid(), name: p.name, qty: 1, unit: ing.unit, checked: false });
              s.set('shopping', shopping);
              LifeOS.addNotification(`Заканчивается ${p.name} — добавлено в покупки`, 'shopping');
            }
          }
        }
      });
      s.set('pantry', pantry);
    }

    updateShopBadge() {
      const badge = document.getElementById('nav-shop-badge');
      if (!badge) return;
      const n = LifeOS.storage.get('shopping', []).filter((i) => !i.checked).length;
      badge.textContent = n;
      badge.style.display = n ? 'block' : 'none';
    }

    /* ---------- Achievements ---------- */
    checkAchievements(silent) {
      const s = LifeOS.storage;
      const stats = s.get('stats', {});
      const d = { ...stats, dietStatus: s.get('dietStatus', {}), waterStreak: stats.waterStreak || 0, totalHabits: stats.totalHabits || 0, earlyStreak: stats.earlyStreak || 0, cookedMeals: stats.cookedMeals || 0, totalSteps: stats.totalSteps || 0, openStreak: stats.openStreak || 0 };
      const unlocked = s.get('achievements', {});
      LifeOS.data.achievements.forEach((a) => {
        if (!unlocked[a.id] && a.check(d)) {
          unlocked[a.id] = Date.now();
          if (!silent) {
            LifeOS.toast(`🏆 Достижение: ${a.name}`, 'success');
            LifeOS.addNotification(`Достижение разблокировано: ${a.name}`, 'trophy');
          }
        }
      });
      s.set('achievements', unlocked);
    }

    openAchievements() {
      const unlocked = LifeOS.storage.get('achievements', {});
      const cards = LifeOS.data.achievements.map((a) => {
        const got = !!unlocked[a.id];
        return `<div class="achievement-card ${got ? 'unlocked' : 'locked'}">
          <div class="achievement-icon">${a.icon}</div>
          <div class="achievement-name">${a.name}</div>
          <div class="achievement-desc">${a.desc}</div>
          <div class="achievement-progress"><div class="achievement-progress-bar"><div class="achievement-progress-fill" style="width:${got ? 100 : 0}%"></div></div><div class="achievement-progress-text">${got ? '✓' : '0%'}</div></div>
        </div>`;
      }).join('');
      LifeOS.modal('Достижения', `<div class="grid grid-3">${cards}</div>`, [{ label: 'Закрыть', cls: 'btn-primary', onClick: () => LifeOS.closeModal() }]);
    }

    openNotifications() {
      const list = LifeOS.storage.get('notifications', []);
      const body = list.length ? list.slice().reverse().map((n) => `
        <div class="list-item"><span class="activity-icon" style="font-size:16px">${(I[n.icon] ? I[n.icon] : I.bell)}</span>
        <div class="activity-info"><div class="activity-name">${U.escapeHtml(n.text)}</div><div class="activity-meta">${new Date(n.date).toLocaleString('ru-RU')}</div></div></div>`).join('') : '<p class="text-tertiary">Уведомлений нет</p>';
      LifeOS.modal('Уведомления', body, [{ label: 'Закрыть', cls: 'btn-primary', onClick: () => { LifeOS.markNotificationsRead(); this.updateBell(); LifeOS.closeModal(); } }]);
    }

    updateBell() {
      const unread = LifeOS.getUnreadNotifications().length;
      const dot = document.querySelector('#bell-btn .notification-dot');
      if (dot) dot.style.display = unread ? 'block' : 'none';
    }

    trackOpenStreak() {
      const s = LifeOS.storage;
      const stats = s.get('stats', {});
      const tk = U.todayKey();
      const last = stats._open_day;
      if (last !== tk) {
        if (last === U.dateKey(U.addDays(new Date(), -1))) stats.openStreak = (stats.openStreak || 0) + 1;
        else stats.openStreak = 1;
        stats._open_day = tk;
        s.set('stats', stats);
      }
    }

    showDailyTip() {
      const tips = LifeOS.data.tips;
      const tip = tips[U.getDayIndex(new Date()) % tips.length];
      setTimeout(() => LifeOS.toast('💡 Совет дня: ' + tip, 'info'), 1200);
    }

    backup() {
      const s = LifeOS.storage;
      const backups = s.get('backups', []);
      const data = s.exportJSON();
      backups.push({ date: Date.now(), size: data.length, data });
      s.set('backups', backups.slice(-10));
      LifeOS.toast('Резервная копия создана', 'success');
    }

    restoreBackup(i) {
      const backups = LifeOS.storage.get('backups', []);
      const b = backups[i];
      if (!b) return;
      LifeOS.storage.importJSON(b.data);
      this.applySettings();
      LifeOS.toast('Копия восстановлена', 'success');
    }
  }

  LifeOS.App = App;
  document.addEventListener('DOMContentLoaded', () => {
    window.lifeOSApp = new App();
    window.lifeOSApp.init();
  });
})(window.LifeOS);
