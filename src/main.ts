import './style.css';
import { Soundtrack } from './soundtrack.ts';
import { createTouchControls } from './touch.ts';
import { createScene, type CameraMode, type SceneView } from './scene.ts';
import { accessVlan, assess, broadcast, cli, configure, connect, createLab, inventory, link, nextHint, normalizeAddress, normalizePrefix, ping, place, portIds, prompt, removeItem, rooms, slotsFor, unplug, type Check, type Lab, type Level, type Trace } from './lab.ts';
import { load, save, type Save } from './storage.ts';

const app = document.querySelector<HTMLDivElement>('#app')!;
const empty: Save = { version: 1, level: 1, unlocked: false, completed: [], labs: {} };
const progress = await load() ?? empty;
let lab = progress.labs[progress.level] ?? createLab(progress.level);
const histories: Record<Level, Lab[]> = { 1: [], 2: [] };
const logs: Record<Level, string[]> = { 1: [], 2: [] };
let view: SceneView | undefined;
let selected = '';
let pending = '';
let rotation = 0;
let camera: CameraMode = 1;
let device = '';
let deviceTab = '';
let devicePort = 'p1';
let restoreCamera: (() => void) | undefined;
let deviceError = '';
let deviceSuccess = '';
let autoClose: number | undefined;
let invalidField = '';
let addressDraft: { ip: string; prefix: string; gateway: string } | undefined;
const sessions = new Map<string, { lines: string[]; trace: Trace[]; index: number }>();
let screen = 'start';
let returnScreen = 'menu';
let briefing: Level = 1;
let drawer = '';
let hasSave = Boolean(progress.labs[progress.level]);
let preferences = {
  volume: 0.7, effects: 0.8, music: 0.55, shuffle: true, mute: false, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  touchMode: 'auto' as 'auto' | 'on' | 'off', sensitivity: 1, invertY: false, stickSize: 128, stickMode: 'float' as 'float' | 'fixed', haptics: true,
};
try { preferences = { ...preferences, ...JSON.parse(localStorage.getItem('netlab-preferences') ?? '{}') }; } catch {}
const coarsePointer = matchMedia('(pointer: coarse)');
let touchActive = false;
let audio: AudioContext | undefined;
let effectsBus: GainNode | undefined;
const soundtrack = new Soundtrack();
let cutsceneTimer: number | undefined;
let cutsceneLevel: Level | undefined;
let submittingPassed = false;
let tool = '';
let cableEnd: { item: string; port: string } | undefined;
let sideTab = 'inventory';
let outputTab = 'trace';
let checks: Check[] = [];
let trace: Trace[] = [];
let traceIndex = 0;
let traceStatus = '';
let collapsed = false;
let hintOpen = false;

const paths = {
  lab: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8m-4-4v4M7 10h3l2-3 2 6 2-3h1"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
  undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
  target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  box: '<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10"/>',
  cable: '<path d="M7 3v5m-3-5v5m-1 0h5v2a2.5 2.5 0 0 1-5 0V8Zm3 5v3a4 4 0 0 0 8 0v-5a4 4 0 0 1 8 0"/>',
  ping: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  terminal: '<path d="m4 6 6 6-6 6m9 0h7"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  rack: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 9h14M5 15h14M8 6h1m-1 6h1m-1 6h1"/>',
};
function icon(name: keyof typeof paths) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

function html(value: unknown) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
}

function button(action: string, label: string, value = '', options = '') {
  return `<button type="button" data-action="${action}" data-value="${html(value)}" ${options}>${label}</button>`;
}

app.innerHTML = `
  <header class="top">
    <button class="brand" data-action="map">${icon('lab')}<span>SIJA <strong>NetLab</strong><small>3D</small></span></button>
    <div class="top-right"><span id="autosave" role="status"><i></i> Penyimpanan lokal</span>${button('map', icon('map') + ' Peta kampus', '', 'class="outline"')}</div>
  </header>
  <main>
    <section class="heading" id="heading"></section>
    <section class="workspace" aria-label="Meja kerja">
      <aside class="panel inventory" id="inventory"></aside>
      <section class="stage panel" aria-label="Viewport 3D">
        <div class="stage-head"><span>${icon('layers')} Ruang praktik 3D</span><div id="cameras" class="camera-controls" aria-label="Sudut pandang"></div></div>
        <div id="viewport"><p id="scene-status" role="status">Memuat model laboratorium…</p></div>
        <div id="hotbar" class="hotbar" aria-label="Inventaris cepat"></div>
        <div class="stage-foot" id="controls-help"></div>
      </section>
      <aside class="panel inspector" id="inspector"></aside>
    </section>
    <div class="notice" id="notice" role="status" aria-live="polite"></div>
    <section class="panel output" aria-label="Pengujian jaringan" id="output"></section>
  </main>
  <dialog id="campus" aria-labelledby="campus-title"></dialog>
`;

const heading = document.querySelector<HTMLElement>('#heading')!;
const inventoryPanel = document.querySelector<HTMLElement>('#inventory')!;
const inspector = document.querySelector<HTMLElement>('#inspector')!;
const output = document.querySelector<HTMLElement>('#output')!;
const notice = document.querySelector<HTMLElement>('#notice')!;
const campus = document.querySelector<HTMLDialogElement>('#campus')!;
const saveStatus = document.querySelector<HTMLElement>('#autosave')!;
const cameras = document.querySelector<HTMLElement>('#cameras')!;
const hotbar = document.querySelector<HTMLElement>('#hotbar')!;
const controlsHelp = document.querySelector<HTMLElement>('#controls-help')!;
const menu = document.createElement('section');
menu.className = 'game-menu';
app.append(menu);
const deviceScreen = document.createElement('dialog');
deviceScreen.className = 'device-screen';
deviceScreen.setAttribute('aria-label', 'Layar perangkat');
app.append(deviceScreen);
deviceScreen.addEventListener('cancel', event => { event.preventDefault(); closeInspection(); });
const completeModal = document.createElement('dialog');
completeModal.className = 'complete-modal';
completeModal.setAttribute('aria-labelledby', 'complete-title');
app.append(completeModal);
const quick = document.createElement('nav');
quick.className = 'quick-actions';
quick.innerHTML = button('drawer', 'Inventaris', 'inventory') + button('drawer', 'Modul', 'module')
  + button('output', 'Uji jaringan', 'trace') + button('pause-menu', 'Jeda');
app.append(quick);
const touch = createTouchControls(document.querySelector<HTMLElement>('.stage')!, {
  move: (x, y) => view?.move(x, y),
  look: (dx, dy) => view?.look(dx * preferences.sensitivity, dy * preferences.sensitivity * (preferences.invertY ? -1 : 1)),
  primary: () => view?.primary(),
  cable: () => view?.pullCable(),
  holdStart: () => view?.holdStart(),
  holdEnd: () => view?.holdEnd(),
  rotate: () => rotate(),
  cancel: () => cancel(),
});

function applyTouch() {
  touchActive = preferences.touchMode === 'on' || (preferences.touchMode === 'auto' && coarsePointer.matches);
  app.dataset.touch = String(touchActive);
  app.style.setProperty('--stick-size', `${preferences.stickSize}px`);
  touch.configure({ floating: preferences.stickMode === 'float' });
  view?.touch(touchActive);
}
coarsePointer.addEventListener('change', () => { applyTouch(); if (screen === 'game') render(); });
applyTouch();

function haptic(kind: string) {
  if (!touchActive || !preferences.haptics || screen === 'cutscene') return;
  const patterns: Record<string, number | number[]> = { seat: 18, rack: [12, 30, 22], plug: 12, unplug: 24, reject: [32, 45, 32], pass: [20, 60, 40] };
  const pattern = patterns[kind];
  if (pattern) try { navigator.vibrate?.(pattern); } catch {}
}

function lockLandscape() {
  if (!touchActive) return;
  const orientation = window.screen.orientation as ScreenOrientation & { lock?: (type: string) => Promise<void> };
  void orientation?.lock?.('landscape').catch(() => {});
}

function tone(kind: string, source?: string) {
  haptic(kind);
  if (!audio || !effectsBus || preferences.mute || screen === 'cutscene') return;
  const frequencies: Record<string, number> = { menu: 580, seat: 195, rack: 310, plug: 940, unplug: 440, reject: 125, pass: 860 };
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const pan = audio.createStereoPanner();
  const position = view?.soundPosition(source);
  pan.pan.value = position?.pan ?? 0;
  const time = audio.currentTime;
  oscillator.type = kind === 'pass' || kind === 'menu' ? 'sine' : 'triangle';
  oscillator.frequency.setValueAtTime(frequencies[kind] ?? 580, time);
  oscillator.frequency.exponentialRampToValueAtTime((frequencies[kind] ?? 580) * (kind === 'pass' ? 1.48 : 0.66), time + 0.09);
  gain.gain.setValueAtTime((position?.gain ?? 1) * 0.22, time);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);
  oscillator.connect(gain).connect(pan).connect(effectsBus);
  oscillator.start(time);
  oscillator.stop(time + 0.16);
}

