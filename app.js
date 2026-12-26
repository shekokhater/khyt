/* ============================================================
   إعدادات المتجر — كل حاجة بتتغير من هنا
   ============================================================ */
const CONFIG = {
  // رقم الواتساب اللي الطلبات بتوصل عليه: كود مصر 20 وبعدها الرقم من غير الصفر
  whatsapp: '201091830339',

  // السعر الأساسي بالجنيه (قبل أي خصم)
  price: 900,

  productName: 'تيشرت دبل سوسته ميلتون قطن',
  brand: 'KHYT'
};

/* الألوان: الاسم + كود اللون + صورة اللون */
const COLORS = [
  { id: 'maroon', name: 'نبيتي', hex: '#6b1425', image: 'maroon.jpg' },
  { id: 'black',  name: 'أسود',  hex: '#15151a', image: 'black.jpg' },
  { id: 'green',  name: 'أخضر',  hex: '#1d5c34', image: 'green.jpg' },
  { id: 'grey',   name: 'رمادي', hex: '#4a4a52', image: 'grey.jpg' },
  { id: 'white',  name: 'أبيض',  hex: '#eceff2', image: 'white.jpg' }
];

const SIZES = ['L', 'XL', 'XXL'];

/* خانات العجلة: الوزن = نسبة فرصة الظهور من 100 */
const PRIZES = [
  { id: 'p5',    wheel: 'خصم 5%', lines: ['خصم', '5%'],        title: 'خصم 5%',            short: 'خصم 5%',          type: 'percent', value: 5,   weight: 32, prefix: 'KHYT5',
    note: 'الخصم بيتحسب على سعر القطعة.' },
  { id: 'p10',   wheel: 'خصم 10%', lines: ['خصم', '10%'],       title: 'خصم 10%',           short: 'خصم 10%',         type: 'percent', value: 10,  weight: 28, prefix: 'KHYT10',
    note: 'الخصم بيتحسب على سعر القطعة.' },
  { id: 'p15',   wheel: 'خصم 15%', lines: ['خصم', '15%'],       title: 'خصم 15%',           short: 'خصم 15%',         type: 'percent', value: 15,  weight: 8,  prefix: 'KHYT15',
    note: 'أعلى خصم في العجلة، بيتحسب على سعر القطعة.' },
  { id: 'ship',  wheel: 'شحن مجاني', lines: ['شحن', 'مجاني'],     title: 'شحن مجاني',         short: 'شحن مجاني',       type: 'shipping', value: 0, weight: 12, prefix: 'KHYTFREE',
    note: 'الشحن علينا لأي محافظة، والسعر بيفضل زي ما هو.' },
  { id: 'socks', wheel: 'هدية شراب', lines: ['هدية', 'شراب'],     title: 'هدية شراب',         short: 'هدية شراب',       type: 'gift',   value: 0,   weight: 12, prefix: 'KHYTGIFT',
    note: 'شراب هدية مع الطلب، والسعر بيفضل زي ما هو.' },
  { id: 'two',   wheel: 'خصم 100', lines: ['خصم', '100 جنيه'], title: 'خصم 100 جنيه على قطعتين', short: '100 ج × قطعتين', type: 'bundle', value: 100, weight: 8, prefix: 'KHYT100',
    note: 'بتوفير 100 جنيه لما تاخد قطعتين مع بعض.' }
];

/* ترتيب الخانات على العجلة */
const WHEEL_ORDER = ['p5', 'ship', 'p10', 'socks', 'p15', 'two'];

const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'القليوبية', 'الإسكندرية', 'الدقهلية', 'الشرقية',
  'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد',
  'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'الفيوم', 'بني سويف',
  'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر',
  'الوادي الجديد', 'مطروح'
];

/* ============================================================
   الحالة
   ============================================================ */
const state = {
  color: COLORS[0],
  size: null,
  prize: null,      // الجايزة اللي كسبها
  code: null,
  spinning: false,
  rotation: 0
};

const $ = (id) => document.getElementById(id);
const ar = (n) => String(n);

/* ============================================================
   السعر
   ============================================================ */
function finalPrice() {
  if (state.prize && state.prize.type === 'percent') {
    return Math.round(CONFIG.price * (1 - state.prize.value / 100));
  }
  return CONFIG.price;
}

function applyPrice() {
  document.querySelectorAll('.js-price').forEach((el) => { el.textContent = CONFIG.price; });
  document.querySelectorAll('.js-total').forEach((el) => { el.textContent = finalPrice(); });

  const jsonld = document.querySelector('script[type="application/ld+json"]');
  if (jsonld) {
    try {
      const data = JSON.parse(jsonld.textContent);
      if (data && data.offers) data.offers.price = String(CONFIG.price);
      jsonld.textContent = JSON.stringify(data);
    } catch (e) { /* ignore */ }
  }
}

