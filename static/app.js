/* ACLC College Mandaue - Campus Room Availability and Monitoring System (front end, no build step) */
(() => {
'use strict';

/* ============================================================ helpers */
const P = {
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  chart: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  in: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.2" y1="4.2" x2="5.6" y2="5.6"/><line x1="18.4" y1="18.4" x2="19.8" y2="19.8"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.2" y1="19.8" x2="5.6" y2="18.4"/><line x1="18.4" y1="5.6" x2="19.8" y2="4.2"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  up: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  door: '<path d="M3 21h18"/><path d="M6 21V3h12v18"/><circle cx="15" cy="12" r="1"/>',
  menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
  grad: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  broom: '<path d="M19 3l-7 7"/><path d="M10 10l4 4-6 7-5-2 2-5z"/>',
};
const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const LABEL = { available: 'Available', occupied: 'Occupied', reserved: 'Reserved', maintenance: 'Maintenance' };
const COLOR = { available: '#16a34a', occupied: '#dc2626', reserved: '#f59e0b', maintenance: '#7c3aed' };
const ROLE_LABEL = { admin: 'Admin', faculty: 'Faculty', staff: 'Staff', student: 'Student' };
const ROLE_ICON = { admin: 'user', faculty: 'book', staff: 'layers', student: 'grad' };
const FLOOR_NAME = { 1: '1st Floor', 2: '2nd Floor', 3: '3rd Floor' };
const SUPPORT_EMAIL = 'it@aclcmandaue.edu.ph';
const SUPPORT_PHONE = '(032) 888-1234';

const state = {
  user: null, settings: {}, summary: null, skew: 0, offMin: -new Date().getTimezoneOffset(),
  pageTimer: null, pageRefresh: null, view: null,
};

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api' + path, {
    method, credentials: 'same-origin',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) {
    if (res.status === 401 && state.user) { state.user = null; go('login'); }
    const e = new Error(data.error || 'Something went wrong.'); e.status = res.status; throw e;
  }
  return data;
}

function toast(msg, type = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + type; el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 4200);
}
const fail = e => toast(e.message || String(e), 'err');