function syncAudio() {
  const quiet = preferences.mute || screen === 'cutscene';
  if (effectsBus) effectsBus.gain.value = quiet ? 0 : preferences.volume * preferences.effects;
  soundtrack.sync(Boolean(audio) && screen !== 'start' && !quiet, preferences.volume * preferences.music, preferences.shuffle);
}

function savePreferences() {
  try { localStorage.setItem('netlab-preferences', JSON.stringify(preferences)); } catch {}
  syncAudio();
}

function fullscreen() {
  try {
    const change = document.fullscreenElement ? document.exitFullscreen?.() : app.requestFullscreen?.()?.then(lockLandscape);
    void change?.catch(() => {});
  } catch {}
}

function controlGuide() {
  const rows: [string, string][] = touchActive
    ? [
        ['Joystick kiri', 'Jalan (pelan hingga cepat)'],
        ['Seret kanan', 'Putar arah pandang'],
        ['Pasang / Sambung / Buka', 'Tombol aksi utama sesuai bidikan'],
        ['Tarik kabel / Putar 90° / ×', 'Aksi cepat saat membidik port atau meja'],
        ['Tahan Copot', 'Lepas perangkat atau kabel (0,6 dtk)'],
        ['Kamera 1–3', 'Ganti sudut pandang (mode 3: geser, cubit zoom, 2 jari putar)'],
      ]
    : [
        ['WASD + Mouse', 'Jalan & lihat sekitar (klik ruangan untuk mulai)'],
        ['1–9 / Gulir', 'Pilih item di hotbar (seperti Minecraft)'],
        ['Klik kanan', 'Pasang item / sambung atau tarik kabel'],
        ['Tahan klik kiri', 'Copot perangkat atau kabel (0,6 dtk)'],
        ['E / R', 'Periksa perangkat / putar meja 90°'],
        ['V / F1–F3', 'Ganti sudut pandang kamera'],
        ['Tab', 'Lepas atau kunci kursor tanpa menjeda game'],
        ['Esc / M', 'Batal atau jeda / bisukan suara'],
      ];
  return `<div class="control-guide"><h2>Panduan kontrol</h2><ul>${rows.map(([keys, desc]) =>
    `<li><kbd>${keys}</kbd><span>${desc}</span></li>`).join('')}</ul></div>`;
}

function setScreen(next: string) {
  view?.pause();
  touch.reset();
  screen = next;
  app.dataset.screen = next;
  syncAudio();
  app.querySelector('main')!.inert = next !== 'game';
  if (next === 'game') {
    menu.hidden = true;
    return;
  }
  if (next === 'start' || next === 'menu' || next === 'rooms' || next === 'brief') view?.menuCamera();
  menu.hidden = false;
  const room = rooms[briefing];
  const last = rooms[lab.level];
  const display = document.fullscreenElement ? 'Keluar layar penuh' : 'Layar penuh';
  const rotateHint = '<p class="rotate-hint">Putar perangkat ke posisi lanskap untuk ruang pandang terbaik.</p>';
  let body = '';
  if (next === 'start') body = '<h1>SIJA NetLab 3D</h1>' + button('start', 'Masuk ke lab', '', 'class="primary"') + rotateHint;
  if (next === 'menu') body = '<h1>Jadwal praktik</h1>' + rotateHint + button('practice', 'Mulai praktik', '', 'class="primary"')
    + (hasSave ? button('resume-save', 'Lanjutkan', '', 'class="outline"') + `<p>${last.title} · ${lab.probes?.at(-1) ? 'Lanjutkan pengujian jaringan' : last.ticket}</p>` : '')
    + button('rooms', 'Pilih room', '', 'class="outline"') + button('settings', 'Pengaturan', '', 'class="outline"')
    + button('fullscreen', display, '', 'class="outline"');
  if (next === 'rooms') body = '<h1>Peta kampus</h1>' + ([1, 2] as const).map(level =>
    button('brief', `Level ${level} · ${rooms[level].title} · ${progress.completed.includes(level) ? 'Selesai' : level === 2 && !progress.unlocked ? 'Terkunci' : 'Terbuka'}`, String(level),
      `class="outline" ${level === 2 && !progress.unlocked ? 'disabled' : ''}`)).join('') + button('main-menu', 'Kembali', '', 'class="outline"');
  if (next === 'brief') body = `<h1>${room.title}</h1><p>${room.ticket}</p>${controlGuide()}`
    + `<div class="brief-actions">${button('enter-room', 'Masuk room', '', 'class="primary"')}${button('rooms', 'Kembali', '', 'class="outline"')}</div>`;
  if (next === 'cutscene') body = `<p>07.15 · Level ${briefing}</p><h1>${room.title}</h1><p>${room.ticket}</p>`
    + button('skip-cutscene', 'Lewati cutscene', '', 'class="outline"');
  if (next === 'pause') body = '<h1>Praktik dijeda</h1>' + button('resume', 'Lanjutkan', '', 'class="primary"')
    + button('settings', 'Pengaturan', '', 'class="outline"') + button('fullscreen', display, '', 'class="outline"')
    + button('save-menu', 'Simpan &amp; kembali ke Main Menu', '', 'class="outline"');
  if (next === 'settings') body = `<h1>Pengaturan</h1>
    <label>Volume utama<input data-pref="volume" type="range" min="0" max="1" step=".05" value="${preferences.volume}"></label>
    <label>Volume efek<input data-pref="effects" type="range" min="0" max="1" step=".05" value="${preferences.effects}"></label>
    <label>Volume soundtrack<input data-pref="music" type="range" min="0" max="1" step=".05" value="${preferences.music}"></label>
    <label class="check-pref"><input data-pref="shuffle" type="checkbox" ${preferences.shuffle ? 'checked' : ''}> Acak urutan soundtrack</label>
    <label class="check-pref"><input data-pref="mute" type="checkbox" ${preferences.mute ? 'checked' : ''}> Matikan suara</label>
    <label class="check-pref"><input data-pref="reduced" type="checkbox" ${preferences.reduced ? 'checked' : ''}> Kurangi animasi</label>
    <h2>Kontrol sentuh</h2>
    <label>Mode sentuh<select data-pref="touchMode">${([['auto', 'Otomatis'], ['on', 'Aktif'], ['off', 'Nonaktif']] as const).map(([id, text]) =>
      `<option value="${id}" ${preferences.touchMode === id ? 'selected' : ''}>${text}</option>`).join('')}</select></label>
    <label>Sensitivitas kamera sentuh<input data-pref="sensitivity" type="range" min=".3" max="2.5" step=".1" value="${preferences.sensitivity}"></label>
    <label class="check-pref"><input data-pref="invertY" type="checkbox" ${preferences.invertY ? 'checked' : ''}> Balik sumbu vertikal</label>
    <label>Ukuran joystick<input data-pref="stickSize" type="range" min="96" max="180" step="4" value="${preferences.stickSize}"></label>
    <label>Posisi joystick<select data-pref="stickMode"><option value="float" ${preferences.stickMode === 'float' ? 'selected' : ''}>Mengambang mengikuti ibu jari</option>
      <option value="fixed" ${preferences.stickMode === 'fixed' ? 'selected' : ''}>Tetap di kiri bawah</option></select></label>
    <label class="check-pref"><input data-pref="haptics" type="checkbox" ${preferences.haptics ? 'checked' : ''}> Getaran haptik</label>`
    + button('fullscreen', display, '', 'class="outline"') + button('back-settings', 'Kembali', '', 'class="primary"');
  menu.innerHTML = `<div class="schedule">${body}</div>`;
  menu.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
}

function enter(resume: boolean) {
  if (!resume) {
    cutsceneLevel = briefing;
    setScreen('cutscene');
    const duration = preferences.reduced ? 1750 : 4500;
    view?.intro(duration);
    cutsceneTimer = window.setTimeout(finishCutscene, duration);
    return;
  }
  drawer = '';
  setScreen('game');
  openLevel(lab.level);
}

function finishCutscene() {
  if (screen !== 'cutscene' || cutsceneLevel === undefined) return;
  window.clearTimeout(cutsceneTimer);
  const level = cutsceneLevel;
  cutsceneLevel = undefined;
  drawer = '';
  setScreen('game');
  openLevel(level);
}

function options(ids: string[], chosen: string) {
  return ids.map(id => `<option ${id === chosen ? 'selected' : ''} value="${html(id)}">${html(id)}</option>`).join('');
}

function persist() {
  hasSave = true;
  progress.labs[lab.level] = lab;
  progress.level = lab.level;
  void save(progress).then(ok => {
    saveStatus.innerHTML = ok ? '<i></i> Tersimpan lokal' : '<i class="warn"></i> Penyimpanan gagal';
  });
}

