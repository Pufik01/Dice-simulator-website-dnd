import '../css/main.css';

// ─── DOM ─────────────────────────────────────────────────────────────────────
const rollBtn         = document.getElementById('roll-btn');
const arena           = document.getElementById('dice-arena');
const resultContainer = document.getElementById('result-container');
const resultValue     = document.getElementById('result-value');
const typeSelect      = document.getElementById('dice-type');
const countInput      = document.getElementById('dice-count');
const historyList     = document.getElementById('history-list');
const themeToggle     = document.getElementById('theme-toggle');
const quoteText       = document.getElementById('quote-text');
const quoteBtn        = document.getElementById('quote-btn');
const musicToggle     = document.getElementById('music-toggle');

// ─── D&D Цитатник ────────────────────────────────────────────────────────────
const DND_QUOTES = [
  '🔥 Лучше кастануть файерболл под себя, чем наступить на хвост Тараску.',
  '🎲 Натуральная 1 — это не провал. Это приключение, которое началось не так.',
  '🧙 Маг сказал «это под контролем». Деревня больше не существует.',
  '⚔️ Паладин падает в грех каждый раз, когда ДМ этого хочет.',
  '🐉 Договориться с драконом — хорошая идея. Один раз из десяти.',
  '💀 «Я обыскиваю труп». — Каждый игрок, рано или поздно.',
  '🏹 Следопыт заблудился в лесу. Это канон.',
  '🍺 Таверна — это начало каждого квеста и конец каждого бюджета.',
  '📜 ДМ сказал «это несложный поход». ДМ солгал.',
  '🧝 Эльф с интеллектом 8 — самое страшное существо за столом.',
  '💰 Если сомневаешься — обвини барда. Он всё равно что-то натворил.',
  '🗡️ Натуральная 20 на убеждение дракона? Он теперь в партии. Удачи.',
  '🎭 «У меня есть план» — последние слова перед TPK.',
  '🦴 Некромант — это просто менеджер с нестандартным подходом к HR.',
  '🌟 Критический провал: ты не замечаешь дракона. Дракон замечает тебя.',
  '🔮 Волшебник потратил все слоты. Теперь он просто дорогой NPC.',
  '🛡️ Паладин спрашивает разрешения у богов. Плут уже взломал замок.',
  '💣 «Я только посмотрю» — и ловушка сработала.',
  '🎵 Бард попытался соблазнить дракона. Бард мёртв. Песня отличная.',
  '🧪 Алхимик сказал «это стабильно». Мы больше не ходим в тот квартал.',
];
let lastQuoteIdx = -1;
function showRandomQuote() {
  let idx;
  do { idx = Math.floor(Math.random() * DND_QUOTES.length); } while (idx === lastQuoteIdx);
  lastQuoteIdx = idx;
  if (!quoteText) return;
  quoteText.style.opacity = '0';
  quoteText.style.transform = 'translateY(8px)';
  setTimeout(() => {
    quoteText.textContent = DND_QUOTES[idx];
    quoteText.style.opacity = '1';
    quoteText.style.transform = 'translateY(0)';
  }, 220);
}

// ─── Кастомный курсор ────────────────────────────────────────────────────────
function initCustomCursor() {
  const cursor = document.createElement('div');
  cursor.id = 'custom-cursor';
  cursor.innerHTML = `
    <svg width="28" height="34" viewBox="0 0 28 34" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 2 L2 26 L8 20 L14 32 L17 31 L11 19 L20 19 Z"
            fill="rgba(15,12,8,0.92)" stroke="#c9983a" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M4 5 L4 21 L9 16 L13 27 L14 26.5 L10 16 L17 16 Z"
            fill="rgba(201,152,58,0.25)"/>
      <circle cx="2.5" cy="2.5" r="1.5" fill="#c9983a" opacity="0.9"/>
    </svg>`;
  document.body.appendChild(cursor);
  let mx = -100, my = -100, cx = -100, cy = -100;
  function loop() {
    cx += (mx - cx) * 0.2;
    cy += (my - cy) * 0.2;
    cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(loop);
  }
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cursor.style.opacity = '1'; });
  document.addEventListener('mouseleave', () => cursor.style.opacity = '0');
  document.addEventListener('mouseenter', () => cursor.style.opacity = '1');
  document.addEventListener('mousedown', () => cursor.classList.add('cursor-click'));
  document.addEventListener('mouseup',   () => cursor.classList.remove('cursor-click'));
  if (rollBtn) {
    rollBtn.addEventListener('mouseenter', () => cursor.classList.add('cursor-roll'));
    rollBtn.addEventListener('mouseleave', () => cursor.classList.remove('cursor-roll'));
  }
  loop();
}