function openModal(html) {
  $('#modal-root').innerHTML = `<div class="overlay" data-act="overlay"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const f = $('#modal-root input, #modal-root select, #modal-root button'); if (f) f.focus();
}
const closeModal = () => { $('#modal-root').innerHTML = ''; };
let confirmResolve = null;
function confirmBox(title, msg, ok = 'Confirm', danger = false) {
  openModal(`<h3>${esc(title)}</h3><p class="muted">${esc(msg)}</p>
    <div class="acts"><button class="btn" data-act="confirm-no">Cancel</button><button class="btn ${danger ? 'red' : 'primary'}" data-act="confirm-yes">${esc(ok)}</button></div>`);
  return new Promise(r => { confirmResolve = r; });
}

/* ---- server-aligned time */
function sNow() {
  const d = new Date(Date.now() + state.skew + state.offMin * 60000);
  const p = n => String(n).padStart(2, '0');
  return { date: `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`, hm: `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`, d };
}
async function syncClock() {
  try {
    const s = await api('/system');
    state.skew = Date.parse(s.server_time) - Date.now();
    const m = /([+-])(\d\d):(\d\d)$/.exec(s.server_time);
    if (m) state.offMin = (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]);
    state.system = s;
  } catch { /* ignore */ }
}
function fmtT(hm) {
  if (!hm) return '';
  if (state.settings.time_format === '24') return hm;
  let [h, m] = hm.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
}
function fmtDate(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
function ago(iso) {
  const m = Math.max(0, Math.round((Date.now() + state.skew - Date.parse(iso)) / 60000));
  if (m < 1) return 'just now'; if (m < 60) return `${m} min${m > 1 ? 's' : ''} ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} hour${h > 1 ? 's' : ''} ago`;
  const d = Math.round(h / 24); return `${d} day${d > 1 ? 's' : ''} ago`;
}
const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const addDays = (ymd, n) => { const [y, m, d] = ymd.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); };
const can = (...roles) => state.user && roles.includes(state.user.role);

/* ============================================================ reusable pieces */
const LOGO = `<svg viewBox="0 0 96 96" aria-label="ACLC College Mandaue logo"><g fill="none" stroke="#f5b82e" stroke-width="3" stroke-linecap="round"><path d="M18 78C6 64 4 40 14 22"/><path d="M78 78c12-14 14-38 4-56"/></g><g fill="#f5b82e"><ellipse cx="12" cy="34" rx="4" ry="7" transform="rotate(-20 12 34)"/><ellipse cx="9" cy="50" rx="4" ry="7" transform="rotate(-8 9 50)"/><ellipse cx="14" cy="65" rx="4" ry="7" transform="rotate(10 14 65)"/><ellipse cx="84" cy="34" rx="4" ry="7" transform="rotate(20 84 34)"/><ellipse cx="87" cy="50" rx="4" ry="7" transform="rotate(8 87 50)"/><ellipse cx="82" cy="65" rx="4" ry="7" transform="rotate(-10 82 65)"/></g><path d="M24 30c8-4 16-4 24 2 8-6 16-6 24-2v34c-8-4-16-4-24 2-8-6-16-6-24-2z" fill="#fff"/><path d="M48 32v34" stroke="#1d4ed8" stroke-width="2.5"/></svg>`;

function donut(segs, center, sub) {
  const r = 54, C = 2 * Math.PI * r, tot = segs.reduce((a, s) => a + s.v, 0) || 1; let off = 0;
  const arcs = segs.filter(s => s.v > 0).map(s => {
    const len = C * s.v / tot;
    const el = `<circle r="${r}" cx="75" cy="75" fill="none" stroke="${s.c}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 75 75)"/>`;
    off += len; return el;
  }).join('');
  return `<svg viewBox="0 0 150 150" role="img"><circle r="${r}" cx="75" cy="75" fill="none" stroke="#dde5f7" stroke-width="22"/>${arcs}<text class="ctr" x="75" y="80">${center}</text><text class="sub" x="75" y="96">${esc(sub)}</text></svg>`;
}

function statsRow(s) {
  const t = (k, ic, n, l) => `<div class="stat t-${k}"><div class="ic">${icon(ic)}</div><div><b>${n}</b><span>${l}</span></div></div>`;
  return `<div class="stats">${t('total', 'door', s.total, 'Total Rooms')}${t('available', 'check', s.available, 'Available')}${t('occupied', 'users', s.occupied, 'Occupied')}${t('reserved', 'clock', s.reserved, 'Reserved')}${t('maintenance', 'tool', s.maintenance, 'Maintenance')}</div>`;
}

function shortName(n) { return n.replace(/^Room /, ''); }
function wrapName(n, max = 11) {
  const out = []; let cur = '';
  for (const w of n.split(' ')) { if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  if (cur) out.push(cur); return out.slice(0, 3);
}

/* Floor plans: the real floor-plan pictures (static/img) with clickable room overlays coloured by live status.
   Hotspot boxes are [left, top, right, bottom] in pixels of the ORIGINAL picture (ox/oy = crop offset). */
const PLANS = {
  1: { img: '/img/floor1.png', w: 2027, h: 776, ox: 0, oy: 0, spots: {
    'room 101': [1580, 62, 1680, 255], 'room 102': [1683, 62, 1772, 255], 'room 103': [995, 62, 1066, 255], 'room 104': [18, 178, 155, 342],
    'room 105': [1388, 602, 1553, 698], 'room 106': [1388, 402, 1550, 495], 'room 107': [1552, 402, 1714, 495], 'room 108': [1555, 602, 1718, 698] } },
  2: { img: '/img/floor2.png', w: 1774, h: 887, ox: 0, oy: 0, spots: {
    'room 213': [30, 240, 178, 352], 'room 212': [437, 195, 543, 352], 'room 210': [640, 230, 757, 352], 'room 209': [758, 195, 838, 352],
    'room 208': [839, 195, 926, 352], 'room 207': [927, 195, 1008, 352], 'room 206': [1187, 195, 1267, 352], 'room 205': [1267, 195, 1354, 352],
    'room 204': [1354, 195, 1441, 352], 'room 203': [1441, 195, 1529, 352], 'room 202': [1529, 195, 1617, 352], 'room 201': [1617, 195, 1743, 352],
    'room 215': [1147, 385, 1322, 487], 'room 214': [1142, 635, 1322, 753], 'library': [1323, 385, 1716, 753] } },
  3: { img: '/img/floor3.png', w: 630, h: 460, ox: 50, oy: 130, spots: {
    'network laboratory': [66, 202, 127, 342], 'room 301': [128, 202, 178, 275], 'software laboratory 2': [180, 202, 258, 275],
    'software laboratory 1': [259, 202, 336, 275], 'software laboratory 3': [388, 202, 478, 275], 'room 302': [480, 202, 527, 275],
    'mock hotel': [528, 202, 577, 275], 'herm laboratory': [578, 202, 660, 275], 'main auditorium': [452, 365, 663, 575] } }
};
function floorMap(rooms, o = {}) {
  const fl = o.floor || (rooms[0] && rooms[0].floor) || 1, P = PLANS[fl] || PLANS[1];
  const pct = (v, off, tot) => ((v - off) / tot * 100).toFixed(3) + '%';
  const placed = [], loose = [];
  rooms.forEach(r => (P.spots[r.name.toLowerCase()] ? placed : loose).push(r));
  const spots = placed.map(r => {
    const [x1, y1, x2, y2] = P.spots[r.name.toLowerCase()];
    return `<div class="room hs s-${r.status} ${o.selected === r.id ? 'sel' : ''}" data-room="${r.id}" title="${esc(r.name)} - ${LABEL[r.status]}" style="left:${pct(x1, P.ox, P.w)};top:${pct(y1, P.oy, P.h)};width:${((x2 - x1) / P.w * 100).toFixed(3)}%;height:${((y2 - y1) / P.h * 100).toFixed(3)}%"><i></i></div>`;
  }).join('');
  const extra = loose.length ? `<div class="plan-extra"><small>Other rooms on this floor:</small>${loose.map(r => `<button type="button" class="room chip s-${r.status} ${o.selected === r.id ? 'sel' : ''}" data-room="${r.id}" title="${LABEL[r.status]}">${esc(r.name)}</button>`).join('')}</div>` : '';
  return `<div class="plan ${o.emph ? 'emph' : ''}"><img src="${P.img}" alt="${FLOOR_NAME[fl]} floor plan" draggable="false">${spots}</div>${extra}`;
}
const floorLegend = () => `<div class="legend"><span><i class="sw" style="background:#16a34a"></i>Available</span><span><i class="sw" style="background:#dc2626"></i>Occupied</span><span><i class="sw" style="background:#f59e0b"></i>Reserved</span><span><i class="sw" style="background:#7c3aed"></i>Maintenance</span></div>`;

/* ============================================================ shell */
const NAV = [['dashboard', 'home', 'Dashboard'], ['map', 'pin', 'Campus Map'], ['reservations', 'cal', 'Reservations'], ['monitoring', 'chart', 'Monitoring'],
  ['emergency', 'shield', 'Emergency Map'], ['users', 'users', 'User Management', ['admin']], ['settings', 'gear', 'Settings']];

function applyTheme() {
  let t = localStorage.getItem('theme') || 'light';
  if (t === 'auto') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
}

function shell(active) {
  const u = state.user;
  $('#root').innerHTML = `<div class="app">
    <aside class="sidebar" id="sidebar"><div class="brand">${LOGO}ACLC COLLEGE<br>MANDAUE</div>
      <nav class="nav">${NAV.filter(n => !n[3] || n[3].includes(u.role)).map(n => `<a href="#/${n[0]}" class="${n[0] === active ? 'active' : ''}">${icon(n[1])}${n[2]}</a>`).join('')}</nav>
      <div class="userbox"><div class="userrow"><div class="avatar">${esc(initials(u.name))}</div><div><b>${esc(u.name)}</b><small>${ROLE_LABEL[u.role]}</small></div></div>
      <button class="logout" data-act="logout">${icon('out')} Logout</button></div></aside>
    <div class="main"><header class="topbar"><button class="pill" id="menu-btn" data-act="menu" aria-label="Menu">${icon('menu')}</button>
      <h1>Campus Room Availability<br>and Monitoring System</h1><span class="tag">Smart Campus. Efficient Management.</span><span class="spacer"></span>
      <button class="pill bellbtn" data-act="bell" aria-label="Alerts">${icon('bell')}<span class="badge hidden" id="bell-n">0</span></button>
      <div class="pill clock">${icon('cal')}<div id="clock"></div></div>
      <button class="pill bellbtn" data-act="theme" aria-label="Toggle dark mode">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button></header>
      <main class="page" id="page"></main></div></div>`;
  tickClock();
}
function tickClock() {
  const el = $('#clock'); if (!el) return;
  const n = sNow(); el.innerHTML = `${fmtDate(n.date)}<br>${fmtT(n.hm)}`;
}
function setBell(n) { const b = $('#bell-n'); if (b) { b.textContent = n; b.classList.toggle('hidden', !n); } }
const banner = (ic, t, sub, extra = '') => `<div class="banner">${icon(ic)}<div><h2>${t}</h2><p>${sub}</p></div>${extra}</div>`;

/* ============================================================ AUTH PAGES */
function authShell(inner, brandOnly) {
  $('#root').innerHTML = `<div class="auth"><div class="auth-wrap"><div class="auth-brand">
    <div class="logo">${LOGO}<div>ACLC COLLEGE<br>MANDAUE</div></div>
    <div class="sys">Campus Room Availability<br>and Monitoring System</div><div class="tagline">Smart Campus.<br>Efficient Management.</div>
    <svg class="bldg" viewBox="0 0 400 120" aria-hidden="true"><g fill="#1b3f9e" stroke="#4d7cff" stroke-width="1"><rect x="20" y="30" width="360" height="85"/><rect x="60" y="10" width="200" height="105"/></g><g fill="#ffd36b" opacity=".8">${Array.from({ length: 24 }, (_, i) => `<rect x="${72 + (i % 12) * 15}" y="${24 + Math.floor(i / 12) * 28}" width="9" height="14"/>`).join('')}</g><g fill="#ffd36b" opacity=".6">${Array.from({ length: 10 }, (_, i) => `<rect x="${270 + (i % 5) * 20}" y="${44 + Math.floor(i / 5) * 28}" width="12" height="16"/>`).join('')}</g></svg></div>
    ${inner}</div></div>`;
}
const feat = () => ``;
const pwField = (name, ph, ic = 'lock', ac = 'current-password') => `<div class="inwrap" style="margin:10px 0">${icon(ic)}<input class="input" type="password" name="${name}" placeholder="${ph}" autocomplete="${ac}" required><button type="button" class="eye" data-act="eye" aria-label="Show password">${icon('eye')}</button></div>`;
const textField = (name, ph, ic, type = 'text', ac = 'off') => `<div class="inwrap" style="margin:10px 0">${icon(ic)}<input class="input" type="${type}" name="${name}" placeholder="${ph}" autocomplete="${ac}" required></div>`;

function pageLogin() {
  authShell(`<div class="auth-cards">
    <form class="acard login-card" data-form="login"><div class="ico">${icon('user')}</div>
      <div class="eyebrow">ACLC COLLEGE MANDAUE</div><h2>Welcome back</h2><p class="s">Sign in to continue to your campus workspace.</p>
      ${textField('identifier', 'Email address or username', 'user', 'text', 'username')}${pwField('password', 'Password')}
      <div class="row"><label><input type="checkbox" name="remember"> Remember me</label><a href="#/forgot">Forgot password?</a></div>
      <div class="err" id="login-err" role="alert"></div>
      <button class="btn primary block" type="submit">${icon('in')} Sign in</button>
      <div class="divider">Secure campus access</div>
      <p class="auth-switch">New to ACLC Campus System? <a href="#/signup">Create an account</a></p>
      <p class="auth-note">Google and Microsoft sign-in are not configured yet.</p>
    </form></div>`);
}

function pageRegister() {
  authShell(`<div class="auth-cards"><form class="acard register-card" data-form="register">
    <div class="ico">${icon('users')}</div><div class="eyebrow">GET STARTED</div><h2>Create your account</h2>
    <p class="s">Register for access to the ACLC campus room system.</p>
    <div class="form-grid">
      ${textField('name', 'Full name', 'user', 'text', 'name')}
      ${textField('email', 'School email address', 'mail', 'email', 'email')}
    </div>
    <div class="inwrap" style="margin:10px 0">${icon('grad')}<select class="input" name="role" required><option value="">Choose your role</option><option value="faculty">Faculty</option><option value="staff">Staff</option><option value="student">Student</option></select></div>
    ${pwField('password', 'Password (8+ characters, letters & numbers)', 'lock', 'new-password')}
    ${pwField('confirm', 'Confirm password', 'lock', 'new-password')}
    <div class="err" id="reg-err" role="alert"></div>
    <button class="btn primary block" type="submit">${icon('users')} Create account</button>
    <p class="auth-switch">Already registered? <a href="#/login">Sign in instead</a></p>
    <p class="auth-note">Account registration is subject to campus access policies.</p>
  </form></div>`);
}

let forgotStep = 1, forgotLink = '';
function pageForgot() {
  const step = (n, t) => `<div class="st ${forgotStep >= n ? 'on' : ''}"><div class="n">${n}</div>${t}</div>`;
  const body = forgotStep === 1 ? `<form data-form="forgot"><label class="f">Email Address</label>${textField('email', 'Enter your email address', 'mail', 'email', 'email')}
      <div class="err" id="forgot-err" role="alert"></div><button class="btn primary block" type="submit">${icon('send')} Send Reset Link</button>
      <div class="divider">OR</div><a class="btn outline block" href="#/login">${icon('back')} Back to Login</a></form>`
    : `<div style="text-align:center;padding:10px 0"><div class="bigcheck" style="background:#1d4ed8;box-shadow:0 0 0 10px rgba(29,78,216,.2)">${icon('mail')}</div>
      <h3 style="color:#0b2a73">Check your email</h3><p>If that address is registered, a reset link is on its way. It expires in 30 minutes.</p>
      ${forgotLink ? `<p><a href="${esc(forgotLink)}">Open reset link (development mode)</a></p>` : ''}<a class="btn outline block" href="#/login">${icon('back')} Back to Login</a></div>`;
  authShell(`<div class="acard wide" style="margin-top:0"><h2 style="text-align:left">Forgot Password?</h2><p class="s" style="text-align:left">No worries! Enter your email address and we'll send you a link to reset your password.</p>
    <div class="steps">${step(1, 'Enter Email')}<span class="ln"></span>${step(2, 'Verify Account')}<span class="ln"></span>${step(3, 'Reset Password')}</div>${body}
    <p class="muted" style="font-size:12.5px">${icon('info')} If you don't receive the email, please check your spam folder or try again later.</p></div>`);
}

