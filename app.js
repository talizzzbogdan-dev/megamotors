'use strict';

const $ = selector => document.querySelector(selector);
const page = document.body.dataset.page;
const params = new URLSearchParams(location.search);
const current = cars.find(car => car.id === params.get('id'));
const title = car => `${car.brand} ${car.model}`;
const num = value => value.toLocaleString('ru-RU');
const price = car => `€ ${num(car.price)}`;
const unique = (key, list = cars) => [...new Set(list.map(car => car[key]))];

const paths = {
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  play: 'M6 4v16l13-8Z',
  heart: 'M12 21C9 18 2 14 2 8.5a5.5 5.5 0 0 1 10-3.1 5.5 5.5 0 0 1 10 3.1C22 14 15 18 12 21Z',
  menu: 'M3 5h18M3 12h18M3 19h18',
  close: 'M5 5l14 14M19 5 5 19',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l6 6',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M4 6q8 3 16 0M4 18q8-3 16 0M12 2c-6 4-6 16 0 20 6-4 6-16 0-20Z',
  shield: 'M12 2 3 6c0 8 2 13 9 16 7-3 9-8 9-16ZM8 12l3 3 5-6',
  truck: 'M4 18H1V5h13v13H8m6-10h4l4 5v5h-2m-4 0h-2m3-10v5h5M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  headset: 'M3 12v-1a9 9 0 0 1 18 0v1M6 11H4q-2 0-2 2v3q0 2 2 2h2Zm12 0h2q2 0 2 2v3q0 2-2 2h-2Zm2 7q0 4-7 4h-2',
  car: 'M3 10 5 5q.5-1 2-1h10q1.5 0 2 1l2 5m-18 0h18l1 2v6H2v-6Zm1 8v2h2v-2m12 0v2h2v-2M5 13h2m10 0h2',
  suv: 'M2 16V7h12l4 5 4 1v4h-2M2 16v1h2m4 0h8M3 11h13M10 7v4M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  sedan: 'M4 17H1v-5l4-1 3-4h6l4 4 5 2v4h-3M8 17h8M5 11h13M12 7v4M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  fuel: 'M2 21h13M4 21V4h9v17M4 10h9m0 3h2q2 0 2 2v2a2 2 0 0 0 4 0V8l-4-4m2 2v4h2',
  gear: 'M4 5v14m8-14v14m8-14v7H4M2 4h4m4 0h4m4 0h4M2 20h4m4 0h4'
};
const icon = name => `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));

const storageKey = 'megamotors.favorites.v1';
function readFavorites() {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return new Set(cars.filter(c => Array.isArray(ids) && ids.includes(c.id)).map(c => c.id));
  } catch {
    return new Set();
  }
}
let saved = readFavorites();

const logo = '<a class="logo" href="index.html">MEGA<span>MOTORS</span></a>';
const links = { catalog: 'Автомобили', services: 'Услуги', about: 'О компании', contacts: 'Контакты' };
const active = key => page === key ? 'aria-current="page"' : '';
$('header').innerHTML = `<div class="wrap bar">
  ${logo}
  <nav id="nav" aria-label="Основная навигация">
    ${Object.entries(links).map(([key, text]) => `<a href="${key}.html" ${active(key)}>${text}</a>`).join('')}
  </nav>
  <a class="saved" href="favorites.html" ${active('favorites')}>${icon('heart')}<span>Избранное</span><b id="count"></b></a>
  <a class="btn" href="contacts.html#request">Подать заявку</a>
  <button id="menu" aria-label="Меню" aria-expanded="false" aria-controls="nav">${icon('menu')}</button>