// ─── Звуки броска — ТОЛЬКО чистые тоны, без шипения ─────────────────────────
// Принцип: имитируем деревянный удар через короткие triangle-осцилляторы.
// Никакого белого шума — только percussive синусоиды.
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function resumeAudio() { if (audioCtx.state === 'suspended') audioCtx.resume(); }

function playHit(freq, delay, vol = 0.4) {
  const t = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  // Фильтр — убирает высокие частоты, делает звук тупым/деревянным
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 800;
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.35, t + 0.15);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  osc.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
  osc.start(t); osc.stop(t + 0.22);
}

// Стук кубика: серия ударов, замедляющихся к концу (как настоящий кубик)
function playRollSound(durationSec) {
  resumeAudio();
  // Генерируем удары с нарастающим интервалом
  const hits = [];
  let time = 0;
  let interval = 0.06; // начальный интервал — быстро
  while (time < durationSec - 0.1) {
    hits.push(time);
    interval *= 1.18; // каждый следующий удар медленнее
    time += interval;
  }
  hits.forEach(delay => {
    const freq = 160 + Math.random() * 80; // небольшая случайность высоты
    const vol = 0.5 * (1 - delay / durationSec) + 0.12; // тише к концу
    playHit(freq, delay, vol);
  });
}

function playTone(freq, dur, type = 'sine', vol = 0.06, delay = 0) {
  resumeAudio();
  const t = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(t); osc.stop(t + dur);
}

function playResultSound() {
  playTone(523.25, 0.5, 'sine', 0.07, 0);
  playTone(659.25, 0.5, 'sine', 0.06, 0.1);
  playTone(783.99, 0.6, 'sine', 0.05, 0.2);
}
function playMaxSound() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.6, 'sine', 0.07, i * 0.12));
}
function playFailSound() {
  [220, 196, 164.81].forEach((f, i) => playTone(f, 0.5, 'triangle', 0.04, i * 0.2));
}

// ─── Музыка — HTML <audio> элемент ───────────────────────────────────────────
// Чтобы добавить свою музыку:
// 1. Положи mp3/ogg файл в папку public/music/ambient.mp3
// 2. Раскомментируй строку ниже
// const bgMusic = new Audio('/music/ambient.mp3');
// bgMusic.loop = true; bgMusic.volume = 0.3;
let bgMusic = null;
let musicOn = false;

function initMusic() {
  // Пользователь кладёт файл в public/music/ambient.mp3
  // Проверяем есть ли файл
  bgMusic = new Audio('/music/ambient.mp3');
  bgMusic.loop = true;
  bgMusic.volume = 0.35;
  bgMusic.onerror = () => { bgMusic = null; }; // файла нет — игнорируем
}

function toggleMusic() {
  resumeAudio();
  if (!bgMusic) {
    // Файла нет — показываем подсказку
    showToast('Положи файл ambient.mp3 в папку public/music/');
    return;
  }
  musicOn = !musicOn;
  if (musicOn) {
    bgMusic.play().catch(() => {});
    if (musicToggle) { musicToggle.textContent = '🔊'; musicToggle.classList.add('active'); }
  } else {
    bgMusic.pause();
    if (musicToggle) { musicToggle.textContent = '🎵'; musicToggle.classList.remove('active'); }
  }
}