function inform(message: string, error = false) {
  if (error) tone('reject', selected || pending);
  notice.textContent = message;
  notice.classList.toggle('error', error);
}

function mutate(change: () => string, message: string, undoable = false) {
  const previous = undoable ? structuredClone(lab) : undefined;
  const error = change();
  if (error) {
    inform(error, true);
    return false;
  }
  if (previous) histories[lab.level].push(previous);
  examsStale();
  persist();
  inform(message);
  return true;
}

function examsStale() {
  checks = [];
  trace = [];
  traceIndex = 0;
  traceStatus = '';
}

function activeHint() {
  if (pending) {
    if (pending.startsWith('Meja')) return `Arahkan ke kotak hijau di lantai untuk memasang ${pending} (R untuk putar).`;
    if (pending === 'Rak') return 'Arahkan ke kotak hijau di dinding untuk memasang Rak.';
    return `Arahkan ke slot hijau yang menyala untuk memasang ${pending}.`;
  }
  if (cableEnd) {
    return `Ujung ${cableEnd.item}/${cableEnd.port} terpasang. Pilih port ${cableEnd.item === 'SW1' ? 'PC (eth0)' : 'SW1 (p1–p8)'} yang kosong.`;
  }
  return nextHint(lab);
}

function renderHeading() {
  const room = rooms[lab.level];
  const showHint = lab.level === 1 || hintOpen;
  heading.innerHTML = `
    <div><div class="breadcrumb">Kampus <span>›</span> Level ${lab.level} <span>·</span> ${room.topic}</div>
    <h1>${room.title}</h1><p>${room.ticket}</p>
    ${showHint ? `<p class="hint-banner"><strong>Petunjuk:</strong> ${html(activeHint())}</p>` : ''}</div>
    <div class="heading-actions">${lab.level === 2 ? button('hint', hintOpen ? 'Tutup petunjuk' : 'Petunjuk', '', `class="outline" aria-pressed="${hintOpen}"`) : ''}
    ${button('undo', icon('undo') + ' Urungkan', '', `class="outline" ${histories[lab.level].length ? '' : 'disabled'}`)}
    ${button('submit', 'Serahkan lab ' + icon('arrow'), '', 'class="primary"')}</div>`;
}

function itemIcon(item: string) {
  if (item === 'Rak' || item === 'SW1') return icon('rack');
  return item.startsWith('PC') ? icon('lab') : icon('box');
}

function renderInventory() {
  const list = inventory(lab);
  const placed = Object.keys(lab.placements).length;
  const cableCount = Object.keys(lab.cables).length;
  const isModule = sideTab === 'module';
  inventoryPanel.innerHTML = `
    <div class="tabs">
      ${button('side', 'Inventaris', 'inventory', `aria-pressed="${!isModule}"`)}
      ${button('side', 'Modul', 'module', `aria-pressed="${isModule}"`)}
      ${button('collapse', 'Tutup', '', 'class="outline close-device"')}
    </div>
    ${isModule ? `<div class="panel-content module">
      <h2>Tiket kerja</h2><p>${rooms[lab.level].ticket}</p>
      <h3>Rencana alamat</h3><table><thead><tr><th>PC</th><th>IPv4 /24</th>${lab.level === 2 ? '<th>VLAN</th>' : ''}</tr></thead>
      <tbody>${lab.pcs.map(pc => `<tr><td>${pc.id}</td><td>${pc.expected}</td>${lab.level === 2 ? `<td>${pc.vlan}</td>` : ''}</tr>`).join('')}</tbody></table>
      ${lab.level === 1 ? '<ol><li>Pasang meja dan rak.</li><li>Pasang kedua PC dan SW1.</li><li>Sambungkan setiap eth0 ke port switch yang bebas.</li><li>Isi IPv4, uji ping, lalu serahkan lab.</li></ol>'
        : '<p>Gateway dikosongkan. VLAN 10 untuk guru dan VLAN 20 untuk siswa.</p><details><summary>Petunjuk konsol</summary><pre>enable\nconfigure terminal\nvlan 10\nname GURU\nexit\ninterface p1\nswitchport mode access\nswitchport access vlan 10\nend\nshow vlan brief</pre><p>Ulangi untuk VLAN 20. Gunakan port yang tersambung pada labmu.</p></details>'}
    </div>` : `<div class="panel-content">
      <div class="section-title"><h2>Perangkat lab</h2><span>${placed}/${list.length} terpasang</span></div>
      <div class="items">${list.map(id => button('item', `<span class="item-icon">${itemIcon(id)}</span><span>${id}<small>${lab.placements[id] ? 'Terpasang' : id === 'Rak' ? 'Rak dinding' : id === 'SW1' ? 'Switch 8 port' : id.startsWith('PC') ? 'Workstation' : '2 slot workstation'}</small></span><b>${lab.placements[id] ? '✓' : '+'}</b>`, id, `class="item ${selected === id || pending === id ? 'active' : ''}"`)).join('')}</div>
      <div class="inventory-cable">${icon('cable')} <div>Kabel Ethernet<small>${cableCount}/${lab.pcs.length} digunakan</small></div></div>
    </div>`}`;
}

function renderInspector() {
  const pc = lab.pcs.find(device => device.id === selected);
  const activeLink = pc && link(lab, pc.id);
  const endpointInfo = cableEnd ? `<div class="cable-notice">${icon('cable')} ${cableEnd.item}/${cableEnd.port} dipilih. Pilih ujung lain.</div>` : '';
  let body = '';
  if (pending) {
    const slots = slotsFor(lab, pending);
    const targets = slots.filter(slot => !Object.entries(lab.placements).some(([id, p]) => id !== pending && p.slot === slot.id));
    const instruction = pending.startsWith('Meja') ? 'Pilih area lantai.' : pending === 'Rak' ? 'Pilih titik dinding.' : pending === 'SW1' ? 'Pilih slot pada rak.' : 'Pilih slot pada meja.';
    body = `<h2>Pasang ${pending}</h2><p>${instruction}</p>
      ${pending.startsWith('Meja') ? button('rotate', `Putar 90° <small>(${rotation}°)</small>`, '', 'class="outline full"') : ''}
      <div class="stack">${targets.map(slot => button('place', slot.label, slot.id, 'class="choice"')).join('')}</div>
      ${targets.length ? '' : '<p>Belum ada slot kosong yang sesuai.</p>'}
      ${button('cancel', 'Batalkan', '', 'class="outline full"')}`;
  } else if (pc && lab.placements[pc.id]) {
    body = `<div class="section-title"><h2>${pc.id}</h2><span class="state ${activeLink ? 'up' : ''}">${activeLink ? 'Link up' : 'Link down'}</span></div>
      <form id="ip-form"><label>Alamat IPv4<input name="ip" value="${html(pc.ip)}" placeholder="192.168.x.x" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" required></label>
      <label>Prefix<input name="prefix" type="number" min="1" max="32" value="${pc.prefix}" required></label>
      <button class="primary full">Simpan IPv4</button></form>
      <h3>Port Ethernet</h3>
      ${button('port', `eth0 <span>${lab.cables[pc.id] ? `SW1/${lab.cables[pc.id]}` : cableEnd?.item === 'SW1' ? 'Sambung' : 'Tarik kabel'}</span>`, `${pc.id}|eth0`, 'class="choice full"')}
      ${lab.cables[pc.id] ? button('unplug', 'Lepas kabel', pc.id, 'class="outline full"') : ''}
      ${cableEnd?.item === pc.id && !lab.cables[pc.id] ? `<h3>Port SW1</h3><div class="port-grid">${portIds.map(port => button('port', port, `SW1|${port}`, `class="choice" ${!lab.placements.SW1 || Object.values(lab.cables).includes(port) ? 'disabled' : ''}`)).join('')}</div>` : ''}
      <div class="device-actions">${button('focus', 'Fokus port', pc.id, 'class="outline"')}${button('power', pc.power ? 'Matikan PC' : 'Nyalakan PC', pc.id, 'class="outline"')}</div>`;
  } else if (selected === 'SW1' && lab.placements.SW1) {
    body = `<div class="section-title"><h2>SW1</h2><span class="state ${lab.switchPower ? 'up' : ''}">${lab.switchPower ? 'Daya aktif' : 'Mati'}</span></div>
      <h3>Port akses</h3><div class="stack ports">${portIds.map(port => {
        const peer = lab.pcs.find(device => lab.cables[device.id] === port);
        const state = peer && link(lab, peer.id);
        return button('port', `<i class="${state ? 'up' : ''}"></i>${port} <span>${peer?.id ?? 'Kosong'} · VLAN ${lab.ports[port].vlan}</span>`, `SW1|${port}`, `class="choice ${cableEnd?.item === 'SW1' && cableEnd.port === port ? 'active' : ''}"`);
      }).join('')}</div>
      ${cableEnd?.item === 'SW1' ? `<h3>Port PC</h3><div class="stack">${lab.pcs.filter(device => lab.placements[device.id] && !lab.cables[device.id]).map(device => button('port', `${device.id}/eth0`, `${device.id}|eth0`, 'class="choice"')).join('') || '<p>Tidak ada port PC kosong.</p>'}</div>` : ''}
      ${button('output', icon('terminal') + ' Buka konsol', 'console', 'class="outline full"')}
      <div class="device-actions">${button('focus', 'Fokus port', 'SW1', 'class="outline"')}${button('power', lab.switchPower ? 'Matikan SW1' : 'Nyalakan SW1', 'SW1', 'class="outline"')}</div>`;
  } else if (selected && lab.placements[selected]) {
    body = `<h2>${selected}</h2><p>${html(slotsFor(lab, selected).find(slot => slot.id === lab.placements[selected].slot)?.label ?? '')}</p>
      ${button('move', 'Pindahkan', selected, 'class="outline full"')}`;
  } else {
    body = `<div class="inspector-empty"><span>${icon('target')}</span><h2>Periksa perangkat</h2>
      <p>${lab.level === 1 ? 'Mulai dengan memilih meja dari inventaris. Pasang perangkat, lalu sambungkan port Ethernet.' : 'Pilih item dari inventaris atau klik perangkat di ruangan.'}</p></div>`;
  }
  if (selected && !pending && lab.placements[selected] && (pc || selected === 'SW1')) {
    body += button('inspect-device', pc ? 'Buka desktop' : 'Periksa panel depan', selected, 'class="outline full"')
      + button('move', 'Pindahkan perangkat', selected, 'class="outline full"');
  }
  inspector.innerHTML = `<div class="panel-title">${icon('target')} Inspektur${selected ? button('close-device', 'Tutup', '', 'class="outline close-device"') : ''}</div><div class="panel-content">${endpointInfo}${body}</div>`;
}