async function pageReset(q) {
  authShell(`<div class="acard wide" style="margin-top:0"><p>Checking link...</p></div>`);
  let valid = false;
  try { valid = (await api('/auth/reset/check?token=' + encodeURIComponent(q.token || ''))).valid; } catch { /* invalid */ }
  authShell(`<div class="acard wide" style="margin-top:0"><h2 style="text-align:left">Reset Password</h2>
    ${valid ? `<div class="steps"><div class="st on"><div class="n">1</div>Enter Email</div><span class="ln"></span><div class="st on"><div class="n">2</div>Verify Account</div><span class="ln"></span><div class="st on"><div class="n">3</div>Reset Password</div></div>
    <form data-form="reset"><input type="hidden" name="token" value="${esc(q.token)}">${pwField('password', 'New password (8+ chars, letters & numbers)', 'lock', 'new-password')}${pwField('confirm', 'Confirm new password', 'lock', 'new-password')}
    <div class="err" id="reset-err" role="alert"></div><button class="btn primary block" type="submit">${icon('lock')} Reset Password</button></form>`
    : `<p class="s" style="text-align:left">This reset link is invalid or has expired.</p><a class="btn primary block" href="#/forgot">Request a new link</a>`}</div>`);
}

let countdown = null;
function pageResetDone() {
  authShell(`<div class="acard wide" style="margin-top:0;text-align:center"><div class="bigcheck">${icon('check')}</div><h2>Password Reset Successful!</h2>
    <p>Your password has been successfully changed.<br>You can now log in with your new password.</p>
    <div class="infobox" style="margin:14px 0;text-align:left;display:flex;gap:14px;align-items:center">${icon('shield')}<div><b>Your Account is Secure</b><br>Keep your password private and avoid sharing it with others.</div></div>
    <a class="btn primary block" href="#/login">${icon('in')} Go to Login</a><p style="margin-top:12px">Redirecting to login page in <b id="cd">10</b> seconds...</p></div>`);
  let n = 10; clearInterval(countdown);
  countdown = setInterval(() => { n--; const el = $('#cd'); if (!el) return clearInterval(countdown); el.textContent = n; if (n <= 0) { clearInterval(countdown); go('login'); } }, 1000);
}

/* ============================================================ DASHBOARD */
const dash = { floor: 1, sel: null, rooms: [], summary: null };
async function pageDashboard() {
  shell('dashboard');
  const load = async () => {
    const [s, r, sch, act] = await Promise.all([api('/summary'), api('/rooms'), api('/schedule/today'), api('/activities?limit=3')]);
    dash.summary = s; dash.rooms = r.rooms; dash.schedule = sch.schedule; dash.act = act.activities; setBell(s.alerts);
    if (!dash.sel || !dash.rooms.find(x => x.id === dash.sel)) dash.sel = (dash.rooms.find(x => x.floor === dash.floor) || {}).id;
    render();
  };
  const render = () => {
    const s = dash.summary, fr = dash.rooms.filter(r => r.floor === dash.floor), sel = dash.rooms.find(r => r.id === dash.sel);
    const COLS = ['#1d4ed8', '#16a34a', '#f59e0b', '#7c3aed'];
    $('#page').innerHTML = `${statsRow(s)}
    <div class="grid g-map"><div class="card"><h3>${icon('pin')} Campus Map - ${FLOOR_NAME[dash.floor]}<select class="input" style="width:auto;margin-left:auto" data-change="dash-floor">${[1, 2, 3].map(f => `<option value="${f}" ${f === dash.floor ? 'selected' : ''}>${FLOOR_NAME[f]}</option>`).join('')}</select></h3>
      <div class="mapbox" data-map="dash">${floorMap(fr, { selected: dash.sel, floor: dash.floor })}</div>${floorLegend()}</div>
      <div class="card"><h3>${icon('info')} Room Details</h3>${roomDetails(sel)}</div></div>
    <div class="grid g-3">
      <div class="card"><h3>${icon('cal')} Today's Schedule<a class="link" href="#/monitoring">View All</a></h3><div class="rows sched">${dash.schedule.length ? dash.schedule.map((x, i) => `<div><i style="background:${COLS[i % 4]}"></i><span style="width:130px">${fmtT(x.start)} - ${fmtT(x.end)}</span><span class="grow">${esc(x.room_name)}</span><b style="font-weight:600">${esc(x.purpose)}</b></div>`).join('') : '<p class="muted">No bookings today.</p>'}</div></div>
      <div class="card"><h3>${icon('chart')} Room Usage Overview</h3><div class="donut">${donut([{ v: s.available, c: COLOR.available }, { v: s.occupied, c: COLOR.occupied }, { v: s.reserved, c: COLOR.reserved }, { v: s.maintenance, c: COLOR.maintenance }], s.occupancy + '%', 'Occupancy Rate')}
        <div class="dl">${['available', 'occupied', 'reserved', 'maintenance'].map(k => `<div><span><i class="dot ${k}"></i>${LABEL[k]}</span><b>${s[k]}</b></div>`).join('')}</div></div></div>
      <div class="card"><h3>${icon('bell')} Recent Activity<a class="link" href="#/monitoring">View All</a></h3><div class="rows">${activityRows(dash.act)}</div></div></div>`;
  };
  state.pageRefresh = () => load().catch(() => {});
  try { await load(); } catch (e) { fail(e); }
}
function activityRows(list) {
  if (!list.length) return '<p class="muted">Nothing yet.</p>';
  const ic = { available: 'check', occupied: 'users', reserved: 'cal', maintenance: 'tool', user_added: 'plus', user_updated: 'edit', user_removed: 'trash', alert: 'alert' };
  return list.map(a => `<div><span class="act-ic ${a.kind}">${icon(ic[a.kind] || 'info')}</span><div class="grow">${esc(a.message)}<small>${ago(a.created_at)}</small></div></div>`).join('');
}
function roomDetails(r) {
  if (!r) return '<p class="muted">Select a room on the map.</p>';
  return `<div class="roomphoto">${icon('door')}<span class="tag ${r.status}">${LABEL[r.status]}</span></div><h2 style="font-size:22px">${esc(r.name)}</h2><p class="muted" style="margin:2px 0 10px">${esc(r.type)}</p>
    <div class="kv">${icon('users')} Capacity: ${r.capacity}</div><div class="kv">${icon('layers')} Floor: ${r.floor}</div><div class="kv">${icon('pin')} Location: ${esc(r.location)}</div>
    ${r.current ? `<div class="kv">${icon('clock')} Now: ${esc(r.current.purpose)} (${fmtT(r.current.start)}-${fmtT(r.current.end)})</div>` : r.next ? `<div class="kv">${icon('clock')} Next: ${esc(r.next.purpose)} at ${fmtT(r.next.start)}</div>` : ''}
    <a class="btn primary block" style="margin-top:12px" href="#/reservations?room=${r.id}" ${r.status === 'maintenance' ? 'aria-disabled="true"' : ''}>${icon('cal')} Reserve This Room</a>`;
}