/* ============================================================
   الشماعة
   ============================================================ */
const HANG_SCALES = [1, 0.74, 0.74, 0.74, 0.74];
let lastHangerW = 0;

function layoutHangers() {
  const box = $('hangers');
  if (!box) return;

  const W = box.clientWidth || 320;
  const wide = window.matchMedia('(min-width: 960px)').matches;
  const GAP = wide ? 18 : 6;
  const OUTER = wide ? 24 : 10;
  const n0 = COLORS.length;
  let sumW = HANG_SCALES[0];
  for (let k = 1; k <= Math.floor(n0 / 2); k++) sumW += 2 * HANG_SCALES[Math.min(k, HANG_SCALES.length - 1)];
  const maxBase = wide ? 300 : 170;
  const base = Math.round(Math.max(58, Math.min((W - 2 * OUTER - GAP * (n0 - 1)) / sumW, maxBase)));

  const imgH = (base * 4) / 3;
  const wireW = base * 0.32;
  const wireH = (wireW * 40) / 64;
  const wireGap = wireH * 0.6;
  const overlap = wireH * 0.4;

  box.style.setProperty('--hang-w', base + 'px');
  box.style.setProperty('--wire-w', wireW.toFixed(1) + 'px');
  box.style.setProperty('--wire-gap', wireGap.toFixed(1) + 'px');
  box.style.setProperty('--wire-ov', ((overlap / imgH) * 100).toFixed(2) + '%');
  box.style.height = Math.round(wireGap + imgH) + 'px';
  lastHangerW = W;

  const offs = [0];
  let acc = 0;
  for (let k = 1; k < n0; k++) {
    const halfPrev = (base * HANG_SCALES[Math.min(k - 1, HANG_SCALES.length - 1)]) / 2;
    const halfCur = (base * HANG_SCALES[Math.min(k, HANG_SCALES.length - 1)]) / 2;
    acc += halfPrev + GAP + halfCur;
    offs.push(acc);
  }

  const selected = COLORS.findIndex((c) => c.id === state.color.id);
  [...box.children].forEach((el, i) => {
    let d = (i - selected + n0) % n0;
    if (d > Math.floor(n0 / 2)) d -= n0;
    const pos = Math.min(Math.abs(d), n0 - 1);
    const sc = HANG_SCALES[Math.min(pos, HANG_SCALES.length - 1)];
    const x = Math.sign(d) * offs[pos];
    el.style.setProperty('--ws', (1 / sc).toFixed(3));
    el.style.transform = `translateX(calc(-50% + ${Math.round(x)}px)) scale(${sc})`;
    el.style.zIndex = String(10 - pos);
    el.style.opacity = pos === 0 ? '1' : '0.95';
    el.setAttribute('aria-pressed', i === selected ? 'true' : 'false');
  });
}



function buildHangers() {
  const box = $('hangers');
  if (!box) return;

  COLORS.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hang';
    btn.dataset.id = c.id;
    btn.setAttribute('aria-label', `اللون ${c.name}`);
    btn.innerHTML = `
      <svg class="hang__wire" viewBox="0 0 64 40" aria-hidden="true">
        <path d="M32 15 V11 a6 6 0 1 1 6 -6"/>
        <path d="M32 15 L4 38 H60 Z"/>
      </svg>
      <img src="${c.image}" alt="تيشرت دبل سوسته ${c.name}" width="720" height="960" loading="eager">`;
    btn.addEventListener('click', () => selectColor(c));
    box.appendChild(btn);
  });

  layoutHangers();
  requestAnimationFrame(() => box.classList.add('ready'));
  window.addEventListener('resize', layoutHangers);
  window.addEventListener('load', layoutHangers);
  box.querySelectorAll('img').forEach((im) => im.addEventListener('load', layoutHangers, { once: true }));
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => {
      const b2 = $('hangers');
      if (b2 && b2.clientWidth && Math.abs(b2.clientWidth - lastHangerW) > 1) layoutHangers();
    });
    ro.observe(box);
    ro.observe(document.body);
  }
}

/* ============================================================
   الألوان والمقاسات
   ============================================================ */
function buildColors() {
  const box = $('colors');
  COLORS.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.style.background = c.hex;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', c.id === state.color.id ? 'true' : 'false');
    btn.setAttribute('aria-label', c.name);
    btn.title = c.name;
    btn.addEventListener('click', () => selectColor(c));
    box.appendChild(btn);
  });
}