function terminalSession() {
  const key = `${lab.level}/${device}`;
  if (!sessions.has(key)) sessions.set(key, { lines: [], trace: [], index: 0 });
  return sessions.get(key)!;
}

function renderDevice() {
  if (!device) return;
  const pc = lab.pcs.find(p => p.id === device);
  const powered = pc ? pc.power : lab.switchPower;
  const session = terminalSession();
  const form = (id: string, promptText: string, lines: string[]) => `<div class="console">
    <pre aria-live="polite">${html(lines.slice(-80).join('\n') || 'Ketik ? untuk bantuan.')}</pre>
    <form id="${id}"><label for="device-command">${html(promptText)}</label>
    <input id="device-command" name="command" autocomplete="off" spellcheck="false" required ${powered ? '' : 'disabled'}><button class="outline" ${powered ? '' : 'disabled'}>Kirim</button></form></div>`;
  let content = '';
  if (pc) {
    const status = !powered ? 'Daya mati' : !lab.cables[pc.id] ? 'Kabel terlepas' : link(lab, pc.id) ? 'Link up' : 'Link down';
    const mac = adapterMac(pc.id);
    const peerPort = lab.cables[pc.id];
    const cablesLeft = Object.keys(lab.cables).length < lab.pcs.length;
    const canConnect = cableEnd?.item === 'SW1';
    const cableAction = peerPort
      ? `<div class="device-cable"><span>${icon('cable')} Tersambung ke SW1/${peerPort}</span>${button('unplug-device', 'Lepas kabel', pc.id, 'class="outline"')}</div>`
      : `<div class="device-cable"><span>${icon('cable')} ${canConnect ? `Ujung aktif: SW1/${cableEnd!.port}` : 'Port eth0 kosong'}</span>${button('pull-cable', canConnect ? `Sambung ke SW1/${cableEnd!.port}` : 'Tarik kabel', `${pc.id}|eth0`, `class="outline" ${!canConnect && !cablesLeft ? 'disabled' : ''}`)}</div>`;
    const values = addressDraft ?? { ip: pc.ip, prefix: String(pc.prefix), gateway: pc.gateway ?? '' };
    const field = (name: keyof typeof values, label: string, placeholder: string) => `<label>${label}<input name="${name}" value="${html(values[name])}" placeholder="${placeholder}" aria-invalid="${invalidField === name}"
      inputmode="${name === 'prefix' ? 'numeric' : 'decimal'}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></label>`;
    content = `<p>eth0 · MAC ${mac} · ${status}</p>${cableAction}`;
    if (deviceTab === 'ethernet') content += `<form id="ethernet-form" class="device-form" novalidate><fieldset ${powered ? '' : 'disabled'}>
      ${field('ip', 'Alamat IPv4', pc.expected)}${field('prefix', 'Prefix IPv4', '24')}${field('gateway', 'Default gateway', 'Boleh kosong')}
      ${applyButton()}</fieldset></form>`;
    if (deviceTab === 'terminal') content += form('pc-terminal', `${pc.id}>`, session.lines)
      + (session.trace.length ? button('device-tab', 'Lihat perjalanan paket', 'trace', 'class="outline"') : '');
    if (deviceTab === 'trace') content += `<ol class="device-trace">${session.trace.slice(0, session.index).map(event => `<li>${html(event.text)}</li>`).join('')}</ol>`
      + button('device-step', 'Langkah berikutnya', '', `class="outline" ${session.index >= session.trace.length ? 'disabled' : ''}`);
  } else {
    const peer = lab.pcs.find(p => lab.cables[p.id] === devicePort);
    const port = lab.ports[devicePort];
    content = `<p>Switch Ethernet · 8 port · ${powered ? 'Daya aktif' : 'Daya mati'}</p>`;
    if (deviceTab === 'port') {
      const cablesLeft = Object.keys(lab.cables).length < lab.pcs.length;
      const canConnect = Boolean(cableEnd && cableEnd.item !== 'SW1');
      const cableAction = peer
        ? `<div class="device-cable"><span>${icon('cable')} Tersambung ke ${peer.id}/eth0</span>${button('unplug-device', 'Lepas kabel', peer.id, 'class="outline"')}</div>`
        : `<div class="device-cable"><span>${icon('cable')} ${canConnect ? `Ujung aktif: ${cableEnd!.item}/${cableEnd!.port}` : 'Port kosong'}</span>${button('pull-cable', canConnect ? `Sambung ke ${cableEnd!.item}/${cableEnd!.port}` : 'Tarik kabel', `SW1|${devicePort}`, `class="outline" ${!canConnect && !cablesLeft ? 'disabled' : ''}`)}</div>`;
      content += `<div class="switch-face" aria-label="Panel depan SW1">${portIds.map(id => {
        const attached = lab.pcs.find(p => lab.cables[p.id] === id);
        const up = attached && link(lab, attached.id);
        return button('socket', `<i class="${up ? 'lit' : ''}"></i><strong>${id}</strong><small>${up ? 'Up' : 'Down'}</small>`, id, `aria-pressed="${id === devicePort}"`);
      }).join('')}</div>
      <h3>SW1/${devicePort}</h3><p>Ujung kabel: ${peer ? peer.id + '/eth0' : 'Kosong'} · Admin: ${port.enabled ? 'Aktif' : 'Nonaktif'} · Link: ${peer && link(lab, peer.id) ? 'Up' : 'Down'} · Mode: Access</p>
      ${cableAction}
      <form id="access-form" class="device-form"><fieldset ${powered ? '' : 'disabled'}>
      <label>Access VLAN<select name="vlan">${Object.entries(lab.vlans).map(([id, name]) => `<option value="${id}" ${Number(id) === port.vlan ? 'selected' : ''}>${id} · ${html(name)}</option>`).join('')}</select></label>
      ${applyButton()}</fieldset></form>`;
    }
    if (deviceTab === 'vlan') content += `<table class="vlan-table"><thead><tr><th>ID</th><th>Nama</th><th>Anggota</th></tr></thead><tbody>${Object.entries(lab.vlans).map(([id, name]) =>
      `<tr><td>${id}</td><td>${html(name)}</td><td>${portIds.filter(p => lab.ports[p].vlan === Number(id)).join(', ') || '—'}</td></tr>`).join('')}</tbody></table>`;
    if (deviceTab === 'console') content += form('switch-terminal', prompt(lab), logs[lab.level]);
  }
  const tabs = pc ? [['ethernet', 'Pengaturan Ethernet'], ['terminal', 'Terminal']] : [['port', 'Port'], ['vlan', 'VLAN'], ['console', 'Konsol']];
  deviceScreen.innerHTML = `<header><h2>${device}</h2>${button('back-lab', 'Kembali ke lab', '', 'class="outline"')}</header>
    <nav>${tabs.map(([id, title]) => button('device-tab', title, id, `class="outline" aria-pressed="${deviceTab === id}"`)).join('')}</nav>
    <section>${content}${deviceError ? `<p class="device-error" role="alert">${html(deviceError)}</p>` : ''}${deviceSuccess ? `<p class="device-success" role="status">✓ ${html(deviceSuccess)}</p>` : ''}</section>`;
  const pre = deviceScreen.querySelector('pre');
  if (pre) pre.scrollTop = pre.scrollHeight;
  deviceScreen.querySelector('.device-success, .device-error')?.scrollIntoView({ block: 'nearest' });
}