/* ============================================================ CAMPUS MAP */
async function pageMap() {
  shell('map');
  const s = state.settings, base = (q, sat) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=17&output=embed${sat ? '&t=k' : ''}`;
  const here = `${s.campus_lat},${s.campus_lng}`;
  $('#page').innerHTML = `${banner('pin', 'Campus Map', 'Find your way around ACLC College Mandaue')}
  <div class="grid g-map"><div class="card" style="display:flex;flex-direction:column;gap:12px"><form class="inwrap" data-form="map-search" style="display:flex;gap:8px"><div class="inwrap" style="flex:1">${icon('search')}<input class="input" name="q" placeholder="Search a room or place (e.g. Library, Laboratory, Mandaue City Hall)" aria-label="Search"></div><button class="btn primary" type="submit">${icon('search')} Search</button></form>
    <div class="seg" style="max-width:260px"><button class="on" data-act="map-kind" data-kind="m">Map</button><button data-act="map-kind" data-kind="k">Satellite</button></div>
    <div id="room-hits"></div><div style="flex:1;min-height:360px"><iframe id="gmap" class="mapframe" title="Campus map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(base(here))}"></iframe></div></div>
    <div class="stack"><div class="card"><h3>${icon('pin')} Campus Location</h3><div class="roomphoto" style="height:120px">${icon('door')}</div><b>ACLC College Mandaue</b><p class="muted" style="margin:2px 0 10px">M.C. Briones St, Mandaue, Cebu, Philippines</p>
      <a class="btn primary block" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(here)}">${icon('send')} Get Directions</a></div></div></div>
  <div class="grid g-3"><div class="card"><h3>${icon('clock')} Nearby Landmarks</h3><div class="rows"><div>${icon('pin')}<span>Mandaue City Hall</span></div><div>${icon('pin')}<span>J Centre Mall</span></div><div>${icon('pin')}<span>Gaisano Grand Mandaue</span></div></div></div>
    <div class="card"><h3>${icon('info')} Campus Information</h3><div class="rows"><div>${icon('door')}<span class="grow">College Type</span><span>Private College</span></div><div>${icon('grad')}<span class="grow">Programs</span><span>BSIT, BSBA, and more</span></div><div>${icon('clock')}<span class="grow">Operating Hours</span><span>${fmtT(s.open_time)} - ${fmtT(s.close_time)}</span></div></div></div>
    <div class="card"><h3>${icon('phone')} Contact Us</h3><p class="muted">For inquiries and assistance, feel free to reach out.</p><a class="btn block" href="mailto:${SUPPORT_EMAIL}">${icon('mail')} Contact Support</a></div></div>`;
  let kind = 'm', last = here;
  const setMap = () => { $('#gmap').src = base(last, kind === 'k'); };
  actions['map-kind'] = el => { kind = el.dataset.kind; $$('[data-act=map-kind]').forEach(b => b.classList.toggle('on', b === el)); setMap(); };
  forms['map-search'] = async f => {
    const q = new FormData(f).get('q').trim(); if (!q) return;
    try {
      const { rooms } = await api('/rooms'); const hits = rooms.filter(r => r.name.toLowerCase().includes(q.toLowerCase()));
      $('#room-hits').innerHTML = hits.length ? `<div class="rows">${hits.slice(0, 6).map(r => `<div><span class="grow"><b>${esc(r.name)}</b><small>${FLOOR_NAME[r.floor]} - ${esc(r.location)}</small></span><span class="badge-s s-${r.status}">${LABEL[r.status]}</span><a class="btn sm" href="#/monitoring?floor=${r.floor}">View on floor plan</a></div>`).join('')}</div>` : '';
      if (!hits.length) { last = q + ' Mandaue Cebu'; setMap(); }
    } catch (e) { fail(e); }
  };
}

/* ============================================================ RESERVATIONS */
const res = { floor: 1, roomId: null, date: '', start: '09:00', end: '11:00', purpose: '', month: '', monthRes: [], dayAll: [], rooms: [], filter: 'all', q: '', mine: [], pending: [] };
function timeOpts(from, to, sel, after, skipLast) {
  const out = []; const [fh, fm] = from.split(':').map(Number), [th, tm] = to.split(':').map(Number);
  for (let m = fh * 60 + fm; m <= th * 60 + tm; m += 30) {
    const v = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    if (after && v <= after) continue; if (skipLast && m === th * 60 + tm) continue; out.push(`<option value="${v}" ${v === sel ? 'selected' : ''}>${fmtT(v)}</option>`);
  } return out.join('');
}
function resStatus(room) {  // status of a room for the chosen date/window
  if (room.override === 'maintenance') return 'maintenance';
  const clash = res.dayAll.some(r => r.room_id === room.id && r.approval_status === 'approved' && r.start < res.end && r.end > res.start);
  if (clash) return 'reserved';
  if (room.override === 'occupied' && res.date === sNow().date) return 'occupied';
  return 'available';
}
async function pageReservations(q) {
  shell('reservations');
  const st = state.settings, today = sNow().date, maxDay = addDays(today, st.advance_days);
  if (!res.date || res.date < today) res.date = today;
  if (!res.month) res.month = res.date.slice(0, 7);
  if (res.start < st.open_time) res.start = st.open_time;
  const reload = async () => {
    const [r, mr, da, mine, pending] = await Promise.all([api('/rooms'), res.roomId ? api(`/reservations?room_id=${res.roomId}&month=${res.month}`) : { reservations: [] }, api('/reservations?date=' + res.date), api('/reservations?mine=1&upcoming=1'), can('admin','faculty','staff') ? api('/reservations?approval_status=pending') : { reservations: [] }]);
    res.rooms = r.rooms; res.monthRes = mr.reservations; res.dayAll = da.reservations; res.mine = mine.reservations; res.pending = pending.reservations; draw();
  };
  const draw = () => {
    const room = res.rooms.find(r => r.id === res.roomId), floorRooms = res.rooms.filter(r => r.floor === res.floor);
    const [y, m] = res.month.split('-').map(Number), first = new Date(Date.UTC(y, m - 1, 1)), dim = new Date(Date.UTC(y, m, 0)).getUTCDate(), pad = first.getUTCDay();
    const hasDay = new Set(res.monthRes.filter(x => x.approval_status === 'approved').map(x => x.date));
    let cells = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="h">${d}</div>`).join('') + '<span></span>'.repeat(pad);
    for (let d = 1; d <= dim; d++) { const ds = `${res.month}-${String(d).padStart(2, '0')}`; cells += `<button data-act="pick-day" data-date="${ds}" class="${ds === res.date ? 'sel' : ''} ${hasDay.has(ds) ? 'has' : ''}" ${ds < today || ds > maxDay ? 'disabled' : ''}>${d}</button>`; }
    const list = floorRooms.map(r => ({ ...r, s: resStatus(r) })).filter(r => (res.filter === 'all' || r.s === res.filter) && r.name.toLowerCase().includes(res.q.toLowerCase()));
    const mapRooms = floorRooms.map(r => ({ ...r, status: resStatus(r) }));
    const dayBookings = res.dayAll.filter(r => r.room_id === res.roomId && r.approval_status === 'approved');
    const canRes = can('admin', 'faculty', 'staff', 'student');
    $('#page').innerHTML = `${banner('cal', 'Room Reservations', state.user.role === 'student' ? 'Request a room for your class, event, or activity. Approval is required before it is confirmed.' : 'Reserve a room for a class, event, or campus activity.')}
    <div class="reservation-page"><div class="reservation-layout"><div class="card reservation-form"><h3>${icon('plus')} New Reservation</h3>
      ${state.user.role === 'student' ? `<div class="infobox reservation-guidance"><b>Student reservation request</b><span>Choose an available room and submit your request. It will stay pending until a faculty member or staff member approves it.</span></div>` : `<div class="infobox reservation-guidance"><b>Reservation access</b><span>Your reservation is confirmed once the room availability check succeeds.</span></div>`}
      <label class="f">Select Floor</label><div class="seg">${[1, 2, 3].map(f => `<button data-act="res-floor" data-floor="${f}" class="${f === res.floor ? 'on' : ''}">${FLOOR_NAME[f]}</button>`).join('')}</div>
      <label class="f">Select Room</label><select class="input" data-change="res-room">${floorRooms.map(r => `<option value="${r.id}" ${r.id === res.roomId ? 'selected' : ''} ${r.override === 'maintenance' ? 'disabled' : ''}>${esc(r.name)}${r.override === 'maintenance' ? ' (maintenance)' : ''}</option>`).join('')}</select>
      <label class="f">Date</label><input class="input" type="date" value="${res.date}" min="${today}" max="${maxDay}" data-change="res-date">
      <label class="f">Time</label><div style="display:flex;gap:8px"><select class="input" data-change="res-start" aria-label="Start time">${timeOpts(st.open_time, st.close_time, res.start, '', true)}</select><select class="input" data-change="res-end" aria-label="End time">${timeOpts(st.open_time, st.close_time, res.end, res.start)}</select></div>
      <label class="f">Purpose</label><input class="input" maxlength="200" placeholder="e.g. Laboratory, Meeting, Event..." value="${esc(res.purpose)}" data-input="res-purpose">
      <button class="btn primary block" style="margin-top:16px" data-act="reserve" ${canRes && room && room.override !== 'maintenance' ? '' : 'disabled'}>${icon('cal')} ${state.user.role === 'student' ? 'Submit Reservation Request' : 'Reserve Room'}</button></div>
      <div class="card reservation-map"><h3>${icon('pin')} ${FLOOR_NAME[res.floor]} Map${room ? ` (${esc(room.name)})` : ''}<a class="link" href="#/monitoring?floor=${res.floor}">View Map</a></h3><div class="mapbox" data-map="res">${floorMap(mapRooms, { selected: res.roomId, floor: res.floor })}</div></div></div>
    ${can('admin','faculty','staff') ? `<div class="card approval-panel"><h3>${icon('check')} Reservation Requests Awaiting Approval <span class="badge-s s-reserved">${res.pending.length} pending</span></h3><div class="rows">${res.pending.length ? res.pending.map(b => `<div><span class="grow"><b>${esc(b.room_name)}</b><small>${esc(b.user_name)} · ${fmtDate(b.date)} · ${fmtT(b.start)}-${fmtT(b.end)} · ${esc(b.purpose)}</small></span><button class="btn sm primary" data-act="review-res" data-id="${b.id}" data-decision="approved">Approve</button><button class="btn sm red" data-act="review-res" data-id="${b.id}" data-decision="rejected">Reject</button></div>`).join('') : '<p class="muted">No pending requests.</p>'}</div></div>` : ''}
    <div class="reservation-lower"><div class="card"><h3>${icon('cal')} Availability Calendar<span class="calhead"><button data-act="cal-prev" aria-label="Previous month">&lsaquo;</button><b>${new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</b><button data-act="cal-next" aria-label="Next month">&rsaquo;</button></span></h3><div class="cal">${cells}</div><p class="muted" style="margin:8px 0 0;font-size:12.5px"><span class="dot reserved"></span>Dot = ${room ? esc(room.name) : 'room'} already has bookings that day.</p></div>
    <div class="stack"><div class="card"><h3>${icon('layers')} Room Availability</h3><div class="inwrap">${icon('search')}<input class="input" placeholder="Search room..." value="${esc(res.q)}" data-input="res-q" aria-label="Search room"></div>
      <div class="chips">${['all', 'available', 'occupied', 'reserved'].map(f => `<button data-act="res-filter" data-f="${f}" class="${res.filter === f ? 'on' : ''}">${f[0].toUpperCase() + f.slice(1)}</button>`).join('')}</div>
      <div style="max-height:300px;overflow:auto">${list.map(r => `<div class="roomrow ${r.id === res.roomId ? 'on' : ''}" data-act="pick-room" data-id="${r.id}"><span class="n">${esc(r.name)}</span><span class="badge-s s-${r.s}">${LABEL[r.s]}</span>${icon('arrow')}</div>`).join('') || '<p class="muted">No rooms match.</p>'}</div></div>
      <div class="infobox"><h3 style="margin-bottom:6px">${icon('info')} Quick Info</h3>You can reserve a room up to ${st.advance_days} days in advance, between ${fmtT(st.open_time)} and ${fmtT(st.close_time)}.
        ${room ? `<p style="margin:10px 0 4px"><b>${esc(room.name)} on ${fmtDate(res.date)}:</b></p>${dayBookings.length ? dayBookings.map(b => `<div>${fmtT(b.start)}-${fmtT(b.end)} - ${esc(b.purpose)} <small class="muted">(${esc(b.user_name)})</small></div>`).join('') : '<div class="muted">No bookings yet.</div>'}` : ''}</div>
      <div class="card"><h3>${icon('clock')} My Upcoming Reservations</h3><div class="rows">${res.mine.length ? res.mine.map(b => `<div><span class="grow"><b>${esc(b.room_name)}</b><small>${fmtDate(b.date)} - ${fmtT(b.start)}-${fmtT(b.end)} - ${esc(b.purpose)} · <b class="reservation-status status-${esc(b.approval_status || 'approved')}">${esc((b.approval_status || 'approved').replace(/^./, c => c.toUpperCase()))}</b></small></span><button class="btn sm" data-act="cancel-res" data-id="${b.id}">Cancel</button></div>`).join('') : '<p class="empty-state">You do not have any upcoming reservations yet.</p>'}</div></div></div></div></div>`;
  };
  try {
    const r = await api('/rooms'); res.rooms = r.rooms;
    const want = Number(q.room);
    const target = res.rooms.find(x => x.id === want) || res.rooms.find(x => x.id === res.roomId);
    if (target) { res.roomId = target.id; res.floor = target.floor; }
    else { const f = res.rooms.find(x => x.floor === res.floor && x.override !== 'maintenance'); res.roomId = f ? f.id : null; }
    await reload();
  } catch (e) { fail(e); return; }
  res.reload = reload; res.draw = draw;
}