function selectColor(c) {
  state.color = c;
  [...$('colors').children].forEach((el) =>
    el.setAttribute('aria-checked', el.getAttribute('aria-label') === c.name ? 'true' : 'false')
  );
  $('colorLabel').textContent = c.name;
  $('sumColor').textContent = c.name;
  const nameEl = $('hangerName');
  if (nameEl) nameEl.textContent = c.name;
  layoutHangers();
}

function buildSizes() {
  const box = $('sizes');
  SIZES.forEach((s) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'size';
    btn.textContent = s;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.setAttribute('aria-label', `مقاس ${s}`);
    btn.addEventListener('click', () => selectSize(s));
    box.appendChild(btn);
  });
}

function selectSize(s) {
  state.size = s;
  [...$('sizes').children].forEach((el) =>
    el.setAttribute('aria-checked', el.textContent === s ? 'true' : 'false')
  );
  $('sizeLabel').textContent = s;
  $('sizeLabel').style.color = '';
  $('sumSize').textContent = s;
}

/* ============================================================
   المحافظات
   ============================================================ */
function buildCities() {
  const sel = $('city');
  GOVERNORATES.forEach((g) => {
    const o = document.createElement('option');
    o.value = g;
    o.textContent = g;
    sel.appendChild(o);
  });
}

/* ============================================================
   العجلة
   ============================================================ */
const CX = 200, CY = 200, R = 190;

function polar(angleDeg, radius) {
  const a = (angleDeg - 90) * Math.PI / 180;
  return [CX + radius * Math.cos(a), CY + radius * Math.sin(a)];
}

