const express = require('express');
const axios = require('axios');
const path = require('path');
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
const categoryNames = {
  business: 'Бизнес',
  economics: 'Экономика',
  finances: 'Финансы',
  politics: 'Политика',
  auto: 'Авто',
  technology: 'Технологии',
};
const categoryRssUrls = {
  business: 'https://www.vedomosti.ru/rss/rubric/business',
  economics: 'https://www.vedomosti.ru/rss/rubric/economics',
  finances: 'https://www.vedomosti.ru/rss/rubric/finance',
  politics: 'https://www.vedomosti.ru/rss/rubric/politics',
  auto: 'https://www.vedomosti.ru/rss/rubric/auto',
  technology: 'https://www.vedomosti.ru/rss/rubric/technology',
};
app.get('/:count/news/for/:category', async (req, res) => {
  const { count, category } = req.params;
  const numCount = parseInt(count, 10);
  if (isNaN(numCount) || numCount <= 0 || numCount > 50) {
    return res.status(400).send('Некорректное количество новостей. Укажите число от 1 до 50.');
  }
  const rssUrl = categoryRssUrls[category];
  if (!rssUrl) {
    return res.status(400).send(`Категория "${category}" не поддерживается. Доступные: ${Object.keys(categoryRssUrls).join(', ')}`);
  }

  try {
    const rss2jsonUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
    const response = await axios.get(rss2jsonUrl);

    if (response.data.status !== 'ok') {
      throw new Error(response.data.message || 'Ошибка при получении RSS');
    }
    const items = response.data.items.slice(0, numCount);
    const categoryName = categoryNames[category] || category;
    res.render('news', { count: numCount, categoryName, items });
  } catch (error) {
    console.error('Ошибка:', error.message);
    res.status(500).send('Не удалось получить новости. Попробуйте позже.');
  }
});
app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});