/* ============================================================ MONITORING */
const mon = { floor: 1, sel: null };
async function pageMonitoring(q) {
  shell('monitoring');
  if (q.floor) mon.floor = Number(q.floor) || 1;
  const load = async () => {
    const [s, r, sch, al] = await Promise.all([api('/summary'), api('/rooms'), api('/schedule/today'), api('/alerts')]);
    setBell(s.alerts); draw(s, r.rooms, sch.schedule, al.alerts);
  };
  const draw = (s, rooms, sched, alerts) => {
    const fr = rooms.filter(r => r.floor === mon.floor), canSet = can('admin', 'staff');
    const t = (k, ic, v, l, bar) => `<div class="stat t-${k}"><div class="ic">${icon(ic)}</div><div style="flex:1"><b>${v}</b><span>${l}</span><div class="bar" style="color:${COLOR[k] || '#1d4ed8'}"><i style="width:${bar}%"></i></div></div></div>`;
    const pct = n => s.total ? Math.round(100 * n / s.total) : 0;
    $('#page').innerHTML = `${banner('chart', 'Room Monitoring', 'Real-time room status, occupancy and usage.', `<div class="live"><span class="live-dot">&#9679; Live</span><span>${icon('refresh')} Last updated: ${fmtT(sNow().hm)}</span></div>`)}
    <div class="stats four">${t('total', 'door', s.occupancy + '%', 'Overall Occupancy', s.occupancy)}${t('available', 'check', s.available, 'Available Rooms', pct(s.available))}${t('occupied', 'users', s.occupied, 'Occupied Rooms', pct(s.occupied))}${t('maintenance', 'tool', s.maintenance, 'Under Maintenance', pct(s.maintenance))}</div>
    <div class="grid g-mon"><div class="card"><div class="tabs" style="margin-bottom:12px">${[1, 2, 3].map(f => `<button data-act="mon-floor" data-floor="${f}" class="${f === mon.floor ? 'on' : ''}">${icon('layers')} ${FLOOR_NAME[f]}</button>`).join('')}</div>
      <div class="mapbox">${floorMap(fr, { selected: mon.sel, floor: mon.floor })}</div>${floorLegend()}</div>
      <div class="card"><h3>${icon('chart')} Live Room Status</h3><div style="max-height:380px;overflow:auto" class="rows">${fr.map(r => `<div><span class="grow"><b>${esc(r.name)}</b><small>${r.current ? esc(r.current.purpose) : r.next ? 'Next: ' + esc(r.next.purpose) + ' ' + fmtT(r.next.start) : ''}</small></span><span class="badge-s s-${r.status}">${LABEL[r.status]}</span>
        ${canSet ? `<select class="input" style="width:auto;padding:5px" data-change="room-status" data-id="${r.id}" aria-label="Set status for ${esc(r.name)}"><option value="auto" ${r.override === 'auto' ? 'selected' : ''}>Auto</option><option value="available" ${r.override === 'available' ? 'selected' : ''}>Available</option><option value="occupied" ${r.override === 'occupied' ? 'selected' : ''}>Occupied</option><option value="maintenance" ${r.override === 'maintenance' ? 'selected' : ''}>Maintenance</option></select>` : ''}</div>`).join('')}</div></div></div>
    <div class="grid g-3"><div class="card"><h3>${icon('chart')} Room Usage Overview</h3><div class="donut">${donut([{ v: s.occupied, c: '#1d4ed8' }, { v: s.available, c: '#16a34a' }, { v: s.reserved, c: '#f59e0b' }, { v: s.maintenance, c: '#94a3b8' }], s.occupancy + '%', 'In use')}<div class="dl">${['occupied', 'available', 'reserved', 'maintenance'].map(k => `<div><span>${LABEL[k]}</span><b>${s[k]}</b></div>`).join('')}</div></div></div>
      <div class="card"><h3>${icon('clock')} Current Activities</h3><div class="rows">${sched.length ? sched.map(x => `<div><span class="grow"><b>${esc(x.purpose)}</b><small>${esc(x.room_name)} - ${esc(x.user_name)}</small></span><span>${fmtT(x.start)} - ${fmtT(x.end)}</span><span class="badge-s ${x.state === 'ongoing' ? 's-occupied' : x.state === 'upcoming' ? 's-reserved' : ''}">${x.state}</span></div>`).join('') : '<p class="muted">No bookings today.</p>'}</div></div>
      <div class="card"><h3>${icon('bell')} System Alerts</h3>${alerts.slice(0, 4).map(a => `<div class="alertbox ${a.active ? (a.level === 'info' ? 'info' : '') : 'resolved'}">${icon(a.level === 'emergency' ? 'alert' : 'info')}<div><b>${esc(a.title)}</b><br><small class="muted">${ago(a.created_at)}${a.active ? '' : ' - resolved'}</small></div></div>`).join('') || '<p class="muted">No alerts.</p>'}</div></div>`;
  };
  actions['mon-floor'] = el => { mon.floor = Number(el.dataset.floor); mon.sel = null; load().catch(fail); };
  changes['room-status'] = async el => { try { await api(`/rooms/${el.dataset.id}/status`, { method: 'PATCH', body: { status: el.value } }); toast('Room status updated', 'ok'); await load(); } catch (e) { fail(e); load(); } };
  state.pageRefresh = () => load().catch(() => {});
  try { await load(); } catch (e) { fail(e); }
}

/* ============================================================ EMERGENCY */
const emg = { floor: 3, routes: false };
async function pageEmergency() {
  shell('emergency');
  const load = async () => {
    const [s, r, al, ct] = await Promise.all([api('/summary'), api('/rooms'), api('/alerts'), api('/contacts')]);
    setBell(s.alerts); draw(s, r.rooms, al.alerts, ct.contacts);
  };
  const draw = (s, rooms, alerts, contacts) => {
    const fr = rooms.filter(r => r.floor === emg.floor), act = alerts.filter(a => a.active && a.level === 'emergency'), canTrig = can('admin', 'staff');
    const sec = contacts.find(c => c.kind === 'security') || contacts[0], tel = c => 'tel:' + c.phone.split('/')[0].replace(/[^\d+]/g, '');
    $('#page').innerHTML = `${statsRow(s)}
    <div class="card"><h3>${icon('shield')} Emergency Map - Campus Overview<select class="input" style="width:auto;margin-left:auto" data-change="emg-floor">${[1, 2, 3].map(f => `<option value="${f}" ${f === emg.floor ? 'selected' : ''}>${['', 'First', 'Second', 'Third'][f]} Floor</option>`).join('')}</select></h3>
      <div class="mapbox">${floorMap(fr, { floor: emg.floor, emph: emg.routes })}</div>
      <div class="legend"><span><i class="sw exit"></i>Emergency exit</span><span><i class="sw ex"></i>Fire extinguisher</span><span><i class="sw rt"></i>Evacuation route</span><span>${icon('pin')} You are here</span><span>${icon('alert')} Emergency alert</span></div></div>
    <div class="grid g-3"><div class="card"><h3 style="color:var(--red)">${icon('alert')} Emergency Alerts</h3>
        ${act.length ? act.map(a => `<div class="alertbox">${icon('alert')}<div style="flex:1"><b>${esc(a.title)}</b><br>${esc(a.message)}<br><small class="muted">${fmtDate(a.created_at.slice(0, 10))} - ${fmtT(a.created_at.slice(11, 16))}</small></div>${canTrig ? `<button class="btn sm" data-act="resolve-alert" data-id="${a.id}">Resolve</button>` : ''}</div>`).join('') : '<p class="muted">No active emergency alerts.</p>'}</div>
      <div class="card"><h3>${icon('phone')} Emergency Contacts</h3><div class="rows">${contacts.map(c => `<div>${icon(c.kind === 'medical' ? 'plus' : 'shield')}<span class="grow">${esc(c.name)}</span><a href="${esc(tel(c))}"><b>${esc(c.phone)}</b></a></div>`).join('')}</div></div>
      <div class="card"><h3>${icon('alert')} Quick Actions</h3><div class="stack" style="gap:10px"><button class="btn red block" data-act="trigger" ${canTrig ? '' : 'disabled title="Admin or staff only"'}>${icon('bell')} Trigger Alarm</button>
        <a class="btn blue block" href="${sec ? esc(tel(sec)) : '#'}">${icon('phone')} Call Security</a><button class="btn green block" data-act="routes">${icon('arrow')} ${emg.routes ? 'Hide' : 'Open'} Evacuation Routes</button></div></div></div>`;
  };
  changes['emg-floor'] = el => { emg.floor = Number(el.value); load().catch(fail); };
  state.pageRefresh = () => load().catch(() => {});
  try { await load(); } catch (e) { fail(e); }
}

/* ============================================================ USERS */
const usr = { page: 1, search: '', role: '' };
async function pageUsers() {
  shell('users');
  const load = async () => {
    const qs = new URLSearchParams({ page: usr.page, search: usr.search, role: usr.role });
    const [s, l, st, act] = await Promise.all([api('/summary'), api('/users?' + qs), api('/users/stats'), api('/activities?limit=3&kinds=user_added,user_updated,user_removed')]);
    setBell(s.alerts); usr.list = l; draw(s, l, st, act.activities);
  };
  const draw = (s, l, st, act) => {
    const pct = r => st.total ? Math.round(100 * st.roles[r] / st.total) : 0, RC = { admin: '#1d4ed8', faculty: '#38a3ff', staff: '#7c3aed', student: '#16a34a' };
    const pages = []; for (let i = 1; i <= l.pages; i++) if (i === 1 || i === l.pages || Math.abs(i - l.page) <= 2) pages.push(i);
    $('#page').innerHTML = `${statsRow(s)}<div class="grid g-users"><div class="card"><h3>${icon('users')} User Management
      <span class="inwrap" style="margin-left:auto;width:220px">${icon('search')}<input class="input" placeholder="Search users..." value="${esc(usr.search)}" data-input="user-search" aria-label="Search users"></span>
      <select class="input" style="width:auto" data-change="user-role" aria-label="Filter role"><option value="">All Roles</option>${['admin', 'faculty', 'staff', 'student'].map(r => `<option value="${r}" ${usr.role === r ? 'selected' : ''}>${ROLE_LABEL[r]}</option>`).join('')}</select></h3>
      <div style="overflow:auto"><table class="tbl"><thead><tr><th>#</th><th>Profile</th><th>Name</th><th>Role</th><th>Department</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      ${l.items.map((u, i) => `<tr><td>${(l.page - 1) * l.per_page + i + 1}</td><td><div class="avatar sm">${esc(initials(u.name))}</div></td><td>${esc(u.name)}</td><td><span class="role ${u.role}">${icon(ROLE_ICON[u.role])} ${ROLE_LABEL[u.role]}</span></td><td>${esc(u.department)}</td>
        <td><span class="badge-s ${u.status === 'active' ? 's-available' : 's-occupied'}">${u.status === 'active' ? 'Active' : 'Inactive'}</span></td>
        <td style="white-space:nowrap"><button class="iconbtn v" data-act="user-view" data-id="${u.id}" aria-label="View">${icon('eye')}</button> <button class="iconbtn e" data-act="user-edit" data-id="${u.id}" aria-label="Edit">${icon('edit')}</button> <button class="iconbtn d" data-act="user-del" data-id="${u.id}" aria-label="Delete">${icon('trash')}</button></td></tr>`).join('') || '<tr><td colspan="7" class="muted">No users found.</td></tr>'}</tbody></table></div>
      <div class="pager"><span>Showing ${l.total ? (l.page - 1) * l.per_page + 1 : 0} - ${Math.min(l.page * l.per_page, l.total)} of ${l.total} users</span><span>
        <button data-act="upage" data-p="1" ${l.page === 1 ? 'disabled' : ''}>&laquo;</button><button data-act="upage" data-p="${l.page - 1}" ${l.page === 1 ? 'disabled' : ''}>&lsaquo;</button>
        ${pages.map(p => `<button data-act="upage" data-p="${p}" class="${p === l.page ? 'on' : ''}">${p}</button>`).join('')}
        <button data-act="upage" data-p="${l.page + 1}" ${l.page === l.pages ? 'disabled' : ''}>&rsaquo;</button><button data-act="upage" data-p="${l.pages}" ${l.page === l.pages ? 'disabled' : ''}>&raquo;</button></span></div></div>
      <div class="stack"><div class="card"><h3>${icon('users')} User Roles Overview</h3><div class="donut">${donut(['admin', 'faculty', 'staff', 'student'].map(r => ({ v: st.roles[r], c: RC[r] })), st.total, 'Total Users')}<div class="dl">${['admin', 'faculty', 'staff', 'student'].map(r => `<div><span><i class="dot" style="background:${RC[r]}"></i>${ROLE_LABEL[r]}</span><b>${st.roles[r]} (${pct(r)}%)</b></div>`).join('')}</div></div></div>
        <div class="card"><h3>${icon('plus')} Add New User</h3><form data-form="add-user"><div class="inwrap" style="margin:8px 0">${icon('user')}<input class="input" name="name" placeholder="Full Name" required></div>
          <div class="inwrap" style="margin:8px 0">${icon('shield')}<select class="input" name="role" required><option value="">Select Role</option>${['admin', 'faculty', 'staff', 'student'].map(r => `<option value="${r}">${ROLE_LABEL[r]}</option>`).join('')}</select></div>
          <div class="inwrap" style="margin:8px 0">${icon('door')}<input class="input" name="department" placeholder="Department"></div><div class="inwrap" style="margin:8px 0">${icon('mail')}<input class="input" type="email" name="email" placeholder="Email Address" required></div>
          <div class="inwrap" style="margin:8px 0">${icon('lock')}<input class="input" type="password" name="password" placeholder="Password" autocomplete="new-password" required><button type="button" class="eye" data-act="eye" aria-label="Show password">${icon('eye')}</button></div>
          <div class="err" id="add-err" role="alert"></div><button class="btn primary block" type="submit">${icon('plus')} Add User</button></form></div>
        <div class="card"><h3>${icon('bell')} Recent Activities</h3><div class="rows">${activityRows(act)}</div></div></div></div>`;
  };
  actions['upage'] = el => { usr.page = Math.max(1, Number(el.dataset.p)); load().catch(fail); };
  changes['user-role'] = el => { usr.role = el.value; usr.page = 1; load().catch(fail); };
  let tm; inputs['user-search'] = el => { clearTimeout(tm); tm = setTimeout(async () => { usr.search = el.value; usr.page = 1; const pos = el.selectionStart; await load().catch(fail); const n = $('[data-input=user-search]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 300); };
  usr.reload = () => load().catch(fail);
  try { await load(); } catch (e) { fail(e); }
}
function userForm(u) {
  return `<form data-form="edit-user"><input type="hidden" name="id" value="${u.id}"><h3>Edit user</h3>
  <label class="f">Full name</label><input class="input" name="name" value="${esc(u.name)}" required><label class="f">Email</label><input class="input" type="email" name="email" value="${esc(u.email)}" required>
  <label class="f">Role</label><select class="input" name="role">${['admin', 'faculty', 'staff', 'student'].map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${ROLE_LABEL[r]}</option>`).join('')}</select>
  <label class="f">Department</label><input class="input" name="department" value="${esc(u.department)}"><label class="f">Status</label><select class="input" name="status"><option value="active" ${u.status === 'active' ? 'selected' : ''}>Active</option><option value="inactive" ${u.status === 'inactive' ? 'selected' : ''}>Inactive</option></select>
  <label class="f">New password (leave blank to keep)</label><input class="input" type="password" name="password" autocomplete="new-password"><div class="err" id="edit-err" role="alert"></div>
  <div class="acts"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn primary" type="submit">Save</button></div></form>`;
}

/* ============================================================ SETTINGS */
const set = { tab: 'general' };
async function pageSettings() {
  shell('settings');
  const admin = can('admin');
  if (!admin && !['security', 'appearance'].includes(set.tab)) set.tab = 'security';
  const load = async () => { const [s, sys] = await Promise.all([api('/summary'), api('/system')]); setBell(s.alerts); state.system = sys; draw(s, sys); };
  const sel = (name, opts, cur) => `<select class="input" name="${name}">${opts.map(([v, l]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const draw = (s, sys) => {
    const st = state.settings, tabs = [['general', 'gear', 'General Settings', 1], ['notifications', 'bell', 'Notifications', 1], ['security', 'shield', 'Security'], ['appearance', 'moon', 'Appearance'], ['backup', 'down', 'Backup & Restore', 1]].filter(t => !t[3] || admin);
    const tog = (k, ic, label) => `<div class="togrow">${icon(ic)}<span>${label}</span><label class="toggle"><input type="checkbox" data-change="toggle" data-key="${k}" ${st[k] ? 'checked' : ''} ${admin ? '' : 'disabled'} aria-label="${label}"><i></i></label></div>`;
    let body = '';
    if (set.tab === 'general') body = `<div class="grid g-2"><div class="card"><h3>${icon('gear')} General Settings</h3><p class="muted" style="margin-top:-8px">Manage system configuration and preferences.</p><form data-form="save-general">
        <div class="setrow"><label>System Name</label><input class="input" name="system_name" value="${esc(st.system_name)}" maxlength="120"></div>
        <div class="setrow"><label>Academic Year</label><input class="input" name="academic_year" value="${esc(st.academic_year)}"></div>
        <div class="setrow"><label>Default View</label>${sel('default_view', [['dashboard', 'Dashboard'], ['map', 'Campus Map'], ['reservations', 'Reservations'], ['monitoring', 'Monitoring']], st.default_view)}</div>
        <div class="setrow"><label>Time Format</label>${sel('time_format', [['12', '12-Hour (AM/PM)'], ['24', '24-Hour']], st.time_format)}</div>
        <div class="setrow"><label>Language</label>${sel('language', [['en', 'English']], st.language)}</div>
        <div class="setrow"><label>Auto Refresh</label>${sel('refresh_seconds', [[15, '15 Seconds'], [30, '30 Seconds'], [60, '1 Minute'], [300, '5 Minutes']], st.refresh_seconds)}</div>
        <div class="setrow"><label>Booking Hours</label><div style="display:flex;gap:8px"><input class="input" type="time" name="open_time" value="${st.open_time}"><input class="input" type="time" name="close_time" value="${st.close_time}"></div></div>
        <div class="setrow"><label>Advance Booking (days)</label><input class="input" type="number" min="1" max="365" name="advance_days" value="${st.advance_days}"></div>
        <div class="setrow"><label>Campus Lat / Lng</label><div style="display:flex;gap:8px"><input class="input" name="campus_lat" value="${st.campus_lat}"><input class="input" name="campus_lng" value="${st.campus_lng}"></div></div>
        <div class="err" id="set-err" role="alert"></div><button class="btn primary block" type="submit">${icon('save')} Save Changes</button></form></div>
        <div class="stack"><div class="card"><h3>${icon('bell')} Notifications Settings</h3>${tog('notify_email', 'mail', 'Email Notifications')}${tog('notify_push', 'bell', 'Push Notifications')}${tog('notify_emergency', 'alert', 'Emergency Alerts')}${tog('notify_reservation', 'cal', 'Reservation Updates')}<p class="muted" style="font-size:12.5px">Preferences are stored now; delivery requires SMTP (see README).</p></div>
        <div class="card"><h3>${icon('info')} System Information</h3><div class="rows"><div><span class="grow">Version</span>v${esc(sys.version)}</div><div><span class="grow">Started</span>${esc(sys.started_at.replace('T', ' ').slice(0, 16))}</div><div><span class="grow">Database Status</span><span class="badge-s s-available">${esc(sys.database)}</span></div><div><span class="grow">Server Status</span><span class="badge-s s-available">${esc(sys.server)}</span></div></div></div></div></div>
        <div class="grid g-2">${quickActions()}${support()}</div>`;
    else if (set.tab === 'notifications') body = `<div class="card" style="max-width:640px"><h3>${icon('bell')} Notifications Settings</h3>${tog('notify_email', 'mail', 'Email Notifications')}${tog('notify_push', 'bell', 'Push Notifications')}${tog('notify_emergency', 'alert', 'Emergency Alerts')}${tog('notify_reservation', 'cal', 'Reservation Updates')}</div>`;
    else if (set.tab === 'security') body = `<div class="card" style="max-width:520px"><h3>${icon('lock')} Change Password</h3><form data-form="change-pw"><label class="f">Current password</label><input class="input" type="password" name="current" autocomplete="current-password" required><label class="f">New password</label><input class="input" type="password" name="new" autocomplete="new-password" required><label class="f">Confirm new password</label><input class="input" type="password" name="confirm" autocomplete="new-password" required><div class="err" id="pw-err" role="alert"></div><button class="btn primary" type="submit">Update password</button></form></div>`;
    else if (set.tab === 'appearance') { const t = localStorage.getItem('theme') || 'light'; body = `<div class="card" style="max-width:520px"><h3>${icon('moon')} Appearance</h3><div class="seg">${[['light', 'Light'], ['dark', 'Dark'], ['auto', 'Match system']].map(([v, l]) => `<button data-act="theme-set" data-v="${v}" class="${t === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>`; }
    else body = `<div class="grid g-2">${quickActions()}<div class="card"><h3>${icon('info')} About backups</h3><p>A backup is a JSON file with users (including password hashes), rooms, reservations, alerts and settings. Keep it private. Restoring replaces <b>all</b> current data and signs everyone out.</p></div></div>`;
    $('#page').innerHTML = `${statsRow(s)}<div class="card" style="padding:12px"><h3 style="margin-bottom:10px">${icon('gear')} Settings</h3><div class="tabs">${tabs.map(t => `<button data-act="set-tab" data-tab="${t[0]}" class="${set.tab === t[0] ? 'on' : ''}">${icon(t[1])} ${t[2]}</button>`).join('')}</div></div>${body}`;
  };
  const quickActions = () => `<div class="card"><h3>${icon('refresh')} Quick Actions</h3><div class="qa"><button class="a" data-act="qa-refresh">${icon('refresh')}Refresh Data</button><button class="b" data-act="qa-backup" ${can('admin') ? '' : 'disabled'}>${icon('down')}Backup Database</button><button class="c" data-act="qa-restore" ${can('admin') ? '' : 'disabled'}>${icon('up')}Restore Database</button><button class="d" data-act="qa-cache">${icon('broom')}Clear Cache</button></div><input type="file" id="restore-file" accept="application/json,.json" class="hidden"></div>`;
  const support = () => `<div class="card"><h3>${icon('phone')} Support & Contact</h3><p class="muted" style="margin-top:-8px">Need help? Contact the system administrator.</p><div class="rows"><div>${icon('phone')}<span>${SUPPORT_PHONE}</span></div><div>${icon('mail')}<a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></div><div>${icon('pin')}<span>ACLC College Mandaue, Mandaue City, Cebu</span></div></div></div>`;
  set.redraw = () => load().catch(fail);
  try { await load(); } catch (e) { fail(e); }
}

/* ============================================================ event wiring */
const actions = {}, forms = {}, changes = {}, inputs = {};
const setErr = (id, msg) => { const e = $('#' + id); if (e) e.textContent = msg || ''; };
const busy = (btn, on) => { if (btn) btn.disabled = on; };

Object.assign(actions, {
  overlay: (el, e) => { if (e.target === el) closeModal(); },
  close: closeModal,
  'confirm-yes': () => { closeModal(); confirmResolve && confirmResolve(true); },
  'confirm-no': () => { closeModal(); confirmResolve && confirmResolve(false); },
  menu: () => $('#sidebar').classList.toggle('open'),
  bell: () => go('emergency'),
  theme: () => { localStorage.setItem('theme', document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); applyTheme(); route(); },
  'theme-set': el => { localStorage.setItem('theme', el.dataset.v); applyTheme(); if (set.redraw) shell('settings'), set.redraw(); },
  logout: async () => { try { await api('/auth/logout', { method: 'POST', body: {} }); } catch { /* ignore */ } state.user = null; go('login'); },
  eye: el => { const i = el.parentElement.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; },
  oauth: () => toast('Google / Microsoft sign-in needs OAuth client credentials configured by the administrator (see README).'),
  'dash-room': () => {},
  // reservations
  'res-floor': el => { res.floor = Number(el.dataset.floor); const r = res.rooms.find(x => x.floor === res.floor && x.override !== 'maintenance'); res.roomId = r ? r.id : null; res.reload().catch(fail); },
  'pick-room': el => { res.roomId = Number(el.dataset.id); res.reload().catch(fail); },
  'pick-day': async el => { res.date = el.dataset.date; res.reload().catch(fail); },
  'cal-prev': () => { const [y, m] = res.month.split('-').map(Number); res.month = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7); res.reload().catch(fail); },
  'cal-next': () => { const [y, m] = res.month.split('-').map(Number); res.month = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7); res.reload().catch(fail); },
  'res-filter': el => { res.filter = el.dataset.f; res.draw(); },
  reserve: async el => {
    if (res.purpose.trim().length < 2) return toast('Please enter a purpose for the reservation.', 'err');
    busy(el, true);
    try { await api('/reservations', { method: 'POST', body: { room_id: res.roomId, date: res.date, start: res.start, end: res.end, purpose: res.purpose.trim() } }); toast(state.user.role === 'student' ? 'Request submitted. It will be reserved after faculty/staff approval.' : 'Room reserved!', 'ok'); res.purpose = ''; await res.reload(); }
    catch (e) { fail(e); busy(el, false); }
  },
  'cancel-res': async el => { if (await confirmBox('Cancel reservation?', 'This frees the room for others.', 'Cancel reservation', true)) { try { await api('/reservations/' + el.dataset.id, { method: 'DELETE' }); toast('Reservation cancelled', 'ok'); res.reload().catch(fail); } catch (e) { fail(e); } } },
  'review-res': async el => {
    const decision = el.dataset.decision;
    if (!await confirmBox(`${decision === 'approved' ? 'Approve' : 'Reject'} request?`, 'The student will see the updated request status.', decision === 'approved' ? 'Approve' : 'Reject', decision === 'rejected')) return;
    try { await api(`/reservations/${el.dataset.id}/review`, { method: 'PATCH', body: { decision } }); toast(`Reservation request ${decision}.`, 'ok'); await res.reload(); }
    catch (e) { fail(e); }
  },
  // emergency
  routes: () => { emg.routes = !emg.routes; route(); },
  trigger: async () => { if (await confirmBox('Trigger emergency alarm?', 'This posts an active emergency alert for everyone using the system.', 'Trigger alarm', true)) { try { await api('/alerts/trigger', { method: 'POST', body: {} }); toast('Alarm triggered', 'ok'); route(); } catch (e) { fail(e); } } },
  'resolve-alert': async el => { try { await api(`/alerts/${el.dataset.id}/resolve`, { method: 'POST', body: {} }); toast('Alert resolved', 'ok'); route(); } catch (e) { fail(e); } },
  // users
  'user-view': el => { const u = usr.list.items.find(x => x.id == el.dataset.id); openModal(`<h3>${esc(u.name)}</h3><div class="rows"><div><span class="grow">Email</span>${esc(u.email)}</div><div><span class="grow">Username</span>${esc(u.username || '')}</div><div><span class="grow">Role</span><span class="role ${u.role}">${ROLE_LABEL[u.role]}</span></div><div><span class="grow">Department</span>${esc(u.department)}</div><div><span class="grow">Status</span>${u.status}</div><div><span class="grow">Created</span>${esc(u.created_at.slice(0, 10))}</div></div><div class="acts"><button class="btn primary" data-act="close">Close</button></div>`); },
  'user-edit': el => openModal(userForm(usr.list.items.find(x => x.id == el.dataset.id))),
  'user-del': async el => { const u = usr.list.items.find(x => x.id == el.dataset.id); if (await confirmBox('Delete user?', `${u.name} and their reservations will be permanently removed.`, 'Delete', true)) { try { await api('/users/' + u.id, { method: 'DELETE' }); toast('User removed', 'ok'); usr.reload(); } catch (e) { fail(e); } } },
  // settings
  'set-tab': el => { set.tab = el.dataset.tab; set.redraw(); },
  'qa-refresh': async () => { await syncClock(); route(); toast('Data refreshed', 'ok'); },
  'qa-backup': () => { location.href = '/api/admin/backup'; },
  'qa-restore': () => $('#restore-file').click(),
  'qa-cache': () => { const t = localStorage.getItem('theme'); localStorage.clear(); if (t) localStorage.setItem('theme', t); toast('Local cache cleared', 'ok'); },
});