// ─── Toast уведомление ────────────────────────────────────────────────────────
function showToast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('toast-show'));
  setTimeout(() => { t.classList.remove('toast-show'); setTimeout(() => t.remove(), 400); }, 3500);
}

// ─── КУБИКИ ЧЕРЕЗ ИЗОБРАЖЕНИЯ ─────────────────────────────────────────────────
// Логика:
// - Каждый кубик = папка public/dice-img/d6/ с файлами 1.png 2.png ... 6.png
// - Во время броска показываем случайные грани (анимация)
// - В конце показываем правильный результат
// - Если папки нет — показываем красивый CSS fallback
//
// Структура файлов:
// public/
//   dice-img/
//     d4/  → 1.png 2.png 3.png 4.png
//     d6/  → 1.png 2.png 3.png 4.png 5.png 6.png
//     d8/  → 1.png ... 8.png
//     d10/ → 1.png ... 10.png
//     d12/ → 1.png ... 12.png
//     d20/ → 1.png ... 20.png

// Проверяем загружается ли изображение
function checkImageExists(url) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload  = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

// Кэш — знаем какие папки существуют
const diceImageCache = {};
async function hasDiceImages(type) {
  if (diceImageCache[type] !== undefined) return diceImageCache[type];
  const exists = await checkImageExists(`/dice-img/${type}/1.png`);
  diceImageCache[type] = exists;
  return exists;
}

// ─── CSS Fallback кубики (если нет изображений) ───────────────────────────────
// Красивые SVG кубики с правильными D&D формами
const DICE_COLORS = {
  d4:  { bg:'#3a1f7a', mid:'#6a3fbf', light:'#9d7de0', shadow:'#1a0a40' },
  d6:  { bg:'#0f3d28', mid:'#1e6b45', light:'#3daa70', shadow:'#061a10' },
  d8:  { bg:'#0d2a50', mid:'#1a4f90', light:'#3a80cc', shadow:'#050e1e' },
  d10: { bg:'#5a1010', mid:'#902020', light:'#cc4433', shadow:'#250505' },
  d12: { bg:'#4a2800', mid:'#8a4a10', light:'#c9883a', shadow:'#1a0d00' },
  d20: { bg:'#0a1a30', mid:'#143060', light:'#2a6aaa', shadow:'#030810' },
};

function buildFallbackDice(type, result) {
  const c = DICE_COLORS[type] || DICE_COLORS.d6;
  const sides = parseInt(type.replace('d', ''));
  const svgMap = {
    d4:  buildD4, d6:  buildD6,  d8:  buildD8,
    d10: buildD10, d12: buildD12, d20: buildD20,
  };
  return (svgMap[type] || buildD6)(result, c, sides);
}