function buildWheel() {
  const svg = $('wheelSvg');
  const seg = 360 / WHEEL_ORDER.length;
  let html = '';

  // حلقات الخلفية
  html += `<circle cx="${CX}" cy="${CY}" r="${R + 4}" fill="#0b0b0d"/>`;

  WHEEL_ORDER.forEach((id, i) => {
    const prize = PRIZES.find((p) => p.id === id);
    const a0 = i * seg;
    const a1 = (i + 1) * seg;
    const [x0, y0] = polar(a0, R);
    const [x1, y1] = polar(a1, R);
    const fill = i % 2 === 0 ? '#151517' : '#221b10';
    html += `<path d="M ${CX} ${CY} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z"
      fill="${fill}" stroke="#3d2f16" stroke-width="1.5"/>`;

    const mid = a0 + seg / 2;
    const [tx, ty] = polar(mid, R * 0.60);
    const lines = prize.lines || [prize.wheel];
    const size = lines.length > 1 ? 19 : 21;
    const lh = size * 1.15;
    const startY = ty - ((lines.length - 1) * lh) / 2;
    const tspans = lines.map((ln, k) =>
      `<tspan x="${tx.toFixed(1)}" y="${(startY + k * lh).toFixed(1)}">${ln}</tspan>`
    ).join('');
    html += `<text text-anchor="middle" dominant-baseline="middle"
      font-size="${size}" font-weight="800" fill="#e8c877"
      font-family="system-ui,Tahoma,Arial">${tspans}</text>`;
  });

  // نقط ذهبية على الحلقة
  for (let i = 0; i < 24; i++) {
    const [dx, dy] = polar(i * 15, R - 8);
    html += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="2.4" fill="#d8b25a" opacity="0.55"/>`;
  }

  // حلقة ذهبية خارجية
  html += `<circle cx="${CX}" cy="${CY}" r="${R + 2}" fill="none" stroke="#d8b25a" stroke-width="4"/>`;
  html += `<circle cx="${CX}" cy="${CY}" r="${R - 14}" fill="none" stroke="#d8b25a" stroke-width="1" opacity="0.35"/>`;

  svg.innerHTML = html;
}

function pickPrize() {
  const total = PRIZES.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  for (const p of PRIZES) {
    r -= p.weight;
    if (r <= 0) return p;
  }
  return PRIZES[0];
}

function spin() {
  if (state.spinning) return;

  const phone = $('wheelPhone').value.replace(/[\s-]/g, '');
  if (!/^01[0125][0-9]{8}$/.test(phone)) {
    setError('wheelPhone', 'اكتب رقم موبايل صحيح (11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015)');
    $('wheelPhone').focus();
    return;
  }
  clearError('wheelPhone');

  // رقم واحد = لفّة واحدة
  const saved = readSaved(phone);
  if (saved) {
    state.prize = PRIZES.find((p) => p.id === saved.prizeId) || PRIZES[0];
    state.code = saved.code;
    showDone();
    openModal();
    return;
  }

  state.spinning = true;
  $('spinBtn').disabled = true;
  $('spinBtn').textContent = 'بتلف...';

  const prize = pickPrize();
  const idx = WHEEL_ORDER.indexOf(prize.id);
  const seg = 360 / WHEEL_ORDER.length;
  const target = idx * seg + seg / 2;           // مركز الخانة من أعلى
  const jitter = (Math.random() - 0.5) * (seg * 0.5);

  const current = state.rotation % 360;
  const want = (360 - target - jitter) % 360;
  let delta = (want - current + 360) % 360;
  const turns = 5 + Math.floor(Math.random() * 2);
  state.rotation += turns * 360 + delta;

  const wheel = $('wheel');
  wheel.style.transition = 'transform 4.6s cubic-bezier(.12,.72,.16,1)';
  wheel.style.transform = `rotate(${state.rotation}deg)`;

  setTimeout(() => {
    state.prize = prize;
    state.code = makeCode(prize, phone);
    savePrize(phone, prize.id, state.code);
    state.spinning = false;
    $('spinBtn').disabled = false;
    $('spinBtn').textContent = 'لف العجلة';
    showDone();
    openModal();
  }, 4800);
}

function makeCode(prize, phone) {
  const tail = phone.slice(-4);
  return `${prize.prefix}-${tail}`;
}

/* حفظ النتيجة على الجهاز */
function savePrize(phone, prizeId, code) {
  try {
    localStorage.setItem('khyt_prize_' + phone, JSON.stringify({ prizeId, code }));
  } catch (e) { /* التخزين مش متاح */ }
}

function readSaved(phone) {
  try {
    const raw = localStorage.getItem('khyt_prize_' + phone);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function showDone() {
  $('wheelForm').hidden = true;
  $('wheelDone').hidden = false;
  $('wheelCode').textContent = state.code;
}

function openModal() {
  const p = state.prize;
  $('modalTitle').textContent = p.title;
  $('modalNote').textContent = p.note;
  $('modalCode').textContent = state.code;
  const priceEl = $('modalPrice');
  if (p.type === 'percent') {
    priceEl.textContent = `السعر بعد الخصم: ${finalPrice()} جنيه بدل ${CONFIG.price}`;
  } else if (p.type === 'bundle') {
    priceEl.textContent = `قطعتين بـ ${CONFIG.price * 2 - p.value} جنيه بدل ${CONFIG.price * 2}`;
  } else {
    priceEl.textContent = `السعر زي ما هو: ${CONFIG.price} جنيه`;
  }
  $('modal').hidden = false;
  document.body.style.overflow = 'hidden';
  $('modalOrder').focus();
}

function closeModal() {
  $('modal').hidden = true;
  document.body.style.overflow = '';
}

/* تطبيق الخصم على الطلب */
function applyPrize() {
  $('prizeLine').hidden = false;
  $('prizeLineCode').textContent = state.code;
  applyPrice();
  $('submitBtn').innerHTML = `<span class="btn__icon" aria-hidden="true"></span> اطلب على واتساب · ${finalPrice()} جنيه`;
  closeModal();
  $('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const card = document.querySelector('#order .card');
  if (card) {
    card.classList.add('card--flash');
    setTimeout(() => card.classList.remove('card--flash'), 1400);
  }
}

/* ============================================================
   التحقق
   ============================================================ */
function setError(key, message) {
  const el = $(key);
  const field = el.closest('.field');
  if (field) field.classList.add('has-error');
  const err = $('err-' + key);
  if (err) err.textContent = message;
}

function clearError(key) {
  const el = $(key);
  if (!el) return;
  const field = el.closest('.field');
  if (field) field.classList.remove('has-error');
  const err = $('err-' + key);
  if (err) err.textContent = '';
}

function validate() {
  let ok = true;
  const name = $('name').value.trim();
  const phone = $('phone').value.replace(/[\s-]/g, '');
  const city = $('city').value;
  const address = $('address').value.trim();

  ['name', 'phone', 'city', 'address'].forEach(clearError);

  if (name.length < 3) { setError('name', 'اكتب اسمك بالكامل'); ok = false; }

  if (!/^01[0125][0-9]{8}$/.test(phone)) {
    setError('phone', 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015');
    ok = false;
  }

  if (!city) { setError('city', 'اختار المحافظة'); ok = false; }

  if (address.length < 10) {
    setError('address', 'اكتب العنوان بالتفصيل (الشارع ورقم العمارة)');
    ok = false;
  }

  if (!state.size) {
    $('sizeLabel').textContent = 'اختار المقاس الأول';
    $('sizeLabel').style.color = '#ff8b82';
    ok = false;
  }

  if (!ok) {
    const firstError = document.querySelector('.field.has-error input, .field.has-error select, .field.has-error textarea');
    if (firstError) {
      firstError.focus({ preventScroll: true });
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      $('sizes').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  return ok;
}

/* ============================================================
   رسالة الواتساب
   ============================================================ */
function buildMessage() {
  const lines = [
    `السلام عليكم، عايز أطلب ${CONFIG.productName}`,
    '',
    `اللون: ${state.color.name}`,
    `المقاس: ${state.size}`,
    `الكمية: 1`
  ];

  if (state.prize) {
    lines.push(`العرض من العجلة: ${state.prize.title}`);
    lines.push(`كود الخصم: ${state.code}`);
    if (state.prize.type === 'percent') {
      lines.push(`السعر بعد الخصم: ${finalPrice()} جنيه (الأساسي ${CONFIG.price})`);
    } else {
      lines.push(`السعر: ${CONFIG.price} جنيه`);
    }
  } else {
    lines.push(`السعر: ${CONFIG.price} جنيه`);
  }

  lines.push('الدفع: عند الاستلام', '');
  lines.push(`الاسم: ${$('name').value.trim()}`);
  lines.push(`الموبايل: ${$('phone').value.replace(/[\s-]/g, '')}`);
  lines.push(`المحافظة: ${$('city').value}`);
  lines.push(`العنوان: ${$('address').value.trim()}`);

  const note = $('note').value.trim();
  if (note) lines.push(`ملاحظات: ${note}`);

  return lines.join('\n');
}

function sendOrder() {
  if (!validate()) return;
  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(buildMessage())}`;
  window.open(url, '_blank', 'noopener');
}


/* ============================================================
   دخلة الموقع — مرة واحدة في الزيارة
   ============================================================ */
const introTimers = [];

function initIntro() {
  const intro = $('intro');
  if (!intro) return;

  let seen = false;
  try { seen = localStorage.getItem('khyt_intro_seen') === '1'; } catch (e) { /* ignore */ }
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (seen || reduce) { intro.classList.add('is-off'); return; }

  document.body.classList.add('intro-lock');

  const finish = () => {
    intro.classList.add('is-off');
    document.body.classList.remove('intro-lock');
  };

  introTimers.push(setTimeout(() => {
    try { localStorage.setItem('khyt_intro_seen', '1'); } catch (e) { /* ignore */ }
  }, 900));
  introTimers.push(setTimeout(finish, 2520));

  // أداة للاختبار: توقف الحركة عند لحظة معينة
  window.__khytIntro = {
    freeze(t) {
      introTimers.forEach(clearTimeout);
      document.body.classList.remove('intro-lock');
      document.querySelectorAll('#intro, #intro *').forEach((el) => {
        if (!el.getAnimations) return;
        el.getAnimations().forEach((a) => {
          a.pause();
          a.currentTime = t * 1000;
        });
      });
    },
    finish
  };
}

/* ============================================================
   التركيب
   ============================================================ */
function init() {
  initIntro();
  applyPrice();
  buildHangers();
  buildColors();
  buildSizes();
  buildCities();
  buildWheel();

  // اللون الافتراضي
  selectColor(state.color);

  $('orderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    sendOrder();
  });

  ['name', 'phone', 'address'].forEach((k) => {
    $(k).addEventListener('input', () => clearError(k));
  });
  $('city').addEventListener('change', () => clearError('city'));

  $('spinBtn').addEventListener('click', spin);
  $('wheelPhone').addEventListener('input', () => clearError('wheelPhone'));
  $('applyPrize').addEventListener('click', applyPrize);
  $('modalOrder').addEventListener('click', () => { closeModal(); });

  document.querySelectorAll('[data-close]').forEach((el) =>
    el.addEventListener('click', closeModal)
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('modal').hidden) closeModal();
  });

  $('copyCode').addEventListener('click', async () => {
    const text = state.code || '';
    try {
      await navigator.clipboard.writeText(text);
      $('copyCode').textContent = 'اتنسخ';
      setTimeout(() => { $('copyCode').textContent = 'انسخ'; }, 1600);
    } catch (e) {
      $('copyCode').textContent = text;
    }
  });

  // أدوات للاختبار (مش بتظهر للمستخدم)
  window.__khyt = {
    showResult(id) {
      state.prize = PRIZES.find((p) => p.id === id) || PRIZES[0];
      state.code = makeCode(state.prize, '01091830339');
      showDone();
      openModal();
    },
    applyPrize,
    selectColor,
    state
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