function applyButton() {
  return deviceSuccess ? '<button class="primary applied">✓ Diterapkan</button>' : '<button class="primary">Terapkan</button>';
}

function stopAutoClose() {
  window.clearTimeout(autoClose);
  autoClose = undefined;
}

function adapterMac(id: string) {
  const bytes = [...id].map(char => char.charCodeAt(0).toString(16).padStart(2, '0'));
  return ['02', ...bytes].join(':');
}

function inspect(item: string, port?: string) {
  if (!lab.placements[item] || (item !== 'SW1' && !lab.pcs.some(pc => pc.id === item))) return select(item);
  view?.pause();
  touch.reset();
  device = item;
  devicePort = port && portIds.includes(port) ? port : 'p1';
  deviceTab = item === 'SW1' ? 'port' : 'ethernet';
  deviceError = invalidField = deviceSuccess = '';
  stopAutoClose();
  addressDraft = undefined;
  restoreCamera = view?.inspect(item, port);
  renderDevice();
  if (!deviceScreen.open) deviceScreen.showModal();
}

function closeInspection() {
  stopAutoClose();
  deviceSuccess = '';
  deviceScreen.close();
  device = '';
  restoreCamera?.();
  restoreCamera = undefined;
  render();
}

function renderOutput() {
  const ids = lab.pcs.map(pc => pc.id);
  const oldForm = output.querySelector<HTMLFormElement>('#probe-form');
  const prior = oldForm && new FormData(oldForm);
  let body = '';
  if (outputTab === 'console') {
    body = `<div class="console"><pre id="console-log" aria-live="polite">${html(logs[lab.level].slice(-80).join('\n') || 'Ketik ? untuk melihat perintah yang tersedia.')}</pre>
      <form id="cli-form"><label for="command">${html(prompt(lab))}</label><input id="command" name="command" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Ketik perintah" required><button class="outline">Kirim</button></form></div>`;
  } else if (outputTab === 'results') {
    const passed = checks.length > 0 && checks.every(row => row.ok);
    body = `<div class="results">${checks.length ? `<div class="section-title"><h2>${passed ? 'Lab lulus' : 'Lab perlu diperbaiki'}</h2><span>${checks.filter(row => row.ok).length}/${checks.length} pemeriksaan lulus</span></div>
      <ul>${checks.map(row => `<li><span class="state ${row.ok ? 'up' : 'down'}">${row.ok ? 'Lulus' : 'Gagal'}</span><div><strong>${row.label}</strong><small>${html(row.detail)}</small></div></li>`).join('')}</ul>
      <label>Catatan perbaikan<textarea id="report-note" rows="2" placeholder="Contoh: Saya memperbaiki VLAN port pada switch.">${html(lab.note)}</textarea></label>
      <div class="device-actions">${button('report', 'Unduh laporan', '', 'class="outline"')}${passed && lab.level === 1 ? button('level', 'Buka Lab bersama ' + icon('arrow'), '2', 'class="primary"') : ''}</div>`
        : '<p>Pilih Serahkan lab untuk menjalankan pemeriksaan pada konfigurasi saat ini.</p>'}</div>`;
  } else {
    body = `<div class="probe"><form id="probe-form">
      <label>Dari<select name="from">${options(ids, String(prior?.get('from') ?? ids[0]))}</select></label>
      <label>Ke<select name="to">${options(ids, String(prior?.get('to') ?? ids[1]))}</select></label>
      <label>Prediksi<select name="prediction" required><option value="">Pilih prediksi</option><option value="up" ${prior?.get('prediction') === 'up' ? 'selected' : ''}>Terhubung</option><option value="down" ${prior?.get('prediction') === 'down' ? 'selected' : ''}>Terisolasi</option></select></label>
      <button class="primary">Jalankan ping</button><button class="outline" name="broadcast" type="submit" formnovalidate>Uji broadcast</button>
      </form><div class="trace"><div class="section-title"><h3>Jejak paket</h3>${trace.length ? button('step', `Langkah berikutnya · ${traceIndex}/${trace.length}`, '', `class="outline" ${traceIndex >= trace.length ? 'disabled' : ''}`) : ''}</div>
      ${traceIndex ? `<ol aria-live="polite">${trace.slice(0, traceIndex).map(event => `<li>${html(event.text)}</li>`).join('')}</ol>` : '<p>Pilih dua PC dan jalankan pengujian.</p>'}
      ${traceStatus && traceIndex === trace.length ? `<p class="trace-status">${html(traceStatus)}</p>` : ''}</div></div>`;
  }

  output.innerHTML = `<div class="output-head"><div class="tabs">
    ${button('output', icon('ping') + ' Uji jaringan', 'trace', `aria-pressed="${outputTab === 'trace'}"`)}
    ${button('output', icon('terminal') + ' Konsol SW1', 'console', `aria-pressed="${outputTab === 'console'}"`)}
    ${button('output', icon('check') + ' Hasil lab', 'results', `aria-pressed="${outputTab === 'results'}"`)}
    </div>${button('collapse', collapsed ? 'Bentangkan' : 'Lipat panel', '', `class="outline" aria-expanded="${!collapsed}"`)}</div>
    ${collapsed ? '' : body}`;

  const pre = document.querySelector('#console-log');
  if (pre) pre.scrollTop = pre.scrollHeight;
}

function render() {
  app.dataset.drawer = drawer;
  app.dataset.inspector = String(Boolean(selected || pending || cableEnd));
  renderHeading();
  renderInventory();
  renderInspector();
  renderOutput();
  renderControls();
  view?.update(lab, selected, pending, rotation, tool === 'cable', cableEnd);
  touch.update({ rotate: pending.startsWith('Meja'), cancel: Boolean(pending || cableEnd || tool) });
  if (drawer) touch.reset();
}

function select(item: string) {
  view?.pause();
  selected = item;
  if (lab.placements[item]) pending = '';
  else {
    pending = item;
    rotation = 0;
  }
  render();
}

function renderControls() {
  const locked = Boolean(document.pointerLockElement);
  cameras.innerHTML = (touchActive ? button('pause-menu', 'Jeda', '', 'class="outline pause-button" aria-label="Jeda"') : '')
    + (!touchActive && camera !== 3
      ? button('toggle-cursor', `<kbd>Tab</kbd> <span>${locked ? 'Lepas kursor' : 'Kunci kursor'}</span>`, '',
          `class="outline cursor-toggle" aria-pressed="${locked}" title="Lepas atau kunci kursor (Tab)"`)
      : '')
    + ([['1', 'Mata teknisi'], ['2', 'Ikuti teknisi'], ['3', 'Seluruh ruang']] as const).map(([id, label]) =>
    button('camera', `<kbd>${touchActive ? id : `F${id}`}</kbd> <span>${label}</span>`, id, `class="outline" aria-label="${label}" title="${label} (F${id} / V)" aria-pressed="${Number(id) === camera}"`)).join('')
    + (camera === 3 ? button('denah', icon('target'), '', 'class="outline" title="Lihat seluruh room" aria-label="Lihat seluruh room"') : '');
  const items = inventory(lab);
  hotbar.innerHTML = [...items, 'cable'].map((id, index) => {
    const isCable = id === 'cable';
    const count = isCable ? lab.pcs.length - Object.keys(lab.cables).length : Number(!lab.placements[id]);
    return button('tool', `<kbd>${index + 1}</kbd>${isCable ? icon('cable') : itemIcon(id)}<span>${isCable ? 'Kabel' : id}</span><b>${count}</b>`, id,
      `class="tool" aria-pressed="${tool === id}" title="${isCable ? 'Kabel Ethernet' : id} (${index + 1})" ${count ? '' : 'disabled'}`);
  }).join('');
  controlsHelp.textContent = touchActive
    ? camera === 3
      ? 'Seret 1 jari: geser · Cubit: zoom · Seret 2 jari: putar · Ketuk: pilih/pasang · Tahan: copot'
      : 'Joystick kiri: jalan · Seret kanan: lihat · Buka/Pasang/Sambung · Tahan Copot'
    : camera === 3
    ? 'Roda + seret: orbit · Seret: pan · Gulir: zoom · 1–9: hotbar · V/F1–F3: kamera · Klik kanan: pasang · Tahan klik kiri: copot'
    : 'Klik ruang untuk mulai · WASD: jalan · 1–9 / Gulir: hotbar · V / F1–F3: kamera · E: periksa · R: putar · Tab: lepas kursor · Esc: jeda';
}

function arm(item: string) {
  if (item === 'cable') {
    if (Object.keys(lab.cables).length >= lab.pcs.length) return;
    tool = item;
    pending = '';
    selected = '';
  } else {
    if (!inventory(lab).includes(item) || lab.placements[item]) return;
    tool = item;
    selected = item;
    pending = item;
    rotation = 0;
    cableEnd = undefined;
  }
  render();
}