function buildD4(n, c) {
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="rg4" cx="40%" cy="30%"><stop offset="0%" stop-color="${c.light}"/><stop offset="100%" stop-color="${c.bg}"/></radialGradient>
      <filter id="fs4"><feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="${c.shadow}" flood-opacity="0.8"/></filter>
    </defs>
    <ellipse cx="100" cy="174" rx="52" ry="11" fill="${c.shadow}" opacity="0.4"/>
    <polygon points="100,166 30,162 65,164" fill="${c.mid}" opacity="0.6" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="100,166 170,162 135,164" fill="${c.bg}" opacity="0.8" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="100,166 30,162 100,22" fill="${c.mid}" opacity="0.75" stroke="${c.light}" stroke-width="2"/>
    <polygon points="100,166 170,162 100,22" fill="${c.bg}" opacity="0.9" stroke="${c.light}" stroke-width="2"/>
    <polygon points="30,162 170,162 100,22" fill="url(#rg4)" stroke="${c.light}" stroke-width="2.5" filter="url(#fs4)"/>
    <polygon points="82,118 100,26 100,90" fill="white" opacity="0.1"/>
    <text x="100" y="128" text-anchor="middle" dominant-baseline="middle" font-family="Cinzel,Georgia,serif" font-size="36" font-weight="700" fill="white" opacity="0.95">${n}</text>
  </svg>`;
}

function buildD6(n, c) {
  // Точки на D6 как настоящий кубик
  const dotMap = {
    1:[[50,50]],
    2:[[25,25],[75,75]],
    3:[[25,25],[50,50],[75,75]],
    4:[[25,25],[75,25],[25,75],[75,75]],
    5:[[25,25],[75,25],[50,50],[25,75],[75,75]],
    6:[[25,22],[75,22],[25,50],[75,50],[25,78],[75,78]],
  };
  const dots = (dotMap[n]||dotMap[1]).map(([dx,dy]) => {
    // Грань занимает зону x:95..175, y:70..160 примерно
    const fx = 95 + (dx/100)*78;
    const fy = 70 + (dy/100)*85;
    return `<circle cx="${fx}" cy="${fy}" r="7" fill="white" opacity="0.9"/>`;
  }).join('');
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lg6f" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c.light}"/><stop offset="100%" stop-color="${c.mid}"/></linearGradient>
      <linearGradient id="lg6t" x1="0%" y1="100%" x2="80%" y2="0%"><stop offset="0%" stop-color="${c.mid}"/><stop offset="100%" stop-color="${c.light}" stop-opacity="0.7"/></linearGradient>
      <filter id="fs6"><feDropShadow dx="3" dy="10" stdDeviation="12" flood-color="${c.shadow}" flood-opacity="0.8"/></filter>
    </defs>
    <ellipse cx="102" cy="178" rx="55" ry="11" fill="${c.shadow}" opacity="0.4"/>
    <!-- Левая грань -->
    <polygon points="22,70 95,38 95,160 22,170" fill="${c.bg}" opacity="0.7" stroke="${c.light}" stroke-width="1.5"/>
    <!-- Верхняя грань -->
    <polygon points="22,70 95,38 175,70 102,102" fill="url(#lg6t)" stroke="${c.light}" stroke-width="1.5"/>
    <!-- Передняя правая грань (главная — здесь точки) -->
    <polygon points="95,160 175,70 175,160 95,160" fill="url(#lg6f)" stroke="${c.light}" stroke-width="2" filter="url(#fs6)"/>
    <polygon points="95,38 175,70 175,160 95,160" fill="url(#lg6f)" stroke="${c.light}" stroke-width="2"/>
    <!-- Блик верхней грани -->
    <polygon points="22,70 55,55 95,70 62,85" fill="white" opacity="0.1"/>
    <!-- Точки -->
    ${dots}
  </svg>`;
}

