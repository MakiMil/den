/* ============================================================
   Life OS — Data Module
   Recipe database, food products, achievements, daily tips.
   ============================================================ */

(function (LifeOS) {
  'use strict';

  /* Each recipe: id, name, type (breakfast|lunch|dinner|snack),
     emoji, time(min), servings, protein, fat, carbs, calories,
     ingredients: [{name, qty, unit}], steps: [string],
     tags: ['chicken','fast',...] */
  const recipes = [
    // ---------------- BREAKFAST ----------------
    {
      id: 'r_oatmeal', name: 'Овсяная каша с ягодами', type: 'breakfast', emoji: '🥣', time: 10, servings: 1,
      protein: 12, fat: 8, carbs: 55, calories: 340,
      ingredients: [{ name: 'Овсяные хлопья', qty: 60, unit: 'г' }, { name: 'Молоко', qty: 200, unit: 'мл' }, { name: 'Ягоды', qty: 80, unit: 'г' }, { name: 'Мёд', qty: 10, unit: 'г' }],
      steps: ['Залейте овсянку молоком и варите 5 минут.', 'Добавьте ягоды и мёд.', 'Подавайте тёплой.'],
      tags: ['fast', 'vegetarian', 'oats', 'berries'],
    },
    {
      id: 'r_omelette', name: 'Омлет с овощами', type: 'breakfast', emoji: '🍳', time: 12, servings: 1,
      protein: 18, fat: 16, carbs: 6, calories: 240,
      ingredients: [{ name: 'Яйца', qty: 3, unit: 'шт' }, { name: 'Помидор', qty: 1, unit: 'шт' }, { name: 'Сыр', qty: 30, unit: 'г' }, { name: 'Масло растительное', qty: 5, unit: 'мл' }],
      steps: ['Взбейте яйца с солью.', 'Обжарьте нарезанные овощи.', 'Залейте яйцами, посыпьте сыром, готовьте до застывания.'],
      tags: ['fast', 'eggs', 'vegetables'],
    },
    {
      id: 'r_toast_avocado', name: 'Тост с авокадо и яйцом', type: 'breakfast', emoji: '🥑', time: 10, servings: 1,
      protein: 14, fat: 22, carbs: 28, calories: 360,
      ingredients: [{ name: 'Хлеб цельнозерновой', qty: 2, unit: 'шт' }, { name: 'Авокадо', qty: 1, unit: 'шт' }, { name: 'Яйцо', qty: 1, unit: 'шт' }, { name: 'Лимон', qty: 0.5, unit: 'шт' }],
      steps: ['Поджарьте хлеб.', 'Разомните авокадо с лимоном.', 'Сварите яйцо и выложите на тост.'],
      tags: ['fast', 'avocado', 'eggs'],
    },
    {
      id: 'r_pancakes', name: 'Сырники', type: 'breakfast', emoji: '🧀', time: 25, servings: 2,
      protein: 16, fat: 10, carbs: 42, calories: 320,
      ingredients: [{ name: 'Творог', qty: 300, unit: 'г' }, { name: 'Яйцо', qty: 1, unit: 'шт' }, { name: 'Мука', qty: 60, unit: 'г' }, { name: 'Сахар', qty: 20, unit: 'г' }],
      steps: ['Смешайте творог, яйцо, муку и сахар.', 'Сформируйте лепёшки.', 'Обжарьте на среднем огне до золотистости.'],
      tags: ['cottage cheese', 'vegetarian'],
    },
    {
      id: 'r_smoothie', name: 'Протеиновый смузи', type: 'breakfast', emoji: '🥤', time: 5, servings: 1,
      protein: 25, fat: 6, carbs: 30, calories: 280,
      ingredients: [{ name: 'Банан', qty: 1, unit: 'шт' }, { name: 'Молоко', qty: 250, unit: 'мл' }, { name: 'Протеин', qty: 30, unit: 'г' }, { name: 'Орехи', qty: 20, unit: 'г' }],
      steps: ['Положите всё в блендер.', 'Взбейте до однородности.', 'Подавайте охлаждённым.'],
      tags: ['fast', 'protein', 'banana'],
    },
    // ---------------- LUNCH ----------------
    {
      id: 'r_chicken_rice', name: 'Курица с рисом и брокколи', type: 'lunch', emoji: '🍗', time: 30, servings: 2,
      protein: 42, fat: 14, carbs: 55, calories: 520,
      ingredients: [{ name: 'Куриное филе', qty: 300, unit: 'г' }, { name: 'Рис', qty: 150, unit: 'г' }, { name: 'Брокколи', qty: 200, unit: 'г' }, { name: 'Соевый соус', qty: 20, unit: 'мл' }],
      steps: ['Отварите рис.', 'Обжарьте курицу до готовности.', 'Добавьте брокколи, тушите 5 минут.', 'Смешайте с рисом, полейте соусом.'],
      tags: ['chicken', 'rice', 'broccoli'],
    },
    {
      id: 'r_borshch', name: 'Борщ', type: 'lunch', emoji: '🍲', time: 60, servings: 4,
      protein: 18, fat: 12, carbs: 30, calories: 300,
      ingredients: [{ name: 'Свёкла', qty: 200, unit: 'г' }, { name: 'Капуста', qty: 200, unit: 'г' }, { name: 'Говядина', qty: 300, unit: 'г' }, { name: 'Картофель', qty: 200, unit: 'г' }, { name: 'Морковь', qty: 1, unit: 'шт' }],
      steps: ['Сварите бульон с говядиной.', 'Натрите свёклу, обжарьте.', 'Добавьте овощи, варите 20 минут.', 'Подавайте со сметаной.'],
      tags: ['beef', 'soup', 'vegetables'],
    },
    {
      id: 'r_pasta', name: 'Паста с томатным соусом', type: 'lunch', emoji: '🍝', time: 20, servings: 2,
      protein: 14, fat: 10, carbs: 70, calories: 440,
      ingredients: [{ name: 'Паста', qty: 200, unit: 'г' }, { name: 'Томаты', qty: 300, unit: 'г' }, { name: 'Чеснок', qty: 2, unit: 'зуб' }, { name: 'Сыр', qty: 40, unit: 'г' }],
      steps: ['Отварите пасту.', 'Приготовьте соус из томатов и чеснока.', 'Смешайте, посыпьте сыром.'],
      tags: ['pasta', 'vegetarian', 'tomato'],
    },
    {
      id: 'r_salmon', name: 'Лосось с овощами', type: 'lunch', emoji: '🐟', time: 25, servings: 2,
      protein: 40, fat: 22, carbs: 12, calories: 420,
      ingredients: [{ name: 'Филе лосося', qty: 300, unit: 'г' }, { name: 'Цукини', qty: 1, unit: 'шт' }, { name: 'Лимон', qty: 1, unit: 'шт' }, { name: 'Масло оливковое', qty: 15, unit: 'мл' }],
      steps: ['Замаринуйте лосось в лимоне.', 'Запекайте 15 минут при 180°C.', 'Подавайте с запечённым цукини.'],
      tags: ['fish', 'keto', 'zucchini'],
    },
    {
      id: 'r_beef_bowl', name: 'Боул с говядиной и киноа', type: 'lunch', emoji: '🥗', time: 35, servings: 2,
      protein: 38, fat: 16, carbs: 48, calories: 480,
      ingredients: [{ name: 'Говядина', qty: 250, unit: 'г' }, { name: 'Киноа', qty: 120, unit: 'г' }, { name: 'Шпинат', qty: 100, unit: 'г' }, { name: 'Авокадо', qty: 1, unit: 'шт' }],
      steps: ['Отварите киноа.', 'Обжарьте говядину.', 'Выложите в миску с зеленью и авокадо.'],
      tags: ['beef', 'quinoa', 'healthy'],
    },
    {
      id: 'r_soup_lentil', name: 'Чечевичный суп', type: 'lunch', emoji: '🍜', time: 40, servings: 3,
      protein: 20, fat: 6, carbs: 45, calories: 320,
      ingredients: [{ name: 'Чечевица', qty: 200, unit: 'г' }, { name: 'Морковь', qty: 1, unit: 'шт' }, { name: 'Лук', qty: 1, unit: 'шт' }, { name: 'Карри', qty: 5, unit: 'г' }],
      steps: ['Обжарьте лук и морковь.', 'Добавьте чечевицу и специи.', 'Варите 30 минут до мягкости.'],
      tags: ['vegetarian', 'lentil', 'soup'],
    },
    // ---------------- DINNER ----------------
    {
      id: 'r_fish_veg', name: 'Рыба на пару с овощами', type: 'dinner', emoji: '🐠', time: 25, servings: 2,
      protein: 34, fat: 10, carbs: 18, calories: 300,
      ingredients: [{ name: 'Белая рыба', qty: 300, unit: 'г' }, { name: 'Кабачок', qty: 1, unit: 'шт' }, { name: 'Морковь', qty: 1, unit: 'шт' }, { name: 'Лимон', qty: 1, unit: 'шт' }],
      steps: ['Нарежьте овощи.', 'Готовьте рыбу на пару с лимоном 15 минут.', 'Подавайте с овощами.'],
      tags: ['fish', 'light', 'steamed'],
    },
    {
      id: 'r_steak', name: 'Стейк с салатом', type: 'dinner', emoji: '🥩', time: 20, servings: 2,
      protein: 45, fat: 28, carbs: 8, calories: 480,
      ingredients: [{ name: 'Стейк говяжий', qty: 350, unit: 'г' }, { name: 'Салат', qty: 100, unit: 'г' }, { name: 'Помидоры черри', qty: 150, unit: 'г' }, { name: 'Масло', qty: 10, unit: 'г' }],
      steps: ['Разогрейте сковороду.', 'Обжарьте стейк по 3 минуты с каждой стороны.', 'Подавайте с салатом.'],
      tags: ['beef', 'keto', 'salad'],
    },
    {
      id: 'r_cauliflower', name: 'Запечённая цветная капуста', type: 'dinner', emoji: '🥦', time: 35, servings: 2,
      protein: 10, fat: 14, carbs: 22, calories: 240,
      ingredients: [{ name: 'Цветная капуста', qty: 400, unit: 'г' }, { name: 'Сыр', qty: 60, unit: 'г' }, { name: 'Сметана', qty: 40, unit: 'г' }],
      steps: ['Разберите капусту на соцветия.', 'Смешайте со сметаной и сыром.', 'Запекайте 25 минут при 200°C.'],
      tags: ['vegetarian', 'cheese', 'baked'],
    },
    {
      id: 'r_tacos', name: 'Овощные тако', type: 'dinner', emoji: '🌮', time: 25, servings: 2,
      protein: 16, fat: 14, carbs: 40, calories: 360,
      ingredients: [{ name: 'Тортилья', qty: 4, unit: 'шт' }, { name: 'Фасоль', qty: 200, unit: 'г' }, { name: 'Авокадо', qty: 1, unit: 'шт' }, { name: 'Помидор', qty: 1, unit: 'шт' }],
      steps: ['Разогрейте тортильи.', 'Выложите фасоль и нарезанные овощи.', 'Украсьте авокадо.'],
      tags: ['vegetarian', 'beans', 'mexican'],
    },
    {
      id: 'r_chicken_salad', name: 'Салат с курицей и гранатом', type: 'dinner', emoji: '🥙', time: 15, servings: 2,
      protein: 32, fat: 18, carbs: 14, calories: 340,
      ingredients: [{ name: 'Куриное филе', qty: 250, unit: 'г' }, { name: 'Салат', qty: 100, unit: 'г' }, { name: 'Гранат', qty: 1, unit: 'шт' }, { name: 'Орехи', qty: 30, unit: 'г' }],
      steps: ['Нарежьте готовую курицу.', 'Смешайте с зеленью и гранатом.', 'Заправьте маслом.'],
      tags: ['chicken', 'salad', 'healthy'],
    },
    // ---------------- SNACK ----------------
    {
      id: 'r_yogurt', name: 'Йогурт с орехами', type: 'snack', emoji: '🥛', time: 3, servings: 1,
      protein: 14, fat: 10, carbs: 18, calories: 200,
      ingredients: [{ name: 'Йогурт', qty: 200, unit: 'г' }, { name: 'Орехи', qty: 25, unit: 'г' }, { name: 'Мёд', qty: 10, unit: 'г' }],
      steps: ['Выложите йогурт в миску.', 'Добавьте орехи и мёд.'],
      tags: ['fast', 'yogurt', 'nuts'],
    },
    {
      id: 'r_apple_pb', name: 'Яблоко с арахисовой пастой', type: 'snack', emoji: '🍎', time: 3, servings: 1,
      protein: 8, fat: 14, carbs: 25, calories: 240,
      ingredients: [{ name: 'Яблоко', qty: 1, unit: 'шт' }, { name: 'Арахисовая паста', qty: 20, unit: 'г' }],
      steps: ['Нарежьте яблоко дольками.', 'Подавайте с арахисовой пастой.'],
      tags: ['fast', 'apple', 'peanut'],
    },
    {
      id: 'r_crackers', name: 'Сырные крекеры с авокадо', type: 'snack', emoji: '🥑', time: 7, servings: 1,
      protein: 10, fat: 16, carbs: 18, calories: 230,
      ingredients: [{ name: 'Крекеры', qty: 4, unit: 'шт' }, { name: 'Авокадо', qty: 0.5, unit: 'шт' }, { name: 'Сыр', qty: 30, unit: 'г' }],
      steps: ['Намажьте крекеры авокадо.', 'Сверху положите сыр.'],
      tags: ['fast', 'cheese', 'avocado'],
    },
    {
      id: 'r_veg_sticks', name: 'Овощные палочки с хумусом', type: 'snack', emoji: '🥕', time: 8, servings: 1,
      protein: 6, fat: 8, carbs: 20, calories: 170,
      ingredients: [{ name: 'Морковь', qty: 1, unit: 'шт' }, { name: 'Огурец', qty: 1, unit: 'шт' }, { name: 'Хумус', qty: 50, unit: 'г' }],
      steps: ['Нарежьте овощи палочками.', 'Подавайте с хумусом.'],
      tags: ['fast', 'vegetables', 'hummus'],
    },
  ];

  /* Common food products for pantry / shopping categories */
  const products = [
    'Овсяные хлопья', 'Молоко', 'Яйца', 'Хлеб цельнозерновой', 'Куриное филе', 'Рис', 'Брокколи',
    'Говядина', 'Картофель', 'Морковь', 'Лук', 'Помидоры', 'Сыр', 'Творог', 'Банан', 'Авокадо',
    'Орехи', 'Йогурт', 'Яблоко', 'Лосось', 'Цукини', 'Чечевица', 'Киноа', 'Шпинат', 'Фасоль',
    'Тортилья', 'Гранат', 'Сметана', 'Мёд', 'Масло растительное', 'Соевый соус', 'Чеснок',
    'Свёкла', 'Капуста', 'Паста', 'Цветная капуста', 'Томаты', 'Крекеры', 'Арахисовая паста',
    'Огурец', 'Хумус', 'Лимон', 'Мука', 'Сахар', 'Протеин', 'Ягоды', 'Масло оливковое', 'Кабачок',
  ];

  const achievements = [
    { id: 'first_meal', name: 'Первый приём пищи', desc: 'Отметьте первое блюдо', icon: '🍽️', check: (d) => Object.keys(d.dietStatus || {}).length > 0 },
    { id: 'water_master', name: 'Мастер воды', desc: 'Выпейте норму воды 7 дней подряд', icon: '💧', check: (d) => d.waterStreak >= 7 },
    { id: 'habit_hero', name: 'Герой привычек', desc: 'Выполните 50 привычек', icon: '🔥', check: (d) => d.totalHabits >= 50 },
    { id: 'early_bird', name: 'Ранняя пташка', desc: 'Ложитесь до 23:00 неделю', icon: '🌅', check: (d) => d.earlyStreak >= 7 },
    { id: 'planner', name: 'Планировщик', desc: 'Создайте 5 событий в расписании', icon: '📅', check: (d) => (LifeOS.storage.get('schedule', []).length) >= 5 },
    { id: 'shopper', name: 'Запасливый', desc: 'Сформируйте список покупок', icon: '🛒', check: (d) => LifeOS.storage.get('shopping', []).length > 0 },
    { id: 'cook', name: 'Домашний повар', desc: 'Приготовьте 10 блюд', icon: '👨‍🍳', check: (d) => d.cookedMeals >= 10 },
    { id: 'active', name: 'Активный', desc: 'Пройдите 50 000 шагов суммарно', icon: '🚶', check: (d) => d.totalSteps >= 50000 },
    { id: 'streak7', name: 'Неделя подряд', desc: 'Откройте приложение 7 дней', icon: '⭐', check: (d) => d.openStreak >= 7 },
    { id: 'collector', name: 'Коллекционер', desc: 'Разблокируйте 5 достижений', icon: '🏆', check: (d) => Object.keys(LifeOS.storage.get('achievements', {})).length >= 5 },
  ];

  const tips = [
    'Пейте стакан воды сразу после пробуждения — это запускает метаболизм.',
    'Готовьте еду на 2–3 дня вперёд, чтобы не срываться с рациона.',
    'Делайте перерывы на растяжку каждые 60 минут работы.',
    'Сон до полуночи вдвое эффективнее сна после.',
    'Добавьте белок в каждый приём пищи для насыщения.',
    'Прогулка 15 минут после обеда улучшает пищеварение.',
    'Используйте технику «2 минуты»: если дело занимает меньше 2 минут — сделайте сразу.',
    'Держите список покупок под рукой, чтобы не покупать лишнего.',
    'Заменяйте сахар мёдом или ягодами — вкуснее и полезнее.',
    'Ведите дневник настроения, чтобы замечать триггеры стресса.',
  ];

  LifeOS.data = { recipes, products, achievements, tips };
  LifeOS.getRecipeById = (id) => recipes.find((r) => r.id === id);
})(window.LifeOS);