function rotate() {
  if (!pending.startsWith('Meja')) return;
  rotation = (rotation + 90) % 360;
  render();
}

function placeItem(slot: string) {
  if (!pending) return;
  const item = pending;
  if (!mutate(() => place(lab, item, slot, rotation), `${item} terpasang.`, true)) return;
  pending = '';
  tool = '';
  selected = item;
  render();
  view?.effect(item, 'place');
  tone(item === 'Rak' || item === 'SW1' ? 'rack' : 'seat', item);
}

function selectPort(item: string, port: string) {
  if (!lab.placements[item]) return inform('Pasang perangkat terlebih dahulu.', true);
  selected = item;
  pending = '';
  const usedPC = item === 'SW1' ? lab.pcs.find(pc => lab.cables[pc.id] === port) : lab.cables[item] ? { id: item } : undefined;
  if (usedPC) {
    render();
    inform(`${usedPC.id}/eth0 ↔ SW1/${lab.cables[usedPC.id]} · ${link(lab, usedPC.id) ? 'link up' : 'link down'}.`);
    return;
  }
  if (cableEnd?.item === item && cableEnd.port === port) {
    cableEnd = undefined;
    inform('Pemilihan kabel dibatalkan.');
  } else if (!cableEnd || (cableEnd.item === 'SW1') === (item === 'SW1')) {
    tool = 'cable';
    cableEnd = { item, port };
    tone('plug', item);
    inform(`${item}/${port} dipilih. Pilih ujung kabel yang lain.`);
  } else {
    const pc = item === 'SW1' ? cableEnd.item : item;
    const switchPort = item === 'SW1' ? port : cableEnd.port;
    if (mutate(() => connect(lab, pc, switchPort), `${pc}/eth0 ↔ SW1/${switchPort} tersambung.`, true)) {
      cableEnd = undefined;
      selected = pc;
      tone('plug', item);
      queueMicrotask(() => view?.effect(item, 'plug', port));
    }
  }
  render();
}

function showCompletion() {
  touch.reset();
  const hasNext = lab.level === 1;
  completeModal.innerHTML = `
    <div class="complete-badge" aria-hidden="true">${icon('check')}</div>
    <div class="breadcrumb">Level ${lab.level} · ${rooms[lab.level].title}</div>
    <h2 id="complete-title">Lab selesai &amp; lulus!</h2>
    <p>${checks.length}/${checks.length} pemeriksaan lulus. ${hasNext
      ? 'Level berikutnya (Level 2 · Lab bersama) sekarang terbuka.'
      : 'Kamu telah menyelesaikan seluruh ruangan praktik yang tersedia.'}</p>
    <div class="complete-actions">
      ${hasNext
        ? button('next-level', 'Lanjut ke Level 2 ' + icon('arrow'), '2', 'class="primary"')
        : button('complete-menu', 'Kembali ke Main Menu', '', 'class="primary"')}
      ${button('report', 'Unduh laporan', '', 'class="outline"')}
      ${button('close-complete', 'Lihat detail hasil', '', 'class="outline"')}
    </div>`;
  if (!completeModal.open) completeModal.showModal();
  completeModal.querySelector<HTMLButtonElement>('button.primary')?.focus();
}

function showCampus() {
  view?.pause();
  campus.innerHTML = `<div class="dialog-heading"><div><div class="breadcrumb">SIJA NetLab 3D</div><h2 id="campus-title">Peta kampus</h2></div>${button('close-map', 'Tutup', '', 'class="outline"')}</div>
    <div class="room-list">${([1, 2] as const).map(level => {
      const available = level === 1 || progress.unlocked;
      const room = rooms[level];
      return button('level', `<span class="room-number">${level}</span><span><strong>${room.title}</strong><small>${room.topic} · ${progress.completed.includes(level) ? 'Lulus' : available ? 'Terbuka' : 'Selesaikan Level 1'}</small></span>${icon(available ? 'arrow' : 'lock')}`, String(level), `class="room-card" ${available ? '' : 'disabled'}`);
    }).join('')}</div>`;
  if (!campus.open) campus.showModal();
}

function openLevel(level: Level) {
  submittingPassed = false;
  if (level === 2 && !progress.unlocked) return;
  campus.close();
  selected = '';
  pending = '';
  tool = '';
  cableEnd = undefined;
  checks = [];
  trace = [];
  traceIndex = 0;
  traceStatus = '';
  sideTab = 'inventory';
  outputTab = 'trace';
  hintOpen = false;
  lab = progress.labs[level] ?? createLab(level);
  persist();
  render();
  view?.restart();
  inform(`Tiket Level ${level} dibuka.`);
}

function step() {
  if (traceIndex < trace.length) {
    const event = trace[traceIndex++];
    renderOutput();
    output.querySelector('.trace li:last-child')?.scrollIntoView({ block: 'nearest' });
    view?.pulse(event);
  }
}