function buildD8(n, c) {
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="rg8" cx="35%" cy="25%"><stop offset="0%" stop-color="${c.light}"/><stop offset="100%" stop-color="${c.bg}"/></radialGradient>
      <filter id="fs8"><feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="${c.shadow}" flood-opacity="0.8"/></filter>
    </defs>
    <ellipse cx="100" cy="176" rx="50" ry="10" fill="${c.shadow}" opacity="0.4"/>
    <!-- Нижние 4 грани -->
    <polygon points="100,172 34,108 68,136" fill="${c.bg}" opacity="0.5" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="100,172 166,108 132,136" fill="${c.bg}" opacity="0.4" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="100,172 34,108 100,136" fill="${c.mid}" opacity="0.55" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="100,172 166,108 100,136" fill="${c.mid}" opacity="0.45" stroke="${c.light}" stroke-width="1.5"/>
    <!-- Верхние 4 грани -->
    <polygon points="34,108 68,136 100,72" fill="${c.mid}" opacity="0.8" stroke="${c.light}" stroke-width="2"/>
    <polygon points="166,108 132,136 100,72" fill="${c.bg}" opacity="0.9" stroke="${c.light}" stroke-width="2"/>
    <polygon points="34,108 100,136 100,72" fill="${c.light}" opacity="0.4" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="166,108 100,136 100,72" fill="${c.mid}" opacity="0.7" stroke="${c.light}" stroke-width="1.5"/>
    <!-- Верхняя яркая грань -->
    <polygon points="34,108 100,72 100,28" fill="url(#rg8)" stroke="${c.light}" stroke-width="2.5" filter="url(#fs8)"/>
    <polygon points="34,108 68,136 100,28" fill="url(#rg8)" stroke="${c.light}" stroke-width="2"/>
    <!-- Блик -->
    <polygon points="50,90 100,28 80,72" fill="white" opacity="0.15"/>
    <text x="80" y="82" text-anchor="middle" dominant-baseline="middle" font-family="Cinzel,Georgia,serif" font-size="30" font-weight="700" fill="white" opacity="0.95">${n}</text>
  </svg>`;
}

function buildD10(n, c) {
  const display = n === 10 ? '0' : String(n);
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lg10" x1="20%" y1="0%" x2="80%" y2="100%"><stop offset="0%" stop-color="${c.light}"/><stop offset="100%" stop-color="${c.bg}"/></linearGradient>
      <filter id="fs10"><feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="${c.shadow}" flood-opacity="0.8"/></filter>
    </defs>
    <ellipse cx="100" cy="176" rx="48" ry="10" fill="${c.shadow}" opacity="0.4"/>
    <!-- Нижние грани (острие вниз) -->
    <polygon points="100,172 42,106 100,130" fill="${c.mid}" opacity="0.5" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="100,172 158,106 100,130" fill="${c.bg}" opacity="0.55" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="42,106 158,106 100,130" fill="${c.mid}" opacity="0.4" stroke="${c.light}" stroke-width="1.5"/>
    <!-- Боковые диагональные грани -->
    <polygon points="42,106 68,42 100,74 100,130" fill="${c.mid}" opacity="0.7" stroke="${c.light}" stroke-width="2"/>
    <polygon points="158,106 132,42 100,74 100,130" fill="${c.bg}" opacity="0.85" stroke="${c.light}" stroke-width="2"/>
    <!-- Главная верхняя ромбовидная грань -->
    <polygon points="68,42 132,42 100,74" fill="url(#lg10)" stroke="${c.light}" stroke-width="2.5" filter="url(#fs10)"/>
    <!-- Верхушка -->
    <polygon points="68,42 132,42 100,26" fill="${c.light}" opacity="0.6" stroke="${c.light}" stroke-width="2"/>
    <!-- Блик -->
    <polygon points="74,42 100,26 100,50" fill="white" opacity="0.18"/>
    <text x="100" y="64" text-anchor="middle" dominant-baseline="middle" font-family="Cinzel,Georgia,serif" font-size="28" font-weight="700" fill="white" opacity="0.95">${display}</text>
  </svg>`;
}