Object.assign(changes, {
  'dash-floor': el => { dash.floor = Number(el.value); dash.sel = (dash.rooms.find(r => r.floor === dash.floor) || {}).id; state.pageRefresh(); },
  'res-room': el => { res.roomId = Number(el.value); res.reload().catch(fail); },
  'res-date': el => { if (el.value) { res.date = el.value; res.month = el.value.slice(0, 7); res.reload().catch(fail); } },
  'res-start': el => { res.start = el.value; const close = state.settings.close_time; if (res.end <= res.start) { const [h, m] = res.start.split(':').map(Number); const e = Math.min(h * 60 + m + 120, Number(close.slice(0, 2)) * 60 + Number(close.slice(3))); res.end = `${String(Math.floor(e / 60)).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}`; } res.draw(); },
  'res-end': el => { res.end = el.value; res.draw(); },
  toggle: async el => { try { const r = await api('/settings', { method: 'PUT', body: { [el.dataset.key]: el.checked } }); state.settings = r.settings; toast('Saved', 'ok'); } catch (e) { el.checked = !el.checked; fail(e); } },
});
Object.assign(inputs, {
  'res-purpose': el => { res.purpose = el.value; },
  'res-q': el => { res.q = el.value; const pos = el.selectionStart; res.draw(); const n = $('[data-input=res-q]'); n.focus(); n.setSelectionRange(pos, pos); },
});

