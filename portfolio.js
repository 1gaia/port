'use strict';

const home = document.getElementById('home');
const homeTitle = document.title;
const projectScreen = document.getElementById('project-screen');
const pages = [...document.querySelectorAll('[data-project-page]')];
const nav = document.querySelector('.nav');
const toggle = document.querySelector('.toggle');
const menus = [...nav.querySelectorAll('a')];
const cardDialog = document.getElementById('travel-card');
const filters = document.querySelector('.filters');
const works = [...document.querySelectorAll('.work')];

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.top')) setMenu(false);
});
matchMedia('(max-width: 800px)').addEventListener('change', () => setMenu(false));

document.getElementById('card-close').addEventListener('click', () => cardDialog.close());
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || cardDialog.open) return;
  if (toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  } else if (!projectScreen.hidden) {
    location.hash = 'projects';
  }
});

filters.hidden = false;
filters.addEventListener('click', event => {
  const filter = event.target.closest('[data-filter]');
  if (!filter) return;
  for (const item of filters.children) item.setAttribute('aria-pressed', String(filter === item));
  for (const card of works) {
    card.hidden = filter.dataset.filter !== 'all' && card.dataset.category !== filter.dataset.filter;
  }
});

const sections = menus.map(item => document.getElementById(item.hash.slice(1)));
let current;
function highlightSection() {
  const atEnd = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
  const active = home.hidden ? 0 : atEnd ? sections.length - 1 :
    sections.reduce((last, section, index) => section.getBoundingClientRect().top <= 105 ? index : last, -1);
  if (current === active) return;
  current = active;
  menus.forEach((item, index) => {
    if (active === index) item.setAttribute('aria-current', 'location');
    else item.removeAttribute('aria-current');
  });
}

function showProject() {
  const hash = location.hash === '#brain-code' ? '#learning-detail' : location.hash;
  const page = pages.find(item => hash === '#' + item.dataset.projectPage + '-detail');
  const previous = pages.find(item => !item.hidden);
  if (cardDialog.open) cardDialog.close();
  setMenu(false);
  home.hidden = Boolean(page);
  projectScreen.hidden = !page;
  for (const item of pages) item.hidden = item !== page;
  if (page) {
    const heading = page.querySelector('h1');
    document.title = heading.textContent + ' | ' + homeTitle;
    window.scrollTo(0, 0);
    heading.focus({preventScroll: true});
  } else {
    document.title = homeTitle;
    if (previous && (!hash || hash === '#projects')) {
      const link = home.querySelector('.btn[href="#' + previous.dataset.projectPage + '-detail"]');
      if (!link.closest('.work').hidden) link.focus({preventScroll: true});
    }
    const target = document.getElementById(hash.substring(1) || 'home');
    if (home.contains(target)) target.scrollIntoView({block: 'start'});
  }
  highlightSection();
}

window.addEventListener('hashchange', showProject);
window.addEventListener('scroll', highlightSection, {passive: true});
window.addEventListener('resize', highlightSection);
showProject();

// 안산한바퀴의 추천 코스와 장소별 권장 체류 시간(분)
const trips = [
    {"label":"바다와 노을","title":"바람 따라 걷는 대부도 바닷길","area":"대부도 남부","mode":"차량 + 도보","dur":"약 4시간","stops":[["바다향기수목원",85],["안산어촌민속박물관",50],["탄도항",90]]},
    {"label":"호수와 예술","title":"호숫가를 따라 미술관 나들이","area":"단원구 도심","mode":"도보","dur":"약 4시간","stops":[["안산산업역사박물관",70],["화랑유원지",55],["경기도미술관",70]]},
    {"label":"초록 산책","title":"초록빛 가득한 도심 속 숲길","area":"상록구","mode":"도보","dur":"약 3시간 30분","stops":[["안산식물원",45],["노적봉폭포공원",50],["김홍도미술관",60]]},
    {"label":"서해 드라이브","title":"해변에서 노을까지 대부도 드라이브","area":"대부도 북부","mode":"차량 + 도보","dur":"약 6시간","stops":[["시화나래조력공원",50],["방아머리해변",60],["방아머리 음식문화거리",55],["구봉도 낙조전망대",110]]},
    {"label":"생태 탐방","title":"갈대와 물새를 찾아 호수에서 습지로","area":"상록구","mode":"차량 + 도보","dur":"약 3시간","stops":[["안산호수공원",60],["안산갈대습지",70]]},
    {"label":"문화와 음식","title":"예술을 보고 세계를 맛보다","area":"단원구 도심","mode":"대중교통 + 도보","dur":"약 3시간","stops":[["경기도미술관",70],["원곡동 다문화음식거리",70]]}
];
const choice = document.getElementById('trip-choice');
const stops = document.getElementById('trip-stops');
const statusText = document.getElementById('trip-status');
const save = document.getElementById('trip-save');
trips.forEach((trip, index) => choice.add(new Option(trip.label + ' · ' + trip.area, index)));