function buildD12(n, c) {
  // Правильный пятиугольник спереди
  function penta(cx, cy, r, rot) {
    return Array.from({length:5}, (_,i) => {
      const a = (rot + i*72) * Math.PI/180;
      return [+(cx + r*Math.cos(a)).toFixed(1), +(cy + r*Math.sin(a)).toFixed(1)];
    });
  }
  const front = penta(100, 102, 56, -90);
  const outer = penta(100, 102, 90, -90+36);
  const fp = front.map(p=>p.join(',')).join(' ');
  const sideFaces = front.map((p,i) => {
    const p2 = front[(i+1)%5];
    const o1 = outer[i], o2 = outer[(i+1)%5];
    const opacity = (0.3 + i*0.08).toFixed(2);
    return `<polygon points="${p.join(',')},${p2.join(',')},${o2.join(',')},${o1.join(',')}" fill="${c.mid}" opacity="${opacity}" stroke="${c.light}" stroke-width="1.2"/>`;
  }).join('');
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="rg12" cx="40%" cy="35%"><stop offset="0%" stop-color="${c.light}"/><stop offset="100%" stop-color="${c.bg}"/></radialGradient>
      <filter id="fs12"><feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="${c.shadow}" flood-opacity="0.8"/></filter>
    </defs>
    <ellipse cx="100" cy="180" rx="55" ry="10" fill="${c.shadow}" opacity="0.35"/>
    ${sideFaces}
    <polygon points="${fp}" fill="url(#rg12)" stroke="${c.light}" stroke-width="2.5" filter="url(#fs12)"/>
    <polygon points="${front[4].join(',')},${front[0].join(',')},${[100,65].join(',')}" fill="white" opacity="0.12"/>
    <text x="100" y="104" text-anchor="middle" dominant-baseline="middle" font-family="Cinzel,Georgia,serif" font-size="30" font-weight="700" fill="white" opacity="0.95">${n}</text>
  </svg>`;
}

function buildD20(n, c) {
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="rg20" cx="38%" cy="28%"><stop offset="0%" stop-color="${c.light}"/><stop offset="100%" stop-color="${c.bg}"/></radialGradient>
      <filter id="fs20"><feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="${c.shadow}" flood-opacity="0.8"/></filter>
    </defs>
    <ellipse cx="100" cy="176" rx="52" ry="10" fill="${c.shadow}" opacity="0.4"/>
    <!-- Нижний пояс -->
    <polygon points="100,172 40,122 68,148" fill="${c.bg}" opacity="0.4" stroke="${c.light}" stroke-width="1.2"/>
    <polygon points="100,172 160,122 132,148" fill="${c.bg}" opacity="0.35" stroke="${c.light}" stroke-width="1.2"/>
    <polygon points="68,148 132,148 100,172" fill="${c.mid}" opacity="0.45" stroke="${c.light}" stroke-width="1.2"/>
    <!-- Средний пояс -->
    <polygon points="40,122 68,148 68,88" fill="${c.mid}" opacity="0.55" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="160,122 132,148 132,88" fill="${c.bg}" opacity="0.6" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="40,122 68,88 100,106" fill="${c.mid}" opacity="0.65" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="160,122 132,88 100,106" fill="${c.bg}" opacity="0.7" stroke="${c.light}" stroke-width="1.5"/>
    <polygon points="68,148 132,148 100,106" fill="${c.mid}" opacity="0.5" stroke="${c.light}" stroke-width="1.5"/>
    <!-- Верхний пояс — яркие грани -->
    <polygon points="40,122 68,88 100,28" fill="${c.mid}" opacity="0.8" stroke="${c.light}" stroke-width="2"/>
    <polygon points="160,122 132,88 100,28" fill="${c.bg}" opacity="0.9" stroke="${c.light}" stroke-width="2"/>
    <polygon points="68,88 132,88 100,28" fill="url(#rg20)" stroke="${c.light}" stroke-width="2.5" filter="url(#fs20)"/>
    <polygon points="40,122 100,106 100,28" fill="${c.light}" opacity="0.25" stroke="${c.light}" stroke-width="1.5"/>
    <!-- Блик -->
    <polygon points="70,50 100,28 88,66" fill="white" opacity="0.2"/>
    <!-- Число -->
    <text x="100" y="80" text-anchor="middle" dominant-baseline="middle" font-family="Cinzel,Georgia,serif" font-size="28" font-weight="700" fill="white" opacity="0.95">${n}</text>
  </svg>`;
}

// ─── Создание элемента кубика ─────────────────────────────────────────────────
function createDiceElement(type) {
  const wrapper = document.createElement('div');
  wrapper.className = 'dice-wrapper';
  const glow = document.createElement('div');
  glow.className = 'dice-glow';
  const scene = document.createElement('div');
  scene.className = 'dice-scene';
  wrapper.appendChild(glow);
  wrapper.appendChild(scene);
  return { wrapper, scene, glow };
}

