'use strict';

const SAMPLE_TEXT = `<div>   Привет!   Срочная  РЕКЛАМА нового курса. </div>
Контакты менеджера: ivan.petrov@example.com, support@shop-test.ru (дубль: ivan.petrov@example.com).
Телефоны: +7 (999) 123-45-67, 8-800-555-35-35 и +7 905 111 22 33.



<p>Ссылки:</p> https://developer.mozilla.org/ru/docs/Web/JavaScript и http://example.org/promo?id=42
Цены: базовый тариф 1500 ₽, расширенный 4 990 руб., скидка 250$ только сегодня!
Это не спам, всё абсолютно Бесплатно!`;

const PATTERNS = {
  'Email': /[\w.+-]+@(?:[\w-]+\.)+[a-z]{2,}/gi,
  // последний символ ссылки не может быть точкой, запятой и т.п.
  'Ссылки': /https?:\/\/[^\s<>"]*[^\s<>".,;:!?)]/gi,
  'Телефоны': /(?<!\d)(?:\+7|8)[ -]?\(?\d{3}\)?[ -]?\d{3}[ -]?\d{2}[ -]?\d{2}(?!\d)/g,
  'Цены': /(?<![\d.,])(?:\d{1,3}(?:[ \u00a0]\d{3})+|\d+)(?:[.,]\d+)?[ \u00a0]?(?:₽|руб(?![а-яё])\.?|\$)/gi,
};

// ---------- Парсинг ----------
function findData(text) {
  return Object.entries(PATTERNS).map(([title, regex]) => [title, [...new Set(text.match(regex) || [])]]);
}

// ---------- Очистка ----------
function cleanText(text) {
  return text
    .replace(/<[^>]+>/g, '')            // HTML-теги
    .replace(/[ \t]+/g, ' ')            // повторные пробелы и табы
    .replace(/^ +| +$/gm, '')           // пробелы по краям строк
    .replace(/\n{3,}/g, '\n\n')         // лишние переносы
    .replace(/реклама|спам|бесплатно/gi, '***'); // стоп-слова
}

// ---------- Подсветка ----------
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlight(text, query, caseSensitive, container) {
  if (!query) {
    container.textContent = text;
    return 0;
  }
  const regex = new RegExp(`(${escapeRegex(query)})`, caseSensitive ? 'g' : 'gi');
  const parts = text.split(regex); // нечётные элементы - совпадения
  container.replaceChildren(...parts.map((part, i) =>
    i % 2 ? createEl('mark', part) : document.createTextNode(part)));
  return (parts.length - 1) / 2;
}

// ---------- Отрисовка ----------
const $ = (id) => document.getElementById(id);

function createEl(tag, text = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

function renderFound(groups) {
  $('found').replaceChildren(...groups.map(([title, items]) => {
    const section = createEl('section');
    const list = createEl('ul');
    list.append(...items.map((item) => createEl('li', item)));
    section.append(createEl('h3', `${title} (${items.length})`), items.length ? list : createEl('p', 'Не найдено'));
    return section;
  }));
}

function renderCleaned(source) {
  const result = cleanText(source);
  $('cleaned').textContent = result;
  $('charStats').textContent =
    `Символов было: ${source.length}, осталось: ${result.length}, удалено: ${source.length - result.length}`;
}

function updateSearch() {
  const count = highlight($('source').value, $('query').value, $('caseSensitive').checked, $('preview'));
  $('matchCount').textContent = `Найдено совпадений: ${count}`;
}

$('btnSample').addEventListener('click', () => {
  $('source').value = SAMPLE_TEXT;
  updateSearch();
});
$('btnFind').addEventListener('click', () => renderFound(findData($('source').value)));
$('btnClean').addEventListener('click', () => renderCleaned($('source').value));
$('source').addEventListener('input', updateSearch);
$('query').addEventListener('input', updateSearch);
$('caseSensitive').addEventListener('change', updateSearch);