function downloadReport() {
  const lines = [
    `SIJA NetLab 3D · Level ${lab.level} · ${rooms[lab.level].title}`, '',
    ...lab.pcs.map(pc => `${pc.id} · ${pc.ip || 'tanpa IPv4'}/${pc.prefix} · ${lab.cables[pc.id] ? `SW1/${lab.cables[pc.id]} VLAN ${lab.ports[lab.cables[pc.id]].vlan}` : 'tanpa kabel'}`),
    '', 'Pemeriksaan lab', ...checks.map(row => `${row.ok ? 'LULUS' : 'GAGAL'} · ${row.label} · ${row.detail}`),
    '', 'Pengujian pemain', ...(lab.probes?.length ? lab.probes : ['Belum ada pengujian manual.']), '',
    `Catatan perbaikan: ${lab.note.trim() || '—'}`,
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `sija-netlab-level-${lab.level}.txt`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

app.addEventListener('click', event => {
  const control = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]');
  if (!control) return;
  const value = control.dataset.value ?? '';
  switch (control.dataset.action) {
    case 'inspect-device': inspect(value); break;
    case 'back-lab': closeInspection(); break;
    case 'device-tab':
      deviceTab = value;
      deviceError = invalidField = deviceSuccess = '';
      stopAutoClose();
      addressDraft = undefined;
      if (value === 'trace') terminalSession().index = 1;
      renderDevice();
      if (value === 'console' || value === 'terminal') deviceScreen.querySelector<HTMLInputElement>('#device-command')?.focus();
      break;
    case 'socket': devicePort = value; deviceSuccess = deviceError = ''; renderDevice(); deviceScreen.querySelector<HTMLElement>('[aria-pressed="true"][data-action="socket"]')?.focus(); break;
    case 'device-step': terminalSession().index++; renderDevice(); break;
    case 'start':
      try {
        audio ??= new AudioContext();
        effectsBus ??= audio.createGain();
        effectsBus.connect(audio.destination);
        void audio.resume().catch(() => {});
      } catch {}
      fullscreen();
      setScreen('menu');
      tone('menu');
      break;
    case 'practice':
      if (hasSave) setScreen('rooms');
      else { briefing = 1; setScreen('brief'); }
      break;
    case 'resume-save': enter(true); break;
    case 'enter-room': enter(false); break;
    case 'skip-cutscene': finishCutscene(); break;
    case 'rooms': setScreen('rooms'); break;
    case 'brief': briefing = value === '2' ? 2 : 1; setScreen('brief'); break;
    case 'main-menu': setScreen('menu'); break;
    case 'settings': returnScreen = screen; setScreen('settings'); break;
    case 'back-settings': setScreen(returnScreen); break;
    case 'fullscreen': fullscreen(); break;
    case 'pause-menu': setScreen('pause'); break;
    case 'resume': setScreen('game'); view?.resume(); break;
    case 'save-menu': persist(); setScreen('menu'); break;
    case 'drawer':
      view?.pause();
      drawer = drawer === 'inventory' && sideTab === value ? '' : 'inventory';
      sideTab = value;
      render();
      break;
    case 'item': select(value); break;
    case 'tool': arm(value); break;
    case 'camera': view?.mode(Number(value) as CameraMode); break;
    case 'toggle-cursor':
      if (document.pointerLockElement) {
        view?.pause();
        inform('Kursor dilepas · Klik ruang atau tekan Tab untuk mengunci lagi.');
      } else {
        view?.resume();
      }
      renderControls();
      break;
    case 'close-device': closeDevice(); break;
    case 'move':
      view?.mode(3);
      pending = value;
      rotation = lab.placements[value].rotation;
      render();
      break;
    case 'rotate': rotate(); break;
    case 'place': placeItem(value); break;
    case 'cancel': cancel(); break;
    case 'port': {
      const [item, port] = value.split('|');
      selectPort(item, port);
      break;
    }
    case 'pull-cable': {
      const [item, port] = value.split('|');
      if (cableEnd && (cableEnd.item === 'SW1') !== (item === 'SW1')) {
        selectPort(item, port);
        renderDevice();
      } else {
        closeInspection();
        selectPort(item, port);
      }
      break;
    }
    case 'unplug-device':
      mutate(() => { unplug(lab, value); return ''; }, `Kabel ${value} dilepas.`, true);
      cableEnd = undefined;
      render();
      renderDevice();
      tone('unplug', value);
      view?.effect(value, 'unplug', 'eth0');
      break;
    case 'power':
      mutate(() => {
        if (value === 'SW1') lab.switchPower = !lab.switchPower;
        else {
          const pc = lab.pcs.find(device => device.id === value)!;
          pc.power = !pc.power;
        }
        return '';
      }, `Daya ${value} diubah.`);
      render();
      break;
    case 'unplug':
      mutate(() => { unplug(lab, value); return ''; }, `Kabel ${value} dilepas.`, true);
      cableEnd = undefined;
      render();
      tone('unplug', value);
      view?.effect(value, 'unplug', 'eth0');
      break;
    case 'undo': {
      const previous = histories[lab.level].pop();
      if (previous) {
        // Undo placement and wiring without reverting later configuration.
        lab.placements = previous.placements;
        lab.cables = previous.cables;
        cableEnd = undefined;
        pending = '';
        examsStale();
        persist();
        render();
        inform('Penempatan atau kabel dikembalikan.');
      }
      break;
    }
    case 'side': sideTab = value; renderInventory(); break;
    case 'output':
      view?.pause();
      outputTab = value;
      collapsed = false;
      drawer = 'output';
      app.dataset.drawer = drawer;
      renderOutput();
      if (value === 'console') output.querySelector<HTMLInputElement>('#command')?.focus();
      break;
    case 'submit':
      view?.pause();
      checks = assess(lab);
      outputTab = 'results';
      collapsed = false;
      drawer = 'output';
      app.dataset.drawer = drawer;
      if (checks.every(row => row.ok)) {
        if (!submittingPassed) tone('pass');
        submittingPassed = true;
        if (!progress.completed.includes(lab.level)) progress.completed.push(lab.level);
        if (lab.level === 1) progress.unlocked = true;
        persist();
        inform(`✓ Level ${lab.level} lulus (${checks.length}/${checks.length} pemeriksaan).`);
        showCompletion();
      } else {
        const failed = checks.filter(row => !row.ok).length;
        inform(`Lab belum lulus · ${failed} pemeriksaan perlu diperbaiki.`, true);
      }
      renderOutput();
      output.scrollIntoView({ block: 'nearest' });
      break;
    case 'denah': view?.reset(); break;
    case 'focus': inspect(value); break;
    case 'step': step(); break;
    case 'map': showCampus(); break;
    case 'close-map': campus.close(); break;
    case 'close-complete': completeModal.close(); break;
    case 'complete-menu': completeModal.close(); persist(); setScreen('menu'); break;
    case 'next-level':
      completeModal.close();
      briefing = 2;
      setScreen('brief');
      break;
    case 'level':
      briefing = value === '2' ? 2 : 1;
      campus.close();
      completeModal.close();
      enter(false);
      break;
    case 'report': downloadReport(); break;
    case 'hint': hintOpen = !hintOpen; renderHeading(); break;
    case 'collapse': drawer = ''; app.dataset.drawer = ''; break;
  }
});

function cancel() {
  if (!pending && !cableEnd && !tool) return;
  pending = '';
  cableEnd = undefined;
  tool = '';
  render();
  inform('Tindakan dibatalkan.');
}

function closeDevice() {
  view?.pause();
  selected = '';
  pending = '';
  if (outputTab === 'console') outputTab = 'trace';
  render();
}

document.addEventListener('keydown', event => {
  if (deviceScreen.open) {
    const start = (event.target as HTMLElement).closest('[data-action="socket"]');
    if (start && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      const index = portIds.indexOf(devicePort);
      deviceScreen.querySelector<HTMLButtonElement>(`[data-value="${portIds[(index + (event.key === 'ArrowRight' ? 1 : 7)) % 8]}"]`)?.click();
    }
    return;
  }
  if (campus.open || completeModal.open) return;
  if (screen === 'cutscene' && event.key === 'Escape') { finishCutscene(); return; }
  if (screen !== 'game') {
    if (screen === 'start' && event.key === 'Enter' && event.target !== menu.querySelector('button')) menu.querySelector('button')?.click();
    return;
  }
  if (event.key === 'Escape') {
    if (pending || cableEnd || tool) cancel();
    else if (drawer) { drawer = ''; app.dataset.drawer = ''; (document.activeElement as HTMLElement | null)?.blur(); }
    else if (selected || outputTab === 'console') closeDevice();
    else setScreen('pause');
  }
  const target = event.target as HTMLElement | null;
  if (target?.closest('input, textarea, select, [contenteditable]') || event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.key === 'Tab' && !touchActive && camera !== 3) {
    event.preventDefault();
    if (document.pointerLockElement) {
      view?.pause();
      inform('Kursor dilepas · Klik ruang atau tekan Tab untuk mengunci lagi.');
    } else if (!drawer) {
      view?.resume();
    }
    renderControls();
    return;
  }
  if (event.key.toLowerCase() === 'm' && !event.repeat) {
    preferences.mute = !preferences.mute;
    savePreferences();
    inform(preferences.mute ? 'Suara dimatikan · M untuk menyalakan' : 'Suara dinyalakan · M untuk membisukan');
    if (!preferences.mute) tone('menu');
  }
  if (/^[1-9]$/.test(event.key) && !event.shiftKey && !event.repeat) {
    const slots = [...inventory(lab), 'cable'];
    const id = slots[Number(event.key) - 1];
    if (id) arm(id);
  }
  if (event.key.toLowerCase() === 'v' && !event.repeat) {
    view?.mode(((camera % 3) + 1) as CameraMode);
  }
  if (['F1', 'F2', 'F3'].includes(event.key)) {
    event.preventDefault();
    view?.mode(Number(event.key[1]) as CameraMode);
  }
});

app.addEventListener('input', event => {
  const element = event.target as HTMLTextAreaElement;
  const input = event.target as HTMLInputElement;
  switch (input.dataset.pref) {
    case 'volume': preferences.volume = Number(input.value); break;
    case 'effects': preferences.effects = Number(input.value); break;
    case 'music': preferences.music = Number(input.value); break;
    case 'shuffle': preferences.shuffle = input.checked; break;
    case 'mute': preferences.mute = input.checked; break;
    case 'reduced': preferences.reduced = input.checked; view?.reduceMotion(input.checked); break;
    case 'sensitivity': preferences.sensitivity = Number(input.value); break;
    case 'invertY': preferences.invertY = input.checked; break;
    case 'haptics': preferences.haptics = input.checked; if (input.checked) haptic('plug'); break;
    case 'stickSize': preferences.stickSize = Number(input.value); applyTouch(); break;
    case 'stickMode': preferences.stickMode = input.value === 'fixed' ? 'fixed' : 'float'; applyTouch(); break;
    case 'touchMode':
      preferences.touchMode = input.value === 'on' ? 'on' : input.value === 'off' ? 'off' : 'auto';
      applyTouch();
      renderControls();
      break;
  }
  if (input.dataset.pref) savePreferences();
  if (element.id === 'report-note') {
    lab.note = element.value;
    persist();
  }
});

// On phones, tapping a submit button while the keyboard is open first blurs the input; the keyboard
// collapses, the dialog reflows, and the click can land beside the button. Submit on pointerdown instead.
let touchSubmitAt = 0;
app.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse') return;
  const submit = (event.target as HTMLElement).closest<HTMLButtonElement>('form button:not([type="button"])');
  if (!submit || submit.disabled || !submit.form) return;
  event.preventDefault();
  touchSubmitAt = performance.now();
  submit.form.requestSubmit(submit);
});
app.addEventListener('click', event => {
  if (!touchSubmitAt) return;
  const recent = performance.now() - touchSubmitAt < 900;
  touchSubmitAt = 0;
  if (recent && (event.target as HTMLElement).closest('form button:not([type="button"])')) event.preventDefault();
}, true);
deviceScreen.addEventListener('input', () => {
  if (!deviceSuccess) return;
  // Editing again cancels the pending auto-close and resets the confirmation.
  stopAutoClose();
  deviceSuccess = '';
  deviceScreen.querySelector('.device-success')?.remove();
  const applied = deviceScreen.querySelector<HTMLButtonElement>('button.applied');
  if (applied) { applied.classList.remove('applied'); applied.textContent = 'Terapkan'; }
});