// ─── Анимация броска ──────────────────────────────────────────────────────────
function animateDice(scene, durationMs, result, type) {
  return new Promise(async resolve => {
    const sides = parseInt(type.replace('d', ''));
    const c = DICE_COLORS[type] || DICE_COLORS.d6;
    const builders = { d4:buildD4, d6:buildD6, d8:buildD8, d10:buildD10, d12:buildD12, d20:buildD20 };
    const build = builders[type] || builders.d6;

    const startTime = performance.now();
    const totalSpins = (3 + Math.random() * 2) * 360;
    let lastFaceUpdate = 0;
    let lastFace = -1;

    function frame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const deg = totalSpins * eased;

      // Обновляем случайную грань каждые 120мс во время кручения
      if (progress < 0.88 && now - lastFaceUpdate > 120) {
        let r;
        do { r = Math.floor(Math.random() * sides) + 1; } while (r === lastFace);
        lastFace = r;
        scene.innerHTML = build(r, c, sides);
        lastFaceUpdate = now;
      }

      // Вращение — d6 крутится в 3D, остальные в 2D + perspective
      if (type === 'd6') {
        scene.style.transform = `perspective(700px) rotateX(${deg * 0.6}deg) rotateY(${deg}deg)`;
      } else {
        const tilt = Math.sin(progress * Math.PI * 5) * 18 * (1 - eased);
        scene.style.transform = `perspective(500px) rotateY(${deg * 0.4}deg) rotateX(${tilt}deg)`;
      }

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        // Показываем финальный результат
        scene.innerHTML = build(result, c, sides);
        scene.style.transform = type === 'd6'
          ? 'perspective(700px) rotateX(-20deg) rotateY(25deg)'
          : 'perspective(500px) rotateX(0deg) rotateY(0deg)';
        // Пульс при остановке
        scene.style.animation = 'diceSettle 0.4s ease-out';
        setTimeout(() => scene.style.animation = '', 400);
        resolve();
      }
    }
    requestAnimationFrame(frame);
  });
}

// ─── История ──────────────────────────────────────────────────────────────────
const rollHistory = [];
function addHistory(type, results, sum) {
  const sides = parseInt(type.replace('d', ''));
  rollHistory.unshift({
    type, results, sum, sides,
    time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
  });
  if (rollHistory.length > 12) rollHistory.pop();
  historyList.innerHTML = rollHistory.map(h => {
    const isMax = h.sum === h.sides * h.results.length;
    const isMin = h.sum === h.results.length;
    const badge = isMax ? '<span class="badge badge-max">MAX</span>' : isMin ? '<span class="badge badge-min">MIN</span>' : '';
    return `<div class="history-item">
      <span class="history-time">${h.time}</span>
      <span class="history-label">${h.type.toUpperCase()} ×${h.results.length}</span>
      <span class="history-val">${h.sum}${badge}</span>
    </div>`;
  }).join('');
}

// ─── Частицы ──────────────────────────────────────────────────────────────────
function spawnParticles(isMax, isMin) {
  const count = isMax ? 36 : isMin ? 10 : 20;
  const colors = isMax
    ? ['#c9983a','#e0b84e','#fff8e0','#ffcc44','#ffe88a']
    : isMin
    ? ['#e05555','#c0392b','#ff8888']
    : ['#c9983a','#8899c4','#e0b84e','#aabbff'];
  const rx = resultContainer.getBoundingClientRect();
  const ocx = rx.left + rx.width / 2, ocy = rx.top + rx.height / 2;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    const sz = 4 + Math.random() * 8;
    const angle = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * 140;
    const col = colors[Math.floor(Math.random() * colors.length)];
    p.style.cssText = `position:fixed;width:${sz}px;height:${sz}px;border-radius:${Math.random()>.4?'50%':'3px'};background:${col};left:${ocx}px;top:${ocy}px;pointer-events:none;z-index:9999;`;
    document.body.appendChild(p);
    p.animate([
      {transform:'translate(-50%,-50%) scale(1)', opacity:1},
      {transform:`translate(calc(-50% + ${Math.cos(angle)*dist}px),calc(-50% + ${Math.sin(angle)*dist-60}px)) scale(0)`, opacity:0},
    ], {duration:700+Math.random()*700, easing:'cubic-bezier(0,0.9,1,1)', fill:'forwards'})
      .onfinish = () => p.remove();
  }
}

