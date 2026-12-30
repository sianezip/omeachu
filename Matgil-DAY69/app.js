'use strict';

const menus = [
  { id: 'egg', name: '간장계란밥', minutes: 10, ingredients: ['밥', '달걀', '간장'], image: 'assets/egg.svg' },
  { id: 'pasta', name: '토마토 파스타', minutes: 20, ingredients: ['스파게티 면', '토마토', '마늘'], image: 'assets/pasta.svg' },
  { id: 'curry', name: '닭고기 카레', minutes: 30, ingredients: ['닭고기', '감자', '양파'], image: 'assets/curry.svg' }
];
const $ = selector => document.querySelector(selector);
const saved = new Set();
let currentScreen = 'S01';
let limit = 'all';
let selected;
let origin;
let previousScroll;

function updateSaveButton(button, menu) {
  const isSaved = currentScreen === 'S01' ? Boolean(menu.saved) : saved.has(menu.id);
  button.dataset.id = menu.id;
  button.setAttribute('aria-pressed', String(isSaved));
  const label = isSaved ? '저장 해제' : '저장하기';
  if (button.id === 'saveMenu') {
    button.querySelector('span').textContent = label;
  } else {
    button.setAttribute('aria-label', menu.name + ' ' + label);
  }
}

function card(menu) {
  const item = $('#menuCard').content.firstElementChild.cloneNode(true);
  item.querySelector('img').src = menu.image;
  item.querySelector('h2').textContent = menu.name;
  item.querySelector('.time span').textContent = menu.minutes + '분';
  item.querySelector('.meta').textContent = menu.ingredients.join(' · ');
  const link = item.querySelector('.link');
  link.dataset.id = menu.id;
  link.setAttribute('aria-label', menu.name + ' 상세 보기');
  updateSaveButton(item.querySelector('.heart'), menu);
  return item;
}

function filterByTime(items, value) {
  if (value === 'all') return items;
  return items.filter(menu => menu.minutes < Number(value));
}

function renderList() {
  const isSavedList = currentScreen === 'S03';
  const results = isSavedList
    ? menus.filter(menu => saved.has(menu.id))
    : filterByTime(menus, limit);
  const list = $(isSavedList ? '#savedList' : '#menuList');
  const prefix = isSavedList ? '저장한 메뉴 ' : '조건에 맞는 메뉴 ';
  if (isSavedList || results.length) {
    $(isSavedList ? '#savedCount' : '#summary').textContent = prefix + results.length + '개';
  }
  if (!isSavedList) $('#noResults').hidden = results.length > 0;
  list.hidden = !results.length;
  list.replaceChildren(...results.map(card));
  document.querySelectorAll('[data-time]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.time === limit));
  });
}

function renderDetail() {
  $('#detailImage').src = selected.image;
  $('#detailTitle').textContent = selected.name;
  $('#duration').textContent = '조리 시간 ' + selected.minutes + '분';
  $('#ingredients').replaceChildren(...selected.ingredients.map(name => {
    const li = document.createElement('li');
    li.textContent = name;
    return li;
  }));
  updateSaveButton($('#saveMenu'), selected);
}

function show(next, returning = false) {
  currentScreen = next;
  if (next === 'S03') $('#noSaved').hidden = saved.size > 0;
  document.querySelectorAll('main section').forEach(section => {
    section.hidden = section.id !== currentScreen;
  });
  if (currentScreen === 'S02') renderDetail();
  else renderList();
  const title = $('#' + currentScreen + ' h1');
  document.title = '맛길 · ' + (currentScreen === 'S01' ? '메뉴 찾기' : title.textContent);
  const target = returning && $('#' + currentScreen + ' .link[data-id="' + selected.id + '"]');
  (target || title).focus({ preventScroll: true });
  window.scrollTo(0, target ? previousScroll : 0);
}

function toggle(menu, button) {
  if (saved.has(menu.id)) saved.delete(menu.id);
  else saved.add(menu.id);
  if (currentScreen !== 'S02') menu.saved = saved.has(menu.id);
  $('#badge').hidden = !saved.size;
  $('#badge').textContent = saved.size;
  $('#feedback').textContent = menu.name + (saved.has(menu.id) ? ' 저장 완료' : ' 저장 해제');
  if (currentScreen === 'S03') {
    const index = [...document.querySelectorAll('#savedList .heart')].indexOf(button);
    renderList();
    const buttons = document.querySelectorAll('#savedList .heart');
    (buttons[index] || buttons[index - 1] || $('#savedTitle')).focus();
  } else updateSaveButton(button, menu);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.time) {
    limit = button.dataset.time;
    renderList();
    return;
  }
  const menu = menus.find(item => item.id === button.dataset.id);
  switch (button.dataset.action) {
    case 'home': limit = 'all'; show('S01'); break;
    case 'reset':
      limit = 'all';
      renderList();
      $('[data-time="all"]').focus();
      break;
    case 'saved': show('S03'); break;
    case 'browse': show('S01'); break;
    case 'detail':
      selected = menu;
      origin = currentScreen;
      previousScroll = window.scrollY;
      show('S02');
      break;
    case 'back':
      if (origin === 'S01') limit = 'all';
      show(origin, true);
      break;
    case 'toggle': toggle(menu, button); break;
  }
});
renderList();