app.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target as HTMLFormElement;
  const fields = new FormData(form);
  if (form.id === 'ethernet-form') {
    const pc = lab.pcs.find(p => p.id === device && p.power);
    if (!pc) return;
    const ip = normalizeAddress(String(fields.get('ip') ?? ''));
    const prefix = String(fields.get('prefix') ?? '').trim();
    const gateway = normalizeAddress(String(fields.get('gateway') ?? ''));
    stopAutoClose();
    deviceError = configure(lab, pc.id, ip, normalizePrefix(prefix), gateway);
    invalidField = deviceError.startsWith('Alamat') ? 'ip' : deviceError.startsWith('Prefix') ? 'prefix' : deviceError ? 'gateway' : '';
    addressDraft = deviceError ? { ip, prefix, gateway } : undefined;
    deviceSuccess = deviceError ? '' : `IPv4 ${pc.id} diterapkan: ${pc.ip}/${pc.prefix}${pc.gateway ? ` · gateway ${pc.gateway}` : ''}. Kembali ke lab…`;
    if (!deviceError) {
      examsStale();
      persist();
      (document.activeElement as HTMLElement | null)?.blur();
      tone('plug', pc.id);
      inform(`IPv4 ${pc.id} diterapkan (${pc.ip}/${pc.prefix}).`);
      const target = pc.id;
      autoClose = window.setTimeout(() => { if (deviceScreen.open && device === target) closeInspection(); }, 1400);
    }
    renderDevice();
    if (deviceError) {
      tone('reject', pc.id);
      deviceScreen.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
    }
  } else if (form.id === 'access-form') {
    if (!lab.switchPower) return;
    const vlan = Number(fields.get('vlan'));
    deviceError = accessVlan(lab, devicePort, vlan);
    deviceSuccess = deviceError ? '' : `SW1/${devicePort} sekarang access VLAN ${vlan} (${lab.vlans[vlan]}).`;
    if (!deviceError) {
      examsStale();
      persist();
      tone('plug', 'SW1');
      inform(`SW1/${devicePort} → VLAN ${vlan} diterapkan.`);
    } else tone('reject', 'SW1');
    renderDevice();
  } else if (form.id === 'switch-terminal') {
    const command = String(fields.get('command')).trim();
    if (!command || !lab.switchPower) return;
    const before = prompt(lab);
    const result = cli(lab, command);
    logs[lab.level].push(`${before} ${command}${result.output ? '\n' + result.output : ''}`);
    if (result.ok) { examsStale(); persist(); }
    renderDevice();
    deviceScreen.querySelector<HTMLInputElement>('#device-command')?.focus();
  } else if (form.id === 'pc-terminal') {
    const pc = lab.pcs.find(p => p.id === device && p.power);
    const command = String(fields.get('command')).trim();
    if (!pc || !command) return;
    const session = terminalSession();
    const targetAddress = /^ping\s+(\S+)$/i.exec(command)?.[1];
    let response = 'Perintah tersedia: ipconfig, ping <alamat IPv4>.';
    if (/^ipconfig$/i.test(command)) response = `eth0 · ${adapterMac(pc.id)}\nIPv4: ${pc.ip || '—'}/${pc.prefix}\nGateway: ${pc.gateway || '—'}\n${!lab.cables[pc.id] ? 'Kabel terlepas' : link(lab, pc.id) ? 'Link up' : 'Link down'}`;
    if (targetAddress) {
      const target = lab.pcs.find(p => p.ip === targetAddress);
      const probe = target ? ping(lab, pc.id, target.id) : { ok: false, events: [{ text: `Alamat ${targetAddress} tidak ditemukan di lab.` }] };
      session.trace = probe.events;
      session.index = 1;
      const summary = probe.events.at(-1)!.text;
      response = [1, 2, 3, 4].map(attempt => `${attempt}: ${summary}`).join('\n')
        + `\nDikirim: 4 · Diterima: ${probe.ok ? 4 : 0}`;
      (lab.probes ??= []).push(`${pc.id} → ${targetAddress} · ${summary}`);
      persist();
    }
    session.lines.push(`${pc.id}> ${command}\n${response}`);
    renderDevice();
    deviceScreen.querySelector<HTMLInputElement>('#device-command')?.focus();
  } else if (form.id === 'ip-form') {
    const ip = normalizeAddress(String(fields.get('ip') ?? ''));
    if (mutate(() => configure(lab, selected, ip, normalizePrefix(String(fields.get('prefix') ?? ''))), `✓ IPv4 ${selected} diterapkan (${ip}).`)) {
      (document.activeElement as HTMLElement | null)?.blur();
      render();
    }
  } else if (form.id === 'cli-form') {
    const command = String(fields.get('command')).trim();
    if (!command) return;
    const before = prompt(lab);
    const initial = JSON.stringify(lab.ports);
    const result = cli(lab, command);
    logs[lab.level].push(`${before} ${command}${result.output ? '\n' + result.output : ''}`);
    if (result.ok) persist();
    if (JSON.stringify(lab.ports) !== initial) {
      examsStale();
      view?.update(lab, selected, pending, rotation, tool === 'cable', cableEnd);
    }
    renderInspector();
    renderOutput();
    output.querySelector<HTMLInputElement>('#command')?.focus();
  } else if (form.id === 'probe-form') {
    const from = String(fields.get('from'));
    const to = String(fields.get('to'));
    const isBroadcast = ((event as SubmitEvent).submitter as HTMLButtonElement | null)?.name === 'broadcast';
    const result = isBroadcast ? broadcast(lab, from) : ping(lab, from, to);
    const predicted = fields.get('prediction') === 'up';
    trace = result.events;
    traceIndex = 0;
    traceStatus = isBroadcast ? (result.ok ? 'Broadcast dikirim' : 'Broadcast gagal')
      : `Ping ${result.ok ? 'berhasil' : 'gagal'} · Prediksi ${predicted === result.ok ? 'tepat' : 'belum tepat'}`;
    (lab.probes ??= []).push(`${isBroadcast ? `Broadcast ${from}` : `Ping ${from} → ${to}`} · ${result.events.at(-1)!.text}`);
    persist();
    step();
  }
});

render();
setScreen('start');
document.addEventListener('pointerlockchange', () => {
  if (screen === 'game') renderControls();
});
document.addEventListener('fullscreenchange', () => {
  // Some mobile browsers drop fullscreen when the on-screen keyboard opens; keep the device form usable.
  if (deviceScreen.open) return;
  if (screen === 'game' && !document.fullscreenElement && (document.pointerLockElement || touchActive)) setScreen('pause');
  else if (screen !== 'game') setScreen(screen);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'game') setScreen('pause');
});
const walkingByTouch = () => touchActive && camera !== 3;
void createScene(document.querySelector('#viewport')!, {
  select,
  inspect,
  place: slot => {
    placeItem(slot);
    if ((document.querySelector('#viewport.mouse-locked') || walkingByTouch()) && !pending) {
      selected = '';
      renderInspector();
      app.dataset.inspector = 'false';
    }
  },
  port: (item, port) => {
    selectPort(item, port);
    if (document.pointerLockElement || walkingByTouch()) {
      selected = '';
      app.dataset.inspector = 'false';
    }
  },
  camera: mode => { camera = mode; app.dataset.camera = String(mode); touch.reset(); renderControls(); },
  message: message => inform(message, true),
  interrupted: () => { if (screen === 'game') setScreen('pause'); },
  canWalk: () => screen === 'game' && !drawer && !campus.open && !deviceScreen.open && !completeModal.open,
  aim: state => touch.update(state),
  hold: fraction => touch.hold(fraction),
  rotate,
  scroll: delta => {
    const items = [...inventory(lab).filter(id => !lab.placements[id]), ...(Object.keys(lab.cables).length < lab.pcs.length ? ['cable'] : [])];
    if (!items.length) return;
    const index = items.indexOf(tool);
    arm(items[index < 0 ? delta < 0 ? items.length - 1 : 0 : (index + delta + items.length) % items.length]);
  },
  remove: (id, isCable) => {
    if (mutate(() => {
      if (!isCable) return removeItem(lab, id);
      if (!lab.cables[id]) return 'Kabel sudah dilepas.';
      unplug(lab, id);
      return '';
    }, isCable ? `Kabel ${id} dilepas.` : `${id} dikembalikan ke inventaris.`, true)) {
      tone('unplug', id);
      if (!isCable && selected === id) selected = '';
      cableEnd = undefined;
      render();
      if (isCable) view?.effect(id, 'unplug', 'eth0');
    }
  },
}).then(scene => {
  view = scene;
  scene.reduceMotion(preferences.reduced);
  scene.touch(touchActive);
  if (screen === 'cutscene') scene.intro(preferences.reduced ? 1750 : 4500);
  else if (screen !== 'game') scene.menuCamera();
  document.querySelector('#scene-status')?.remove();
  render();
}).catch(error => {
  console.warn('Viewport 3D:', error);
  const status = document.querySelector('#scene-status')!;
  status.textContent = 'Ruang 3D tidak dapat dimuat. Gunakan Inventaris dan Inspektur untuk melanjutkan.';
});