Object.assign(forms, {
  login: async f => {
    const d = new FormData(f); setErr('login-err'); const b = $('button[type=submit]', f); busy(b, true);
    try { const r = await api('/auth/login', { method: 'POST', body: { identifier: d.get('identifier'), password: d.get('password'), remember: !!d.get('remember') } }); await afterLogin(r.user); }
    catch (e) { setErr('login-err', e.message); busy(b, false); }
  },
  register: async f => {
    const d = Object.fromEntries(new FormData(f)); setErr('reg-err'); const b = $('button[type=submit]', f); busy(b, true);
    try { const r = await api('/auth/register', { method: 'POST', body: d }); toast('Account created. Welcome!', 'ok'); await afterLogin(r.user); }
    catch (e) { setErr('reg-err', e.message); busy(b, false); }
  },
  forgot: async f => {
    setErr('forgot-err'); const b = $('button[type=submit]', f); busy(b, true);
    try { const r = await api('/auth/forgot', { method: 'POST', body: { email: new FormData(f).get('email') } }); forgotStep = 2; forgotLink = r.dev_link || ''; pageForgot(); }
    catch (e) { setErr('forgot-err', e.message); busy(b, false); }
  },
  reset: async f => {
    setErr('reset-err'); const b = $('button[type=submit]', f); busy(b, true);
    try { await api('/auth/reset', { method: 'POST', body: Object.fromEntries(new FormData(f)) }); go('reset-success'); }
    catch (e) { setErr('reset-err', e.message); busy(b, false); }
  },
  'add-user': async f => {
    setErr('add-err'); try { await api('/users', { method: 'POST', body: Object.fromEntries(new FormData(f)) }); toast('User added', 'ok'); usr.reload(); } catch (e) { setErr('add-err', e.message); }
  },
  'edit-user': async f => {
    const d = Object.fromEntries(new FormData(f)); const id = d.id; delete d.id; if (!d.password) delete d.password; setErr('edit-err');
    try { await api('/users/' + id, { method: 'PATCH', body: d }); closeModal(); toast('User updated', 'ok'); usr.reload(); } catch (e) { setErr('edit-err', e.message); }
  },
  'save-general': async f => {
    setErr('set-err'); const d = Object.fromEntries(new FormData(f));
    ['refresh_seconds', 'advance_days'].forEach(k => d[k] = Number(d[k])); ['campus_lat', 'campus_lng'].forEach(k => d[k] = parseFloat(d[k]));
    try { const r = await api('/settings', { method: 'PUT', body: d }); state.settings = r.settings; toast('Settings saved', 'ok'); set.redraw(); } catch (e) { setErr('set-err', e.message); }
  },
  'change-pw': async f => {
    setErr('pw-err'); const d = Object.fromEntries(new FormData(f));
    if (d.new !== d.confirm) return setErr('pw-err', 'New passwords do not match.');
    try { await api('/auth/change-password', { method: 'POST', body: { current: d.current, new: d.new } }); f.reset(); toast('Password updated', 'ok'); } catch (e) { setErr('pw-err', e.message); }
  },
});