</div>`;
$('footer').innerHTML = `<div class="wrap">${logo}<p>Демонстрационная версия. Автомобили, характеристики и цены условные. Изображения временные.</p></div>`;

function menu(open) {
  $('#menu').setAttribute('aria-expanded', open);
  $('#menu').innerHTML = icon(open ? 'close' : 'menu');
  $('#nav').classList.toggle('open', open);
  if (open) $('#nav a').focus();
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
$('header').addEventListener('focusout', event => {
  if ($('#nav').classList.contains('open') && event.relatedTarget && !event.relatedTarget.closest('header')) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#nav').classList.contains('open')) {
    menu(false);
    $('#menu').focus();
  }
});
document.addEventListener('click', event => {
  if (!event.composedPath().includes($('header')) && $('#nav').classList.contains('open')) menu(false);
});

function favorite(car) {
  return `<button type="button" class="favorite" data-id="${car.id}">${icon('heart')}</button>`;
}
function syncFavorites() {
  $('#count').textContent = saved.size || '';
  $('.saved').setAttribute('aria-label', `Избранное, автомобилей: ${saved.size}`);
  document.querySelectorAll('.favorite').forEach(button => {
    const id = button.dataset.id;
    const on = saved.has(id);
    button.setAttribute('aria-pressed', on);
    const label = on ? 'Убрать из избранного' : 'Добавить в избранное';
    button.setAttribute('aria-label', `${label}: ${title(cars.find(c => c.id === id))}`);
  });
}
function refreshSaved() {
  if (page === 'favorites') render(cars.filter(c => saved.has(c.id)));
  else syncFavorites();
}
document.addEventListener('click', event => {
  const button = event.target.closest('.favorite');
  if (!button) return;
  const id = button.dataset.id;
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    $('footer p').textContent = 'Хранилище браузера недоступно. Избранное действует только на этой странице.';
  }
  refreshSaved();
});
window.addEventListener('pageshow', () => { saved = readFavorites(); refreshSaved(); });
window.addEventListener('storage', () => { saved = readFavorites(); refreshSaved(); });

function empty(heading, text) {
  return `<section class="empty"><h2>${heading}</h2><p>${text}</p>
    <a class="btn" href="catalog.html">Все автомобили ${icon('arrow')}</a></section>`;
}
function render(list) {
  $('#cars').innerHTML = list.map(car => `
    <article class="card">
      <a href="car.html?id=${car.id}">
        <img src="assets/images/${car.id}.webp" alt="" width="720" height="356" loading="lazy">
        <div class="info">
          <h3>${title(car)}</h3>
          <p>${car.version}, ${car.year}</p>
          <strong>${price(car)}</strong>
          <div class="specs">
            <span>${icon('car')}${num(car.km)} км</span>
            <span>${icon('fuel')}${car.fuel}</span>
            <span>${icon('gear')}Автомат</span>
          </div>
        </div>
      </a>
      ${favorite(car)}
    </article>`).join('') || (page === 'favorites'
      ? empty('Здесь пока нет автомобилей', 'Нажмите на сердце в карточке, чтобы сохранить автомобиль.')
      : empty('Совпадений нет', 'Измените запрос или сбросьте фильтры.'));
  syncFavorites();
}

function arrivals() {
  const regions = ['', ...unique('region')];
  $('#regions').innerHTML = regions.map(region =>
    `<button data-region="${region}" aria-pressed="${!region}">${region || 'Все автомобили'}</button>`
  ).join('');
  $('#regions').onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const region = button.dataset.region;
    for (const el of $('#regions').children) el.setAttribute('aria-pressed', el === button);
    render(cars.filter(c => !region || region === c.region).slice(0, 4));
    $('.section-title .more').href = region ? 'catalog.html?region=' + encodeURIComponent(region) : 'catalog.html';
  };
  render(cars.slice(0, 4));
}

function search() {
  const field = (name, label) => `<label class="field">${label}<select name="${name}"></select></label>`;
  const bodies = [['', 'Все авто', 'car'], ['Кроссовер', 'Кроссоверы', 'suv'], ['Седан', 'Седаны', 'sedan']];
  $('#search').innerHTML = `<form id="filters" action="catalog.html" method="get" role="search">
    <div class="search-top">
      <div class="types" role="radiogroup" aria-label="Кузов">
        ${bodies.map(([value, name, symbol]) => `<label>
          <input type="radio" name="body" value="${value}" ${value ? '' : 'checked'}>
          <span>${icon(symbol)}${name}</span></label>`).join('')}
      </div>
      <label class="query">${icon('search')}<input type="search" name="q" placeholder="Марка, модель или комплектация" aria-label="Поиск по марке, модели или комплектации" maxlength="100"></label>
    </div>
    <div class="fields">
      ${field('brand','Марка')}${field('model','Модель')}${field('year','Год от')}
      <label class="field">Цена до, €<input name="price" type="number" min="0" inputmode="numeric" placeholder="Любая"></label>
      ${field('region','Регион')}
      <button class="btn">${icon('search')}Найти<span> автомобиль</span></button>
    </div>
  </form>`;

  const form = $('#filters');
  const f = form.elements;
  function choices(select, values, placeholder, initial) {
    select.replaceChildren(new Option(placeholder, ''), ...values.map(value => new Option(value, value)));
    if (values.map(String).includes(initial)) select.value = initial;
  }
  function updateModels(initial) {
    const list = cars.filter(c => !f.brand.value || c.brand === f.brand.value);
    choices(f.model, unique('model', list).sort(), 'Любая', initial);
  }
  choices(f.brand, unique('brand').sort(), 'Любая', params.get('brand'));
  updateModels(params.get('model'));
  f.brand.onchange = () => updateModels(f.model.value);
  choices(f.year, unique('year').sort((a,b) => b-a), 'Любой', params.get('year'));
  choices(f.region, unique('region'), 'Любой', params.get('region'));
  if (bodies.some(([key]) => key === params.get('body'))) f.body.value = params.get('body');
  f.q.value = params.get('q') || '';
  if (/^\d+$/.test(params.get('price'))) f.price.value = params.get('price');

  if (page !== 'catalog') return;
  const sort = $('#sort');
  const orders = {
    cheap: (a,b) => a.price - b.price,
    expensive: (a,b) => b.price - a.price,
    new: (a,b) => b.year - a.year,
    mileage: (a,b) => a.km - b.km
  };
  if (Object.hasOwn(orders, params.get('sort'))) sort.value = params.get('sort');
  const normalize = s => s.toLowerCase().replace(/[\s.-]/g, '');
  const query = normalize(f.q.value);
  const matches = cars.filter(car =>
    (!f.body.value || car.body === f.body.value) &&
    (!f.brand.value || car.brand === f.brand.value) &&
    (!f.model.value || car.model === f.model.value) &&
    (!f.region.value || car.region === f.region.value) &&
    (!f.price.value || car.price <= Number(f.price.value)) &&
    car.year >= Number(f.year.value) &&
    [title(car) + car.version, car.brand + car.version, car.model + car.brand]
      .some(text => normalize(text).includes(query))
  );
  $('#found').textContent = `Найдено: ${matches.length}`;
  function sortedResults() {
    render(sort.value ? [...matches].sort(orders[sort.value]) : matches);
  }
  sort.onchange = () => {
    const url = new URL(location.href);
    if (sort.value) url.searchParams.set('sort', sort.value);
    else url.searchParams.delete('sort');
    history.replaceState(null, '', url);
    sortedResults();
  };
  sortedResults();
}

function detail(car) {
  if (!car) {
    $('#vehicle').innerHTML = empty('Автомобиль не найден', 'Проверьте ссылку или выберите другую модель в каталоге.');
    return;
  }
  document.title = `${title(car)}, ${car.year} — MEGAMOTORS`;
  const attributes = {
    'Год выпуска': car.year, 'Пробег': num(car.km) + ' км', 'Двигатель': car.engine + ' л · ' + car.fuel,
    'Коробка': 'Автомат', 'Привод': car.drive, 'Кузов': car.body, 'Цвет': car.color, 'Страна': car.country
  };
  $('#vehicle').innerHTML = `<nav class="crumbs" aria-label="Путь к автомобилю">
      <a href="index.html">Главная</a> / <a href="catalog.html">Автомобили</a> /
      <a href="catalog.html?brand=${encodeURIComponent(car.brand)}">${car.brand}</a> / ${car.model}
    </nav>
    <div class="details">
      <div class="detail-title">
        <div><h1>${title(car)}</h1><p>${car.version} · ${car.year} · ${car.country}</p></div>
        ${favorite(car)}
      </div>
      <img src="assets/images/${car.id}.webp" alt="${title(car)}" class="photo">
      <aside class="panel">
        <strong>${price(car)}</strong>
        <p>Демонстрационная цена</p>
        <a class="btn" href="contacts.html?id=${car.id}#request">Подать заявку ${icon('arrow')}</a>
        <a class="btn secondary" href="services.html">Как это работает</a>
      </aside>
      <section><h2>Основные характеристики</h2>
        <dl>${Object.entries(attributes).map(([key,value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>
      </section>
    </div>`;
}

function requestForm() {
  const form = $('#request');
  const fields = [$('#name'), $('#contact'), $('#message')];
  const status = $('#status');
  if (current) $('#message').value = `Интересует ${title(current)} ${current.version}, ${current.year} г. `;
  form.oninput = event => {
    event.target.setCustomValidity('');
    $('#draft').hidden = true;
    $('#summary').value = '';
    status.textContent = 'Демо-форма без отправки.';
  };
  form.onsubmit = event => {
    event.preventDefault();
    const [name, contact, message] = fields.map(field => field.value.trim());
    const phone = /^\+?[\d ()-]+$/.test(contact) && /^\d{7,15}$/.test(contact.replace(/\D/g, ''));
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    fields[0].setCustomValidity(name ? '' : 'Укажите имя.');
    fields[1].setCustomValidity(phone || email ? '' : 'Укажите телефон или электронную почту.');
    fields[2].setCustomValidity(message ? '' : 'Опишите ваш запрос.');
    if (!form.reportValidity()) return;
    $('#summary').value = `Имя: ${name}\nКонтакт: ${contact}\nЗапрос: ${message}`;
    $('#draft').hidden = false;
    status.textContent = 'Черновик готов. Данные не отправлены.';
    $('#summary').focus();
  };
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('#summary').value);
      status.textContent = 'Текст скопирован. Данные не отправлены.';
    } catch {
      $('#summary').select();
      status.textContent = 'Скопируйте выделенный текст вручную.';
    }
  };
}

if ($('#search')) search();
if (page === 'index') arrivals();
if (page === 'car') detail(current);
if (page === 'contacts') requestForm();
refreshSaved();
