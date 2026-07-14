/* ============================================================
   Life OS — AI Analysis Module
   Pattern-based analysis that produces smart suggestions.
   ============================================================ */

(function (LifeOS) {
  'use strict';
  const U = LifeOS.Utils;

  const AI = {
    analyze() {
      const suggestions = [];
      const s = LifeOS.storage;

      // 1. Late sleep detection
      const sleep = s.get('sleep', {});
      const last3 = U.getLastDays(3);
      let lateCount = 0;
      last3.forEach((k) => {
        const rec = sleep[k];
        if (rec && rec.bed) {
          const hour = parseInt(rec.bed.split(':')[0], 10);
          if (hour >= 23) lateCount++;
        }
      });
      if (lateCount >= 2) {
        suggestions.push({
          id: 'late_sleep',
          icon: 'moon',
          text: 'Последние дни ты поздно ложишься. Попробуй лечь <strong>на 30 минут раньше</strong> — это улучшит восстановление.',
        });
      }

      // 2. Skipped breakfast on Mondays
      const dietStatus = s.get('dietStatus', {});
      let mondaySkips = 0;
      Object.keys(dietStatus).forEach((k) => {
        if (U.getDayIndex(k) === 0) {
          const ds = dietStatus[k];
          if (ds && Array.isArray(ds.meals) && !ds.meals.some((m) => m.type === 'breakfast' && m.done)) mondaySkips++;
        }
      });
      if (mondaySkips >= 2) {
        suggestions.push({
          id: 'monday_breakfast',
          icon: 'coffee',
          text: 'Ты часто пропускаешь <strong>завтрак по понедельникам</strong>. Запланируй быстрый вариант (смузи или омлет) заранее.',
        });
      }

      // 3. Pantry running low -> shopping
      const pantry = s.get('pantry', []);
      const shopping = s.get('shopping', []);
      pantry.forEach((p) => {
        if (p.qty <= 0.5 * (p.threshold || 1)) {
          const exists = shopping.some((x) => x.name === p.name);
          if (!exists) {
            suggestions.push({
              id: 'low_' + p.name,
              icon: 'shopping',
              text: `Скоро закончится <strong>${U.escapeHtml(p.name)}</strong>. Добавить в список покупок?`,
              action: 'add_shopping',
              payload: p.name,
            });
          }
        }
      });

      // 4. Leftover ingredient suggestion
      const leftovers = pantry.filter((p) => p.qty > (p.threshold || 1) * 1.5);
      if (leftovers.length) {
        const lo = leftovers[0];
        suggestions.push({
          id: 'leftover_' + lo.name,
          icon: 'leaf',
          text: `В запасе много <strong>${U.escapeHtml(lo.name)}</strong> — используй его в ближайшем блюде, чтобы не испортился.`,
        });
      }

      // 5. Water below goal at afternoon
      const now = new Date();
      if (now.getHours() >= 15) {
        const water = s.get('water.' + U.todayKey(), 0);
        const goal = s.get('settings.waterGoal', 2500);
        if (water < goal * 0.5) {
          suggestions.push({
            id: 'water_low',
            icon: 'water',
            text: `К середине дня выпито только <strong>${water} мл</strong> из ${goal} мл. Допей воды!`,
          });
        }
      }

      // 6. Habit streak encouragement
      const habits = s.get('habits', []);
      habits.forEach((h) => {
        const history = h.history || {};
        const streak = AI.currentStreak(history);
        if (streak >= 3 && streak < 7) {
          suggestions.push({
            id: 'habit_' + h.id,
            icon: 'fire',
            text: `Привычка «<strong>${U.escapeHtml(h.name)}</strong>»: серия <strong>${streak} дней</strong>. Ещё немного до недельной серии!`,
          });
        }
      });

      return suggestions.slice(0, 6);
    },

    currentStreak(history) {
      let streak = 0;
      const days = U.getLastDays(60).reverse();
      for (const k of days) {
        if (history[k]) streak++;
        else if (streak > 0) break;
      }
      return streak;
    },

    notifySuggestion(sug) {
      LifeOS.addNotification(sug.text.replace(/<[^>]+>/g, ''), sug.icon);
    },
  };

  LifeOS.AI = AI;
})(window.LifeOS);