function renderTrip() {
    const trip = trips[choice.selectedIndex];
    document.getElementById('trip-title').textContent = trip.title;
    document.getElementById('trip-meta').textContent = trip.mode + ' · ' + trip.dur;
    stops.replaceChildren(...trip.stops.map(([place, minutes], index) => {
        const row = document.createElement('li');
        const number = document.createElement('b');
        const duration = document.createElement('span');
        number.setAttribute('aria-hidden', 'true');
        number.textContent = index + 1;
        duration.textContent = minutes + '분';
        row.append(number, place, duration);
        return row;
    }));
    statusText.textContent = '';
}
choice.addEventListener('change', renderTrip);
renderTrip();

async function saveTravelCard() {
    const trip = trips[choice.selectedIndex];
    save.disabled = true;
    statusText.textContent = '';
    try {
        const image = document.getElementById('trip-art');
        await Promise.all([image.decode(), document.fonts.load('700 56px Gmarket'), document.fonts.load('500 34px Pretendard')]);
        const paper = document.createElement('canvas');
        paper.width = 1080;
        paper.height = 1080 + 117 * trip.stops.length;
        const ctx = paper.getContext('2d');
        const ink = '#152f3d', sea = '#00756e';
        function line(text, x, y, size, weight, color, width = 932, align = 'left') {
            ctx.fillStyle = color;
            ctx.font = size === 56 ? '700 56px Gmarket, Pretendard, sans-serif' : weight + ' ' + size + 'px Pretendard, sans-serif';
            ctx.textAlign = align;
            ctx.fillText(text, x, y, width);
        }
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, paper.width, paper.height);
        ctx.drawImage(image, 0, 0, 1080, 720);
        ctx.translate(0, 180);
        line('안산한바퀴   /   ' + trip.area, 70, 615, 33, 700, sea);
        line(trip.title, 67, 702, 56, 800, ink);
        line(trip.mode + '   ·   ' + trip.dur, 70, 769, 34, 500, '#4f6375');
        trip.stops.forEach(([place, minutes], i) => {
            const y = 806 + i * 117;
            ctx.fillStyle = '#d3e7e5';
            ctx.fillRect(70, y, 940, 2);
            ctx.fillStyle = '#dff5f0';
            ctx.beginPath();
            ctx.arc(103, y + 59, 32, 0, 2 * Math.PI);
            ctx.fill();
            line(String(i+1), 103, y + 70, 34, 700, sea, 60, 'center');
            line(place, 161, y + 73, 40, 700, ink, 675);
            line(minutes + '분', 1006, y + 71, 34, 500, '#4f6375', 153, 'right');
        });
        line('장소별 시간은 권장 체류 시간입니다.', 70, paper.height - 222, 26, 500, '#536976');
        const link = document.getElementById('card-download');
        link.download = '안산한바퀴-' + trip.label.replaceAll(' ', '-') + '.png';
        link.href = paper.toDataURL('image/png');
        const preview = document.getElementById('card-preview');
        preview.src = link.href;
        preview.alt = trip.title + ' 여행 카드';
        if (!save.closest('.case').hidden) cardDialog.showModal();
    } catch {
        statusText.textContent = '여행 카드를 만들 수 없습니다. 페이지를 새로고침하고 다시 시도해 주세요.';
    } finally {
        save.disabled = false;
    }
}
save.addEventListener('click', saveTravelCard);