// ─── Главный бросок ───────────────────────────────────────────────────────────
const ROLL_DURATION = 2600;

async function rollDice() {
  if (rollBtn.disabled) return;
  rollBtn.disabled = true;
  resultContainer.style.display = 'none';
  resultContainer.classList.remove('result-max', 'result-min');

  const type  = typeSelect.value;
  const count = Math.min(parseInt(countInput.value) || 1, 6);
  const sides = parseInt(type.replace('d', ''));
  const results = Array.from({length: count}, () => Math.floor(Math.random() * sides) + 1);
  const sum = results.reduce((a, b) => a + b, 0);

  arena.classList.add('arena-clearing');
  await new Promise(r => setTimeout(r, 200));
  arena.innerHTML = '';
  arena.classList.remove('arena-clearing');

  const diceItems = [];
  for (let i = 0; i < count; i++) {
    const { wrapper, scene, glow } = createDiceElement(type);
    wrapper.style.setProperty('--appear-delay', `${i * 70}ms`);
    arena.appendChild(wrapper);
    requestAnimationFrame(() => wrapper.classList.add('dice-appeared'));
    diceItems.push({ wrapper, scene, glow, result: results[i] });
  }

  await new Promise(r => setTimeout(r, 130));
  playRollSound(ROLL_DURATION / 1000);

  diceItems.forEach(({glow}, i) => setTimeout(() => glow.classList.add('glow-active'), i * 80));

  await Promise.all(diceItems.map(({scene, result}, i) =>
    new Promise(resolve => setTimeout(() =>
      animateDice(scene, ROLL_DURATION - i * 80, result, type).then(resolve), i * 80))
  ));

  diceItems.forEach(({glow}) => glow.classList.remove('glow-active'));

  const isMax = sum === sides * count;
  const isMin = sum === count;
  if (isMax)      { playMaxSound();    resultContainer.classList.add('result-max'); }
  else if (isMin) { playFailSound();   resultContainer.classList.add('result-min'); }
  else            { playResultSound(); }

  resultValue.textContent = count === 1 ? `${results[0]}` : `${results.join(' + ')} = ${sum}`;
  resultContainer.style.display = 'flex';
  resultContainer.classList.add('result-pop');
  setTimeout(() => resultContainer.classList.remove('result-pop'), 600);

  spawnParticles(isMax, isMin);
  showRandomQuote();
  addHistory(type, results, sum);
  rollBtn.disabled = false;
}

// ─── Тема ─────────────────────────────────────────────────────────────────────
function applyTheme(dark) {
  document.body.classList.toggle('dark-theme', dark);
  themeToggle.textContent = dark ? '☀️' : '🌙';
  localStorage.setItem('dice-theme', dark ? 'dark' : 'light');
}
themeToggle?.addEventListener('click', () => applyTheme(!document.body.classList.contains('dark-theme')));
musicToggle?.addEventListener('click', toggleMusic);

countInput?.addEventListener('change', () => {
  let v = parseInt(countInput.value);
  if (isNaN(v) || v < 1) countInput.value = 1;
  if (v > 6) countInput.value = 6;
});

quoteBtn?.addEventListener('click', showRandomQuote);
rollBtn?.addEventListener('click', rollDice);

document.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('dice-theme');
  applyTheme(saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches));
  showRandomQuote();
  initCustomCursor();
  initMusic();
  console.log('🎲 Dice Simulator Ready');
});