document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const fn = actions[el.dataset.act]; if (fn) { if (el.tagName === 'A') e.preventDefault(); fn(el, e); } const rm = e.target.closest('[data-room]'); void rm; });
document.addEventListener('click', e => {  // floor-map room clicks
  const r = e.target.closest('[data-room]'); if (!r) return; const id = Number(r.dataset.room), host = r.closest('[data-map]');
  if (host && host.dataset.map === 'dash') { dash.sel = id; $$('.room', host).forEach(n => n.classList.toggle('sel', Number(n.dataset.room) === id)); $('.g-map .card:last-child').innerHTML = `<h3>${icon('info')} Room Details</h3>${roomDetails(dash.rooms.find(x => x.id === id))}`; }
  else if (host && host.dataset.map === 'res') { const rm = res.rooms.find(x => x.id === id); if (rm && rm.override !== 'maintenance') { res.roomId = id; res.reload().catch(fail); } }
  else { mon.sel = id; $$('.room', r.closest('.mapbox')).forEach(n => n.classList.toggle('sel', Number(n.dataset.room) === id)); }
});
document.addEventListener('change', e => { const el = e.target.closest('[data-change]'); if (el && changes[el.dataset.change]) changes[el.dataset.change](el, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-input]'); if (el && inputs[el.dataset.input]) inputs[el.dataset.input](el, e); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); const fn = forms[f.dataset.form]; if (fn) fn(f, e); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
document.addEventListener('change', async e => {
  if (e.target.id !== 'restore-file' || !e.target.files[0]) return;
  const file = e.target.files[0]; e.target.value = '';
  try {
    const data = JSON.parse(await file.text());
    if (!(await confirmBox('Restore database?', 'This replaces ALL current data with the backup and signs everyone out.', 'Restore', true))) return;
    const r = await api('/admin/restore', { method: 'POST', body: data }); toast('Database restored. Please sign in again.', 'ok'); if (r.relogin) { state.user = null; go('login'); }
  } catch (err) { fail(err); }
});

/* ============================================================ router */
const go = name => { location.hash = '#/' + name; };
const PUBLIC = new Set(['login', 'signup', 'forgot', 'reset', 'reset-success']);
const PAGES = { dashboard: pageDashboard, map: pageMap, reservations: pageReservations, monitoring: pageMonitoring, emergency: pageEmergency, users: pageUsers, settings: pageSettings };

async function afterLogin(user) {
  state.user = user;
  try { state.settings = (await api('/settings')).settings; } catch { /* keep defaults */ }
  await syncClock();
  go(state.settings.default_view || 'dashboard');
}

function route() {
  clearInterval(state.pageTimer); state.pageRefresh = null; closeModal();
  const [path, qs = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const name = path || 'login', q = Object.fromEntries(new URLSearchParams(qs));
  if (!PUBLIC.has(name) && !state.user) return go('login');
  if (PUBLIC.has(name) && state.user && name !== 'reset-success') return go(state.settings.default_view || 'dashboard');
  if (name === 'users' && !can('admin')) return go('dashboard');
  if (name !== 'forgot') { forgotStep = 1; forgotLink = ''; }
  window.scrollTo(0, 0);
  if (name === 'login') return pageLogin();
  if (name === 'signup') return pageRegister();
  if (name === 'forgot') return pageForgot();
  if (name === 'reset') return pageReset(q);
  if (name === 'reset-success') return pageResetDone();
  const page = PAGES[name]; if (!page) return go('dashboard');
  state.view = name; page(q);
  if (['dashboard', 'monitoring', 'emergency'].includes(name)) {
    const secs = Math.max(5, Number(state.settings.refresh_seconds) || 60);
    state.pageTimer = setInterval(() => { if (!$('#modal-root').firstChild && state.pageRefresh) state.pageRefresh(); }, secs * 1000);
  }
}

async function boot() {
  applyTheme();
  try { const r = await api('/auth/me'); state.user = r.user; state.settings = (await api('/settings')).settings; await syncClock(); } catch { state.user = null; }
  window.addEventListener('hashchange', route);
  setInterval(tickClock, 15000);
  route();
}
boot();
})();
