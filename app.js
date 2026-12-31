/* Lernwachstum – App-Logik (Lehrkraft-Board + SuS-Ansicht).
   Datenfluss: SuS-Geräte verbinden sich per WebRTC (PeerJS) direkt mit dem Lehrer-iPad.
   Alle Daten liegen nur im Browser der Lehrkraft (localStorage). Kein eigener Server. */
{
'use strict';
const WORLDS = window.LW_WORLDS;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const uid = (n = 8) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const CODE_AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => CODE_AB[b % CODE_AB.length]).join('');
function hash(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
function rng(seed) { let a = hash(String(seed)); return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const P = new URLSearchParams(location.search);
const LOCAL = P.has('local');
const now = () => Date.now();

/* ---------- Icons (eine Familie, Strich 2) ---------- */
const ICP = {
  play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M8 5v14M16 5v14"/>', reset: '<path d="M4 12a8 8 0 1 0 3-6.3"/><path d="M4 4v5h5"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M20 20h-3"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2"/><circle cx="15.5" cy="15.5" r="1.2"/><circle cx="12" cy="12" r="1.2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.8 3 2.6 3.5 5.2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  down: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  hour: '<path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>', back: '<path d="M15 5l-7 7 7 7"/>', save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7M8 21v-7h8v7"/>',
  door: '<path d="M14 3H5v18h9M10 12h11M17 8l4 4-4 4"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', ticket: '<path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V4H3z"/><path d="M14 4v12"/>', up: '<path d="M12 20V6M6 11l6-6 6 6"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01"/>', imgic: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5L5 20"/>', bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>'
};
const I = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICP[n] || ''}</svg>`;

/* ---------- Sprachliche Abstufung nach Stufe ---------- */
const LV = {
  u: { name: 'Klasse 5–7', pred: ['Das schaffe ich sicher', 'Das schaffe ich wahrscheinlich', 'Das wird schwer', 'Das schaffe ich noch nicht'], res: ['Ganz geschafft', 'Größtenteils geschafft', 'Ein Teil geschafft', 'Noch nicht geschafft'], predQ: 'Was glaubst du: Wie gut klappt es heute?', resQ: 'Schau auf dein Ziel: Wie gut hast du es geschafft?', belegQ: 'Zeig, dass du es kannst:', stratQ: 'Was probierst du nächste Stunde aus?', lastQ: 'Hattest du dir letzte Stunde etwas vorgenommen?', cmp: { hi: 'Du hast mehr erwartet, als heute geklappt hat. Das ist okay, deine Strategie hilft beim nächsten Mal.', ok: 'Deine Vorhersage hat genau gepasst. Stark!', lo: 'Du warst besser, als du gedacht hast. Trau dir mehr zu!' }, starters: ['Ich habe gelernt, dass …', 'Mein Beweis: …', 'Zum Beispiel …', 'Das war schwer: …'],
    strat: ['Ich lese die Aufgabe zweimal und markiere das Wichtigste.', 'Ich schaue mir zuerst das Beispiel an.', 'Ich frage erst mein Nachbarkind, dann die Lehrkraft.', 'Ich mache zuerst die Pflichtaufgabe fertig.', 'Ich nutze die Hilfekarte oder die Satzanfänge.', 'Ich kontrolliere mit der Lösung und verbessere.'] },
  m: { name: 'Klasse 8–10', pred: ['Ich bin sicher, dass ich es schaffe', 'Ich schaffe es wahrscheinlich', 'Ich bin unsicher', 'Ich schaffe es eher nicht'], res: ['Kriterium vollständig erfüllt', 'Überwiegend erfüllt', 'Teilweise erfüllt', 'Noch nicht erfüllt'], predQ: 'Deine Vorhersage: Wie sicher erreichst du das Ziel?', resQ: 'Rückblick am Kriterium: Wie weit hast du es erfüllt?', belegQ: 'Beleg:', stratQ: 'Welche Strategie setzt du nächste Stunde ein?', lastQ: 'Deine Strategie aus der letzten Stunde (falls vorhanden):', cmp: { hi: 'Deine Vorhersage lag über dem Ergebnis. Die Strategie unten setzt genau dort an.', ok: 'Vorhersage und Ergebnis stimmen überein. Gute Selbsteinschätzung.', lo: 'Du hast mehr erreicht als vorhergesagt. Plane ruhig mutiger.' }, starters: ['Ich kann jetzt …, weil …', 'Ein Beispiel dafür ist …', 'Mir fehlt noch …'],
    strat: ['Ich teile die Aufgabe in kleine Schritte und hake sie ab.', 'Ich schaue mir Beispiel oder Muster an, bevor ich anfange.', 'Ich begründe jede Antwort mit „weil …“.', 'Ich vergleiche mein Ergebnis mit dem Erfolgskriterium.', 'Ich frage gezielt nach: Was genau verstehe ich nicht?', 'Ich lege das Handy weg und arbeite 10 Minuten am Stück.'] },
  o: { name: 'Klasse 11–13', pred: ['sehr sicher', 'eher sicher', 'eher unsicher', 'unsicher'], res: ['vollständig erreicht', 'überwiegend erreicht', 'teilweise erreicht', 'nicht erreicht'], predQ: 'Prognose: Wie sicher erreichst du das Ziel?', resQ: 'Abgleich mit dem Kriterium:', belegQ: 'Beleg:', stratQ: 'Strategie für die nächste Sitzung:', lastQ: 'Strategie aus der letzten Sitzung (optional):', cmp: { hi: 'Selbsteinschätzung lag über dem Ergebnis.', ok: 'Selbsteinschätzung war treffend.', lo: 'Selbsteinschätzung lag unter dem Ergebnis.' }, starters: [],
    strat: ['Ich plane die Zeit für jede Teilaufgabe vorab.', 'Ich erkläre den Gedankengang in eigenen Worten (laut oder schriftlich).', 'Ich belege jede Aussage mit Text-, Hör- oder Quellenbeleg.', 'Ich prüfe mein Ergebnis am Kriterium, bevor ich abgebe.', 'Ich formuliere eine Gegenposition und setze mich damit auseinander.', 'Ich notiere offene Fragen und kläre sie gezielt.'] }
};
const FB = [{ k: 'star', t: 'stark' }, { k: 'check', t: 'erreicht' }, { k: 'up', t: 'dranbleiben' }];

/* ---------- Beispielstunde (öffnet mitten in der Nutzung) ---------- */
const SAMPLE = { id: 'beispiel', titel: 'Instrumente erkennen', klasse: '6c', stufe: 'u', welt: 'wiese', maxZiele: 1,
  ziele: [
    { id: 'z1', ziel: 'Ich kann vier Instrumente am Klang erkennen.', kriterium: 'Mindestens 3 von 4 Hörbeispielen richtig zugeordnet', aufgaben: ['Hörquiz Runde 1 (A1)', 'Steckbrief Geige ausfüllen (A2)', 'Hörquiz Runde 2 (A3)'], beleg: 'Nenne ein Instrument, das du heute erkannt hast, und woran du es erkannt hast.' },
    { id: 'z2', ziel: 'Ich kann Instrumente ihren Familien zuordnen.', kriterium: '8 Instrumente richtig in Streicher, Holz, Blech, Schlagwerk sortiert', aufgaben: ['Sortierkarten legen (A1)', 'Tabelle ausfüllen (A2)', 'Partnerkontrolle (A3)', 'Zusatz: Rätsel (Z)'], beleg: 'Ordne Trompete, Cello und Flöte ihrer Familie zu.' },
    { id: 'z3', ziel: 'Ich kann erklären, wie ein Instrument den Ton erzeugt.', kriterium: 'Erklärung mit Fachwort (schwingen, Saite, Luftsäule, Fell)', aufgaben: ['Experiment Gummiband (A1)', 'Erklärtext mit Satzanfängen (A2)'], beleg: 'Erkläre in einem Satz, wie eine Gitarre klingt.' }
  ], strategien: null };

/* ---------- Gemeinsame Helfer ---------- */
const AMB = {
  riff: () => `<svg class="amb" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#fff" opacity=".55">${Array.from({ length: 22 }, (_, i) => `<circle class="bub" cx="${(i * 211) % 1600}" cy="880" r="${3 + (i % 4) * 2}" style="animation-delay:${(i % 8) * 0.9}s"/>`).join('')}</g></svg>`,
  sternbild: () => `<svg class="amb" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#fff">${Array.from({ length: 40 }, (_, i) => `<circle class="tw" cx="${(i * 389) % 1600}" cy="${(i * 151) % 700}" r="${1 + (i % 3) * 0.6}" style="animation-delay:${(i % 9) * 0.5}s"/>`).join('')}</g></svg>`,
  weltraum: () => `<svg class="amb" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#fff">${Array.from({ length: 26 }, (_, i) => `<circle class="tw" cx="${(i * 263) % 1600}" cy="${(i * 97) % 380}" r="${1 + (i % 3)}" style="animation-delay:${(i % 7) * 0.4}s"/>`).join('')}</g></svg>`
};
const scene = (w, small) => { const k = uid(4); const svg = w.scene.replace(/id="(\w+)"/g, 'id="$1' + k + '"').replace(/url\(#(\w+)\)/g, 'url(#$1' + k + ')'); return svg + `<div class="bgimg" style="background-image:url('bg/${w.id}${small ? '-s' : ''}.jpg')"></div>` + (!small && AMB[w.id] ? AMB[w.id]() : ''); };
const world = (id) => WORLDS.find((w) => w.id === id) || WORLDS[0];
function lum(hex) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function applyWorld(w) {
  const r = document.documentElement.style, c = w.c;
  r.setProperty('--bg', c.bg); r.setProperty('--ink', c.ink); r.setProperty('--card', c.card); r.setProperty('--acc', c.acc); r.setProperty('--acc2', c.acc2); r.setProperty('--soft', c.soft); r.setProperty('--deep', c.deep);
  r.setProperty('--onacc', lum(c.acc) > 0.4 ? '#111' : '#fff'); r.setProperty('--rad', w.rad + 'px');
  r.setProperty('--fd', `'${w.font.d}', system-ui, sans-serif`); r.setProperty('--fb', `'${w.font.b}', system-ui, sans-serif`);
  document.documentElement.style.colorScheme = w.dark ? 'dark' : 'light';
  $('meta[name=theme-color]').content = c.acc;
}
function initials(name) { const p = String(name || '').trim().split(/\s+/); return ((p[0] || '?')[0] + (p[1] ? p[1][0] : (p[0] || '?')[1] || '')).toUpperCase().replace(/[^A-ZÄÖÜ0-9]/g, '') || 'X'; }
/* Figur als SVG; prev = vorheriger Stand, damit nur Neues animiert wird */
const lastFig = new Map();
function figSVG(w, seed, p, name, key) {
  const inner = w.draw(rng(seed + w.id), Math.max(0, Math.min(1, p)), { initials: initials(name) });
  return `<svg class="fig${p >= 1 ? ' full' : ''}" viewBox="0 0 200 240" role="img" aria-label="${esc(w.w.fig)}: ${Math.round(p * 100)} Prozent"><g class="body">${inner}</g></svg>`;
}
/* Nach dem Einsetzen: Elemente markieren, die im vorherigen Stand fehlten */
function markNew(container, key, p) {
  const g = $('svg.fig .body', container); if (!g) return;
  const prev = lastFig.get(key); const kids = [...g.children]; const sigs = kids.map((k) => k.outerHTML);
  if (prev && p > prev.p) {
    const old = new Set(prev.sigs); kids.forEach((k, i) => { if (!old.has(sigs[i])) k.classList.add('new'); });
    const svg = $('svg.fig', container); svg.classList.remove('grown'); void svg.getBoundingClientRect(); svg.classList.add('grown');
  }
  lastFig.set(key, { p, sigs });
}
function burst(el, w, big) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let box = el.querySelector('.parts'); if (!box) { box = document.createElement('div'); box.className = 'parts'; el.appendChild(box); }
  const shapes = { wiese: 'sq', riff: '', weltraum: 'st', sternbild: 'st', graffiti: '', mischpult: 'sq', ritter: 'st', gipfel: 'sq', skyline: 'sq' };
  const n = big ? 26 : 12;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'); const a = Math.random() * Math.PI * 2, d = (big ? 90 : 55) + Math.random() * 60;
    s.className = shapes[w.id] || ''; s.style.background = w.parts[i % w.parts.length];
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d - 30 + 'px'); s.style.setProperty('--rot', Math.random() * 360 + 'deg');
    s.style.animationDelay = Math.random() * 0.12 + 's'; box.appendChild(s); setTimeout(() => s.remove(), 1200);
  }
}
function floatWord(el, txt) { $$('.floatword', el).forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'floatword'; d.textContent = txt; el.appendChild(d); setTimeout(() => d.remove(), 1900); }
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function banner(msg) { const b = $('#pban'); b.textContent = msg; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 1800); }
let actx;
function chime(kind) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'end' ? [784, 659, 523, 784] : kind === 'full' ? [523, 659, 784, 1046] : [660, 880];
    notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, actx.currentTime + i * 0.14); g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + i * 0.14 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + i * 0.14 + 0.5); o.connect(g).connect(actx.destination); o.start(actx.currentTime + i * 0.14); o.stop(actx.currentTime + i * 0.14 + 0.55); });
  } catch (e) {}
}
const vib = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
const mmss = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function download(name, text, type) {
  const blob = new Blob([text], { type }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
}
async function copyText(t) { try { await navigator.clipboard.writeText(t); toast('Kopiert'); } catch (e) { toast('Kopieren nicht möglich'); } }

/* ---------- Netz (PeerJS oder lokal per BroadcastChannel) ---------- */
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] };
const PID = (code) => 'lernwachstum-' + code.toLowerCase();
function Host(code, onMsg, onStatus) {
  const conns = new Map(); let bc = null, peer = null, tries = 0;
  const api = { send(sid, msg) { if (bc) bc.postMessage({ to: sid, msg }); else { const c = conns.get(sid); if (c && c.open) try { c.send(msg); } catch (e) {} } }, online: (sid) => bc ? true : !!(conns.get(sid) && conns.get(sid).open), stop() { try { bc && bc.close(); peer && peer.destroy(); } catch (e) {} } };
  if (LOCAL || !window.Peer) { bc = new BroadcastChannel('lw-' + code); bc.onmessage = (e) => { const d = e.data; if (d && d.to === 'host') onMsg(d.from, d.msg); }; setTimeout(() => onStatus('ok'), 0); return api; }
  function start() {
    peer = new window.Peer(PID(code), { config: ICE, debug: 0 });
    peer.on('open', () => { tries = 0; onStatus('ok'); });
    peer.on('connection', (c) => {
      let sid = null;
      c.on('data', (m) => { if (!m || typeof m !== 'object') return; if (m.sid && typeof m.sid === 'string') { sid = m.sid.slice(0, 20); conns.set(sid, c); } if (sid) onMsg(sid, m); });
      c.on('close', () => { if (sid && conns.get(sid) === c) { conns.delete(sid); onMsg(sid, { t: '_off' }); } });
      c.on('error', () => {});
    });
    peer.on('disconnected', () => { onStatus('reconnect'); setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 1500); });
    peer.on('error', (e) => {
      if (e.type === 'unavailable-id') { tries++; onStatus('wait'); try { peer.destroy(); } catch (x) {} setTimeout(start, Math.min(15000, 3000 + tries * 1000)); }
      else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { onStatus('reconnect'); setTimeout(() => { try { peer.destroyed ? start() : peer.reconnect(); } catch (x) {} }, 3000); }
    });
  }
  start(); return api;
}
function Client(code, sid, onMsg, onStatus) {
  let bc = null, peer = null, conn = null, alive = true, timer = null;
  const api = { send(m) { m.sid = sid; if (bc) bc.postMessage({ to: 'host', from: sid, msg: m }); else if (conn && conn.open) try { conn.send(m); } catch (e) {} }, open: () => bc ? true : !!(conn && conn.open), stop() { alive = false; clearTimeout(timer); try { bc && bc.close(); peer && peer.destroy(); } catch (e) {} } };
  if (LOCAL || !window.Peer) { bc = new BroadcastChannel('lw-' + code); bc.onmessage = (e) => { const d = e.data; if (d && d.to === sid) onMsg(d.msg); }; setTimeout(() => { onStatus('ok'); onMsg({ t: '_open' }); }, 0); return api; }
  function connect() {
    if (!alive) return; clearTimeout(timer);
    if (!peer || peer.destroyed) { peer = new window.Peer({ config: ICE, debug: 0 }); peer.on('open', dial); peer.on('error', (e) => { onStatus('off'); if (e.type === 'peer-unavailable' || e.type === 'network' || e.type === 'server-error') timer = setTimeout(retry, 3000); }); peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} }); }
    else dial();
  }
  function dial() {
    if (conn && conn.open) return;
    conn = peer.connect(PID(code), { reliable: true });
    conn.on('open', () => { onStatus('ok'); onMsg({ t: '_open' }); });
    conn.on('data', (m) => onMsg(m));
    conn.on('close', () => { onStatus('off'); timer = setTimeout(retry, 2500); });
    conn.on('error', () => { onStatus('off'); });
    setTimeout(() => { if (conn && !conn.open) { onStatus('off'); retry(); } }, 9000);
  }
  function retry() { clearTimeout(timer); if (conn && conn.open) return; if (peer && !peer.destroyed && !peer.disconnected) dial(); else { try { peer && peer.destroy(); } catch (e) {} peer = null; connect(); } }
  connect(); return api;
}

/* =====================================================================
   LEHRKRAFT
   ===================================================================== */
let L = null;          // aktuelle Stunde (Planung)
let S = null;          // laufende Sitzung
let host = null, netState = 'wait', view = 'setup', dockAway = false, sheet = null, spotSid = null, demoT = null, tick = null;
const lib = () => LS.get('lw.lib', []);
function normLesson(j) {
  const g = (o, ...k) => { for (const x of k) if (o && o[x] != null) return o[x]; };
  const st = String(g(j, 'stufe', 'level') || 'u').toLowerCase();
  const out = { id: j.id || uid(6), titel: String(g(j, 'titel', 'title', 'thema') || 'Neue Stunde').slice(0, 120), klasse: String(g(j, 'klasse', 'gruppe', 'class') || '').slice(0, 30),
    stufe: st.startsWith('o') ? 'o' : st.startsWith('m') ? 'm' : 'u', welt: WORLDS.some((w) => w.id === g(j, 'welt', 'world')) ? g(j, 'welt', 'world') : 'wiese', maxZiele: Math.max(1, Math.min(3, +g(j, 'maxZiele', 'maxGoals') || 1)),
    ziele: (g(j, 'ziele', 'goals') || []).slice(0, 6).map((z, i) => ({ id: z.id || 'z' + (i + 1) + uid(3), ziel: String(g(z, 'ziel', 'goal', 'text') || '').slice(0, 200), kriterium: String(g(z, 'kriterium', 'criterion', 'erfolgskriterium') || '').slice(0, 200), aufgaben: (g(z, 'aufgaben', 'tasks') || []).map((a) => String(a).slice(0, 140)).filter(Boolean).slice(0, 12), beleg: String(g(z, 'beleg', 'evidence', 'belegfrage') || '').slice(0, 240) })),
    strategien: Array.isArray(g(j, 'strategien', 'strategies')) ? g(j, 'strategien', 'strategies').map(String).filter(Boolean).slice(0, 10) : null };
  if (!out.ziele.length) out.ziele.push({ id: 'z1' + uid(3), ziel: '', kriterium: '', aufgaben: [''], beleg: '' });
  return out;
}
const strategies = (l) => (l.strategien && l.strategien.length ? l.strategien : LV[l.stufe].strat);
function saveSess() { if (S) LS.set('lw.sess', S); }
let saveT; const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(saveSess, 300); };
function bootTeacher() {
  const saved = LS.get('lw.sess', null);
  L = normLesson(LS.get('lw.draft', null) || SAMPLE);
  if (saved && saved.code && saved.lesson && saved.phase !== 'setup') {
    S = saved; L = normLesson(S.lesson); for (const s of Object.values(S.students)) s.on = false; startHost(); view = 'board';
  }
  render();
  setInterval(timerTick, 250);
}
function render() {
  applyWorld(world(view === 'setup' || !S ? L.welt : S.lesson.welt));
  if (view === 'setup') renderSetup(); else if (view === 'board') renderBoard(); else renderReview();
}

/* ---------- Planung ---------- */
function renderSetup() {
  const w = world(L.welt);
  const rec = (x) => x.stufen.includes(L.stufe);
  const wcards = [...WORLDS].sort((a, b) => rec(b) - rec(a)).map((x) => `<button class="wcard" data-w="${x.id}" aria-pressed="${x.id === L.welt}">
      <div class="wprev"><div class="bgs" aria-hidden="true">${scene(x, true)}</div><div class="figs" aria-hidden="true">${[0, 0.34, 0.67, 1].map((p, i) => `<svg viewBox="0 0 200 240">${x.draw(rng('prev' + i + x.id), p, { initials: 'LW' })}</svg>`).join('')}</div></div>
      <div class="wname">${esc(x.name)}<small>${rec(x) ? 'passt zur Stufe' : x.stufen.map((s) => ({ u: '5–7', m: '8–10', o: '11–13' }[s])).join(', ')}</small></div></button>`).join('');
  const goals = L.ziele.map((z, i) => `<div class="goal" data-i="${i}">
      <div class="gh"><span class="num">${i + 1}</span><label class="f grow" for="zt${i}" style="margin:0">Ziel ${i + 1} (Ich kann …)</label>${L.ziele.length > 1 ? `<button class="iconbtn" data-act="delgoal" data-i="${i}" aria-label="Ziel ${i + 1} entfernen">${I('trash')}</button>` : ''}</div>
      <input type="text" id="zt${i}" data-k="ziel" value="${esc(z.ziel)}" placeholder="Ich kann …">
      <label class="f" for="zk${i}">Erfolgskriterium <span class="hint">woran man es erkennt</span></label><input type="text" id="zk${i}" data-k="kriterium" value="${esc(z.kriterium)}">
      <label class="f" for="za${i}">Aufgaben <span class="hint">eine pro Zeile, jede lässt die Figur wachsen</span></label><textarea id="za${i}" data-k="aufgaben" rows="3">${esc(z.aufgaben.join('\n'))}</textarea>
      <label class="f" for="zb${i}">Belegfrage fürs Exit-Ticket</label><input type="text" id="zb${i}" data-k="beleg" value="${esc(z.beleg)}"></div>`).join('');
  const lb = lib();
  $('#app').innerHTML = `<main id="setup" class="screen">
    <div class="top"><div class="brand">${logo()}Lernwachstum</div><span class="hint">Stunde planen</span><span class="grow"></span>
      ${S ? `<button class="btn sec" data-act="toboard">${I('back')}Zur laufenden Stunde</button>` : ''}
      <button class="btn big" data-act="start">${I('qr')}Stunde starten</button></div>
    <div class="sgrid">
      <section class="card" aria-labelledby="h-plan">
        <h2 id="h-plan">Planung</h2>
        <label class="f" for="ti">Thema der Stunde</label><input type="text" id="ti" data-l="titel" value="${esc(L.titel)}">
        <div class="row"><div class="grow"><label class="f" for="kl">Lerngruppe</label><input type="text" id="kl" data-l="klasse" value="${esc(L.klasse)}" placeholder="z. B. 9c"></div>
          <div><label class="f" for="mz">Ziele pro SuS</label><select id="mz" data-l="maxZiele">${[1, 2, 3].map((n) => `<option ${+L.maxZiele === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
        <span class="f" id="stl">Stufe <span class="hint">steuert Sprache und Strategien</span></span>
        <div class="row" role="group" aria-labelledby="stl">${['u', 'm', 'o'].map((s) => `<button class="chip" data-stufe="${s}" aria-pressed="${L.stufe === s}">${LV[s].name}</button>`).join('')}</div>
        <h3 style="margin-top:22px">Ziele und Aufgaben</h3>
        <div id="goals">${goals}</div>
        <button class="btn sec" data-act="addgoal">${I('plus')}Ziel hinzufügen</button>
        <details class="imp" style="margin-top:18px"><summary>Strategie-Auswahl anpassen (${strategies(L).length})</summary>
          <label class="f" for="strat">Eine Strategie pro Zeile <span class="hint">leer lassen = Standard für ${LV[L.stufe].name}</span></label><textarea id="strat" rows="6" placeholder="${esc(LV[L.stufe].strat.join('\n'))}">${esc((L.strategien || []).join('\n'))}</textarea></details>
      </section>
      <div>
        <section class="card" aria-labelledby="h-welt"><h2 id="h-welt">Bildwelt</h2><p class="hint">${esc(w.name)}: ${esc(w.kurz)}. Jedes Kind bekommt eine eigene Variante.</p>
          <div class="worlds">${wcards}</div>
          <div class="row" style="margin-top:12px"><label class="btn sec" for="bgup">${I('imgic')}Eigenes Hintergrundbild</label><input type="file" id="bgup" accept="image/*" class="sr">${LS.get('lw.bg.' + L.welt, null) ? `<button class="btn ghost" data-act="bgdel">Bild entfernen</button>` : ''}</div>
        </section>
        <section class="card" style="margin-top:18px" aria-labelledby="h-imp"><h2 id="h-imp">Planung übernehmen</h2>
          <details class="imp"><summary>Aus Claude einfügen (JSON)</summary><label class="f" for="imp">Text aus der Promptkartei hier einfügen</label><textarea id="imp" rows="5" placeholder='{"titel":"…","ziele":[…]}'></textarea><button class="btn" data-act="import" style="margin-top:8px">Übernehmen</button></details>
          <div class="row" style="margin-top:10px"><button class="btn sec" data-act="savelib">${I('save')}Stunde speichern</button><button class="btn sec" data-act="export">${I('down')}Als Datei</button><label class="btn sec" for="fup">Datei laden</label><input type="file" id="fup" accept=".json,application/json" class="sr"></div>
          ${lb.length ? `<div class="lib"><h3 style="margin-top:16px">Gespeicherte Stunden</h3><ul>${lb.map((x, i) => `<li><span class="grow"><b>${esc(x.titel)}</b> <span class="hint">${esc(x.klasse)} · ${esc(world(x.welt).name)}</span></span><button class="btn sec" data-act="loadlib" data-i="${i}">Laden</button><button class="iconbtn" data-act="dellib" data-i="${i}" aria-label="${esc(x.titel)} löschen">${I('trash')}</button></li>`).join('')}</ul></div>` : ''}
        </section>
        <p class="hint" style="margin-top:14px">Datenschutz: SuS nutzen nur Pseudonyme. Alle Eingaben laufen direkt auf dieses Gerät und bleiben nur hier gespeichert, bis du die Stunde löschst.</p>
      </div>
    </div></main>`;
  bindSetup();
}
function logo() { return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="var(--acc)"/><path d="M20 32V17" stroke="var(--onacc)" stroke-width="3" stroke-linecap="round"/><path d="M20 22c-6 0-9-4-9-9 5 0 9 3 9 9zM20 19c0-6 4-9 9-9 0 6-4 9-9 9z" fill="var(--onacc)"/></svg>`; }
function readSetup() {
  $$('[data-l]').forEach((el) => { L[el.dataset.l] = el.dataset.l === 'maxZiele' ? +el.value : el.value; });
  $$('#goals .goal').forEach((g) => { const z = L.ziele[+g.dataset.i]; $$('[data-k]', g).forEach((el) => { z[el.dataset.k] = el.dataset.k === 'aufgaben' ? el.value.split('\n').map((s) => s.trim()).filter(Boolean) : el.value.trim(); }); });
  const st = $('#strat'); if (st) { const v = st.value.split('\n').map((s) => s.trim()).filter(Boolean); L.strategien = v.length ? v : null; }
  LS.set('lw.draft', L);
}
function bindSetup() {
  const root = $('#setup');
  root.addEventListener('input', () => readSetup());
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.w) { readSetup(); L.welt = b.dataset.w; LS.set('lw.draft', L); render(); return; }
    if (b.dataset.stufe) { readSetup(); L.stufe = b.dataset.stufe; LS.set('lw.draft', L); render(); return; }
    const a = b.dataset.act; if (!a) return; readSetup();
    if (a === 'addgoal') { L.ziele.push({ id: 'z' + uid(4), ziel: '', kriterium: '', aufgaben: [], beleg: '' }); render(); setTimeout(() => $('#zt' + (L.ziele.length - 1)).focus(), 50); }
    if (a === 'delgoal') { L.ziele.splice(+b.dataset.i, 1); render(); }
    if (a === 'import') { try { const j = JSON.parse(extractJSON($('#imp').value)); L = normLesson(j); LS.set('lw.draft', L); render(); toast('Planung übernommen'); } catch (x) { toast('Das war kein gültiger Planungstext'); } }
    if (a === 'savelib') { const l = lib(); const i = l.findIndex((x) => x.id === L.id); if (i > -1) l[i] = L; else l.unshift(L); LS.set('lw.lib', l.slice(0, 40)); toast('Gespeichert'); render(); }
    if (a === 'loadlib') { L = normLesson(lib()[+b.dataset.i]); LS.set('lw.draft', L); render(); toast('Stunde geladen'); }
    if (a === 'dellib') { const l = lib(); l.splice(+b.dataset.i, 1); LS.set('lw.lib', l); render(); }
    if (a === 'export') download(`Lernwachstum_${(L.klasse || '').replace(/\W/g, '')}_${L.titel.replace(/[^\wäöüÄÖÜß-]+/g, '_').slice(0, 40)}.json`, JSON.stringify(L, null, 2), 'application/json');
    if (a === 'bgdel') { LS.del('lw.bg.' + L.welt); render(); }
    if (a === 'toboard') { view = 'board'; render(); }
    if (a === 'start') startLesson();
  });
  $('#fup').addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { L = normLesson(JSON.parse(await f.text())); LS.set('lw.draft', L); render(); toast('Stunde geladen'); } catch (x) { toast('Datei nicht lesbar'); } });
  $('#bgup').addEventListener('change', (e) => { const f = e.target.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 1600 / img.width); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); if (LS.set('lw.bg.' + L.welt, c.toDataURL('image/jpeg', 0.78))) toast('Hintergrund gespeichert'); else toast('Bild zu groß für den Speicher'); render(); }; img.src = URL.createObjectURL(f); });
}
function extractJSON(t) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); return a > -1 && b > a ? t.slice(a, b + 1) : t; }
function startLesson() {
  const bad = L.ziele.filter((z) => !z.ziel || !z.aufgaben.length);
  if (bad.length) { toast('Jedes Ziel braucht einen Text und mindestens eine Aufgabe'); return; }
  if (S && !confirmInline('Die laufende Stunde wird beendet. Ihre Daten sind dann gelöscht.')) return;
  stopHost();
  S = { code: newCode(), lesson: JSON.parse(JSON.stringify(L)), phase: 'join', mode: 'self', names: false, students: {}, log: [], timer: { dur: 600, left: 600, run: false, end: 0 }, started: now() };
  saveSess(); startHost(); view = 'board'; render(); banner(world(L.welt).w.place);
}
let pendingConfirm = null;
function confirmInline(msg) { if (pendingConfirm === msg) { pendingConfirm = null; return true; } pendingConfirm = msg; toast(msg + ' Zum Bestätigen noch einmal tippen.'); setTimeout(() => { if (pendingConfirm === msg) pendingConfirm = null; }, 5000); return false; }

/* ---------- Sitzung: Nachrichten ---------- */
function startHost() {
  const h = host = Host(S.code, (sid, m) => { if (host === h) onStudentMsg(sid, m); }, (st) => { if (host !== h) return; netState = st; const el = $('#net'); if (el) el.innerHTML = netLabel(); });
}
/* Verbundene Geräte löschen ihr Pseudonym. Erst danach trennen, sonst geht die Nachricht verloren. */
function stopHost() {
  if (!host) return; const h = host; host = null;
  new Set([...Object.keys(S ? S.students : {}), ...peekers]).forEach((sid) => h.send(sid, { t: 'over' }));
  peekers.clear(); setTimeout(() => h.stop(), 1500);
}
const netLabel = () => ({ ok: `${I('wifi')}<span>Verbunden</span>`, wait: `${I('wifi')}<span>Verbindung startet …</span>`, reconnect: `${I('wifi')}<span>Verbindung wird erneuert …</span>` }[netState] || '');
const totalTasks = (st) => st.goals.reduce((n, g) => n + ((S.lesson.ziele.find((z) => z.id === g) || { aufgaben: [] }).aufgaben.length), 0);
const doneTasks = (st) => Object.entries(st.claims).filter(([k, c]) => c.st === 'ok' && st.goals.includes(k.split(':')[0])).length;
const prog = (st) => { const t = totalTasks(st); return t ? doneTasks(st) / t : 0; };
function uniqueName(name, sid) {
  let n = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 18) || 'Gast'; const taken = (x) => Object.values(S.students).some((s) => s.sid !== sid && s.name.toLowerCase() === x.toLowerCase());
  let k = 2, base = n; while (taken(n)) n = base + ' ' + k++; return n;
}
function onStudentMsg(sid, m) {
  if (!S) return; let st = S.students[sid]; const w = world(S.lesson.welt);
  if (m.t === '_off') { if (st) { st.on = false; refreshCell(sid); } return; }
  if (m.t === 'peek') { peekers.add(sid); host.send(sid, info()); return; }
  if (m.t === 'hello') {
    if (!st) host.send(sid, info());
    if (!st) { if (Object.keys(S.students).length >= 60) return; st = S.students[sid] = { sid, name: uniqueName(m.name, sid), goals: [], pred: 0, last: '', claims: {}, exit: null, fb: null, notice: '', joined: now(), on: true, bot: !!m.bot }; }
    else if (m.name && m.name !== st.name) st.name = uniqueName(m.name, sid);
    st.on = true; push(sid); saveSoon(); renderBoardPart(); return;
  }
  if (!st) { host.send(sid, { t: 'who' }); return; }
  st.on = true;
  if (m.t === 'goals' && S.phase !== 'done') {
    const ids = (m.goals || []).filter((g) => S.lesson.ziele.some((z) => z.id === g)).slice(0, S.lesson.maxZiele);
    if (ids.length) { st.goals = ids; st.pred = Math.max(1, Math.min(4, +m.pred || 0)) || 0; st.last = String(m.last || '').slice(0, 200); }
  }
  if (m.t === 'task' && typeof m.key === 'string' && S.phase !== 'done') {
    const [gid, ti] = m.key.split(':'); const z = S.lesson.ziele.find((x) => x.id === gid);
    if (z && st.goals.includes(gid) && +ti >= 0 && +ti < z.aufgaben.length) {
      const before = prog(st);
      if (m.done) { if (!st.claims[m.key]) { st.claims[m.key] = { st: S.mode === 'self' ? 'ok' : 'pend', t: now(), chk: false }; S.log.push({ sid, key: m.key, t: now() }); st.notice = ''; } }
      else if (st.claims[m.key] && !st.claims[m.key].chk) delete st.claims[m.key];
      afterGrowth(sid, before);
    }
  }
  if (m.t === 'exit' && S.phase === 'exit' && !st.exit) {
    const ans = {}; for (const g of st.goals) ans[g] = { beleg: String((m.ans && m.ans[g] && m.ans[g].beleg) || '').slice(0, 1200), res: Math.max(1, Math.min(4, +(m.ans && m.ans[g] && m.ans[g].res) || 0)) || 0 };
    st.exit = { ans, strat: String(m.strat || '').slice(0, 200), t: now() };
    toast(`${S.names ? st.name : 'Ein Ticket'} ist angekommen`);
  }
  push(sid); saveSoon(); renderBoardPart(sid);
}
function afterGrowth(sid, before) {
  const st = S.students[sid], after = prog(st); const cell = $(`.cell[data-sid="${sid}"]`); const w = world(S.lesson.welt);
  if (after > before && cell) { setTimeout(() => { burst(cell, w, after >= 1); if (after >= 1) chime('full'); }, 60); }
}
let bgSmall = { id: null, url: null }; const peekers = new Set();
function info() { const id = S.lesson.welt, big = LS.get('lw.bg.' + id, null); if (bgSmall.id !== id + (big ? big.length : 0)) { bgSmall = { id: id + (big ? big.length : 0), url: null }; if (big) { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 640 / img.width); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); bgSmall.url = c.toDataURL('image/jpeg', 0.7); new Set([...Object.keys(S.students), ...peekers]).forEach((x) => host.send(x, { t: 'info', welt: id, bg: bgSmall.url })); }; img.src = big; } } return { t: 'info', welt: id, bg: bgSmall.url }; }
function pubLesson() { const l = S.lesson; return { titel: l.titel, klasse: l.klasse, stufe: l.stufe, welt: l.welt, maxZiele: l.maxZiele, ziele: l.ziele, strategien: strategies(l) }; }
function push(sid) {
  const st = S.students[sid]; if (!st || st.bot) return;
  host.send(sid, { t: 'state', lesson: pubLesson(), phase: S.phase, mode: S.mode, timer: { left: timerLeft(), run: S.timer.run }, me: { name: st.name, goals: st.goals, pred: st.pred, last: st.last, claims: st.claims, exit: st.exit, fb: st.fb, notice: st.notice } });
}
const pushAll = () => Object.keys(S.students).forEach(push);

/* ---------- Board ---------- */
function renderBoard() {
  const w = world(S.lesson.welt); const bg = LS.get('lw.bg.' + w.id, null);
  $('#app').innerHTML = `<div id="board">
    <div id="scene" ${bg ? `class="img" style="background-image:url('${bg.replace(/'/g, '')}')"` : ''} aria-hidden="true">${bg ? '' : scene(w)}</div>
    <div class="bhead"><div class="btitle"><h1>${esc(S.lesson.titel)}</h1><div class="ph" id="phase"></div></div>
      <div class="timer" id="timer" role="timer" aria-live="off"><div class="lbl">Timer</div><div class="t" id="tt">${mmss(timerLeft())}</div></div></div>
    <div id="figs" aria-label="${esc(w.w.place)}"></div>
    <div id="empty" class="hide">${esc(w.w.wait)}</div>
    <div id="qrcard"></div>
    <nav class="dock ${dockAway ? 'away' : ''}" id="dock" aria-label="Lehrkraft-Pult"></nav>
    <button class="iconbtn ${dockAway ? '' : 'hide'}" id="dockShow" aria-label="Pult einblenden">${I('gear')}</button>
    <aside class="sheet" id="sheet" aria-hidden="true"><header><h2 id="shh"></h2><button class="iconbtn" data-act="closesheet" aria-label="Schließen">${I('x')}</button></header><div class="sb" id="shb"></div></aside>
  </div>`;
  renderBoardPart(); bindBoard();
}
function phaseText() { return { join: 'Ankommen: Ziel wählen', work: 'Arbeitsphase', exit: 'Exit-Ticket ist offen', done: 'Abgabe beendet' }[S.phase]; }
function renderBoardPart(changedSid) {
  if (view !== 'board' || !$('#board')) { if (view === 'review') { const r = $('#rvnew'); if (r) r.classList.remove('hide'); } return; }
  const w = world(S.lesson.welt); const list = Object.values(S.students).sort((a, b) => a.joined - b.joined);
  $('#phase').textContent = `${S.lesson.klasse ? S.lesson.klasse + ' · ' : ''}${phaseText()} · ${S.mode === 'self' ? 'Selbstmeldung' : 'Lehrkraft bestätigt'}`;
  const figs = $('#figs'); fitGrid(figs, list.length);
  const have = new Set($$('.cell', figs).map((c) => c.dataset.sid));
  list.forEach((st) => { if (!have.has(st.sid)) { const d = document.createElement('div'); d.className = 'cell'; d.dataset.sid = st.sid; figs.appendChild(d); } });
  $$('.cell', figs).forEach((c) => { if (!S.students[c.dataset.sid]) c.remove(); });
  list.forEach((st) => { if (!changedSid || changedSid === st.sid || !$(`.cell[data-sid="${st.sid}"] svg`)) drawCell(st); });
  $('#empty').classList.toggle('hide', list.length > 0);
  renderQR(); renderDock(); fitGrid(figs, list.length);
  if (sheet) renderSheet();
}
function fitGrid(figs, n) {
  const dk = $('#dock'), bd = $('#board'); if (dk && bd) bd.style.setProperty('--dockh', (dockAway ? 0 : dk.offsetHeight) + 'px');
  n = Math.max(1, n); const W = figs.clientWidth - 48, H = figs.clientHeight; let best = { c: 1, w: 0 };
  for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c); const w = Math.min(W / c - 10, ((H / r) - 4) * 0.8, 260); if (w > best.w) best = { c, w }; }
  figs.style.gridTemplateColumns = `repeat(${best.c}, ${Math.floor(best.w)}px)`;
  const R = Math.ceil(n / best.c); figs.querySelectorAll('.cell').forEach((c, i) => { const r = Math.floor(i / best.c); c.style.setProperty('--sc', R > 1 ? (0.78 + 0.22 * r / (R - 1)).toFixed(3) : 1); });
}
addEventListener('resize', () => { const f = $('#figs'); if (f && S) fitGrid(f, Object.keys(S.students).length); });
function drawCell(st) {
  const w = world(S.lesson.welt), c = $(`.cell[data-sid="${st.sid}"]`); if (!c) return; const p = prog(st);
  const pend = Object.values(st.claims).some((x) => x.st === 'pend');
  c.classList.toggle('wait', !st.goals.length); c.classList.toggle('off', !st.on && !st.bot);
  const label = `${S.names ? st.name : w.w.fig}, ${Math.round(p * 100)} Prozent${st.exit ? ', Ticket abgegeben' : ''}`;
  c.innerHTML = `<button data-open="${st.sid}" aria-label="${esc(label)}">${figSVG(w, st.sid, p, st.name, st.sid)}</button>${S.names ? `<span class="nm">${esc(st.name)}</span>` : ''}${st.exit ? `<span class="badge" title="Ticket abgegeben">${I('ticket')}</span>` : pend ? `<span class="badge" title="wartet auf Bestätigung">${I('hour')}</span>` : ''}`;
  markNew(c, st.sid, p);
  if (spotSid === st.sid) c.classList.add('spot');
}
function refreshCell(sid) { const st = S.students[sid]; if (st && view === 'board') drawCell(st); }
function joinURL() { return location.origin + location.pathname + '?join=' + S.code + '&w=' + S.lesson.welt + (LOCAL ? '&local=1' : ''); }
function renderQR() {
  const q = $('#qrcard'); if (!q) return; const big = S.phase === 'join' && !S.qrSmall; const hidden = S.phase === 'done' || !!S.qrHidden;
  q.className = big ? 'big' : 'small'; q.classList.toggle('hide', hidden);
  const key = S.code + big; if (q.dataset.k === key) { const c = $('.count', q); if (c) c.textContent = Object.keys(S.students).length + ' dabei'; return; }
  q.dataset.k = key; let svg = '';
  try { const qr = qrcode(0, 'M'); qr.addData(joinURL()); qr.make(); svg = qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }); } catch (e) { svg = ''; }
  q.innerHTML = `<div class="qr" role="img" aria-label="QR-Code zum Beitreten">${svg}</div><div class="qtxt"><h2>${esc(world(S.lesson.welt).w.join)}</h2><p>QR-Code scannen oder Adresse öffnen und den Code eingeben:</p><div class="code">${S.code}</div><p class="url">${esc(joinURL())}</p><div class="count">${Object.keys(S.students).length} dabei</div><div class="row" style="margin-top:10px"><button class="btn" data-act="phase" data-v="work">${I('play')}Los geht's</button><button class="btn sec" data-act="qrsmall">QR verkleinern</button></div></div>`;
}
function renderDock() {
  const d = $('#dock'); if (!d) return; const pend = pendingList().length;
  const ph = [['join', 'Ankommen'], ['work', 'Arbeiten'], ['exit', 'Exit-Ticket'], ['done', 'Ende']];
  const presets = [1, 3, 5, 10, 15, 20];
  d.innerHTML = `<div class="seg" role="group" aria-label="Phase">${ph.map(([k, t]) => `<button data-act="phase" data-v="${k}" aria-pressed="${S.phase === k}">${t}</button>`).join('')}</div>
    <div class="seg" role="group" aria-label="Fortschritt"><button data-act="mode" data-v="self" aria-pressed="${S.mode === 'self'}">${I('users')}SuS melden</button><button data-act="mode" data-v="confirm" aria-pressed="${S.mode === 'confirm'}">${I('check')}Ich bestätige</button></div>
    <button class="btn sec" data-act="sheet" data-v="check">${I('dice')}Stichprobe${pend ? ` <span class="cnt" aria-label="${pend} offen">${pend}</span>` : ''}</button>
    <div class="seg" role="group" aria-label="Timer"><button data-act="tplay" aria-label="${S.timer.run ? 'Timer pausieren' : 'Timer starten'}">${I(S.timer.run ? 'pause' : 'play')}</button><select aria-label="Timerdauer" data-act="tset" style="border:0;min-height:44px;width:auto;background:transparent;font-weight:700">${presets.map((m) => `<option value="${m * 60}" ${S.timer.dur === m * 60 ? 'selected' : ''}>${m} min</option>`).join('')}<option value="custom">eigene …</option></select><button data-act="treset" aria-label="Timer zurücksetzen">${I('reset')}</button></div>
    <button class="iconbtn" data-act="names" aria-pressed="${S.names}" aria-label="${S.names ? 'Pseudonyme ausblenden' : 'Pseudonyme einblenden'}">${I(S.names ? 'eye' : 'eyeoff')}</button>
    <button class="iconbtn" data-act="qr" aria-label="QR-Code ${S.qrHidden ? 'zeigen' : 'ausblenden'}">${I('qr')}</button>
    <span class="grow"></span><span class="hint row" id="net" style="gap:4px">${netLabel()}</span>
    <button class="btn sec" data-act="review">${I('chart')}Auswertung</button>
    <button class="iconbtn" data-act="more" aria-label="Mehr">${I('gear')}</button>
    <button class="iconbtn" data-act="hidedock" aria-label="Pult ausblenden">${I('expand')}</button>`;
}
function setPhase(v) {
  if (S.phase === v) return; S.phase = v; const w = world(S.lesson.welt);
  if (v === 'work') { S.qrSmall = true; banner('Los geht’s!'); }
  if (v === 'exit') { banner(w.w.exit + ' – Ticket ist offen'); chime('tick'); }
  if (v === 'done') { banner('Abgabe beendet'); }
  if (v === 'join') S.qrSmall = false;
  pushAll(); saveSess(); renderBoardPart(); if (v === 'done' && demoT) { clearInterval(demoT); demoT = null; }
}
function bindBoard() {
  const b = $('#board');
  b.addEventListener('click', (e) => {
    const op = e.target.closest('[data-open]'); if (op) { openSheet('stud', op.dataset.open); return; }
    const t = e.target.closest('button'); if (!t) return; const a = t.dataset.act, v = t.dataset.v; if (!a) { if (t.id === 'dockShow') { dockAway = false; renderBoard(); } return; }
    if (a === 'phase') setPhase(v);
    if (a === 'mode') { S.mode = v; if (v === 'self') for (const st of Object.values(S.students)) for (const c of Object.values(st.claims)) if (c.st === 'pend') c.st = 'ok'; toast(v === 'self' ? 'SuS melden selbst, du prüfst stichprobenartig' : 'Neue Meldungen warten auf deine Bestätigung'); pushAll(); saveSess(); renderBoardPart(); }
    if (a === 'names') { S.names = !S.names; saveSess(); renderBoardPart(); }
    if (a === 'qr') { S.qrHidden = !S.qrHidden; saveSess(); renderQR(); renderDock(); }
    if (a === 'qrsmall') { S.qrSmall = true; renderQR(); }
    if (a === 'tplay') { unlockAudio(); if (S.timer.run) { S.timer.left = timerLeft(); S.timer.run = false; } else { if (timerLeft() <= 0) S.timer.left = S.timer.dur; S.timer.end = now() + S.timer.left * 1000; S.timer.run = true; S.timer.rang = false; } saveSess(); pushAll(); renderDock(); }
    if (a === 'treset') { S.timer.run = false; S.timer.left = S.timer.dur; S.timer.rang = false; saveSess(); pushAll(); renderDock(); timerTick(); }
    if (a === 'sheet') openSheet(v);
    if (a === 'closesheet') closeSheet();
    if (a === 'review') { view = 'review'; render(); }
    if (a === 'more') openSheet('more');
    if (a === 'hidedock') { dockAway = true; $('#dock').classList.add('away'); $('#dockShow').classList.remove('hide'); fitGrid($('#figs'), Object.keys(S.students).length); }
    if (a === 'approve' || a === 'reject' || a === 'spotok' || a === 'spotno') judge(a, t.dataset.sid, t.dataset.key);
    if (a === 'draw') drawSample();
    if (a === 'ttog') teacherToggle(t.dataset.sid, t.dataset.key);
    if (a === 'kick') { if (confirmInline('SuS entfernen?')) { host.send(t.dataset.sid, { t: 'kicked' }); delete S.students[t.dataset.sid]; closeSheet(); saveSess(); renderBoardPart(); } }
    if (a === 'demo') { startDemo(); closeSheet(); }
    if (a === 'addman') { e.preventDefault(); const v = $('#mann').value.trim(); if (v.length < 2) { toast('Bitte ein Pseudonym eingeben'); return; } const sid = 'man' + uid(6); S.students[sid] = { sid, name: uniqueName(v, sid), goals: [], pred: 0, last: '', claims: {}, exit: null, fb: null, notice: '', joined: now(), on: true, bot: true, man: true }; saveSess(); renderBoardPart(); openSheet('stud', sid); }
    if (a === 'setgoal') { const st = S.students[t.dataset.sid]; if (st) { const before = prog(st); if (st.goals.includes(v)) st.goals = st.goals.filter((x) => x !== v); else { st.goals.push(v); if (st.goals.length > S.lesson.maxZiele) st.goals.shift(); } push(st.sid); saveSess(); renderBoardPart(st.sid); renderSheet(); } }
    if (a === 'demooff') { stopDemo(); closeSheet(); }
    if (a === 'plan') { view = 'setup'; closeSheet(); L = normLesson(S.lesson); render(); }
    if (a === 'fs') { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (x) {} }
    if (a === 'endsess') endSession();
    if (a === 'tcustom') { const m = Math.max(1, Math.min(120, +$('#tmin').value || 0)); S.timer.dur = m * 60; S.timer.left = m * 60; S.timer.run = false; saveSess(); closeSheet(); renderDock(); timerTick(); }
  });
  b.addEventListener('change', (e) => { const t = e.target; if (t.dataset.act === 'tset') { if (t.value === 'custom') { openSheet('timer'); return; } S.timer.dur = +t.value; S.timer.left = S.timer.dur; S.timer.run = false; saveSess(); pushAll(); renderDock(); timerTick(); } });
}
function unlockAudio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {} }
function timerLeft() { const t = S.timer; return t.run ? Math.max(0, (t.end - now()) / 1000) : t.left; }
function timerTick() {
  if (!S || view !== 'board') return; const el = $('#tt'), box = $('#timer'); if (!el) return; const l = timerLeft();
  el.textContent = mmss(Math.ceil(l)); box.classList.toggle('end', S.timer.run && l <= 0);
  if (S.timer.run && l <= 0 && !S.timer.rang) { S.timer.rang = true; chime('end'); vib(300); banner('Zeit ist um'); saveSess(); }
}

/* ---------- Bestätigen und Stichprobe ---------- */
function pendingList() { const out = []; for (const st of Object.values(S.students)) for (const [k, c] of Object.entries(st.claims)) if (c.st === 'pend') out.push({ sid: st.sid, key: k, t: c.t }); return out.sort((a, b) => a.t - b.t); }
function taskName(key) { const [g, i] = key.split(':'); const z = S.lesson.ziele.find((x) => x.id === g); return z ? z.aufgaben[+i] || '' : ''; }
function goalNo(key) { return S.lesson.ziele.findIndex((x) => x.id === key.split(':')[0]) + 1; }
function judge(a, sid, key) {
  const st = S.students[sid]; if (!st || !st.claims[key]) return; const before = prog(st);
  if (a === 'approve' || a === 'spotok') { st.claims[key].st = 'ok'; st.claims[key].chk = true; }
  else { delete st.claims[key]; st.notice = `Schau dir „${taskName(key)}“ noch einmal an und zeig es dann der Lehrkraft.`; }
  if (a.startsWith('spot')) { S.spot = null; spotSid = null; }
  afterGrowth(sid, before); push(sid); saveSess(); renderBoardPart(sid); renderSheet();
}
function drawSample() {
  const cand = []; for (const st of Object.values(S.students)) for (const [k, c] of Object.entries(st.claims)) if (c.st === 'ok' && !c.chk) cand.push({ sid: st.sid, key: k });
  if (!cand.length) { S.spot = null; toast('Keine ungeprüften Meldungen'); renderSheet(); return; }
  S.spot = cand[Math.floor(Math.random() * cand.length)]; spotSid = S.spot.sid;
  $$('.cell.spot').forEach((c) => c.classList.remove('spot')); const c = $(`.cell[data-sid="${spotSid}"]`); if (c) { void c.offsetWidth; c.classList.add('spot'); }
  renderSheet();
}
function teacherToggle(sid, key) {
  const st = S.students[sid]; if (!st) return; const before = prog(st);
  if (st.claims[key] && st.claims[key].st === 'ok') delete st.claims[key]; else st.claims[key] = { st: 'ok', t: now(), chk: true };
  afterGrowth(sid, before); push(sid); saveSess(); renderBoardPart(sid); renderSheet();
}
function openSheet(kind, arg) { sheet = { kind, arg }; renderSheet(); const s = $('#sheet'); s.classList.add('on'); s.setAttribute('aria-hidden', 'false'); setTimeout(() => { const f = $('#shb button, #shb input', s); f && f.focus(); }, 60); }
function closeSheet() { sheet = null; const s = $('#sheet'); if (s) { s.classList.remove('on'); s.setAttribute('aria-hidden', 'true'); } }
function renderSheet() {
  if (!sheet || !$('#sheet')) return; const h = $('#shh'), b = $('#shb');
  if (sheet.kind === 'check') {
    const pend = pendingList(); h.textContent = 'Bestätigen und prüfen';
    const nm = (sid) => esc((S.students[sid] || {}).name || '');
    const sp = S.spot && S.students[S.spot.sid] && S.students[S.spot.sid].claims[S.spot.key] ? S.spot : null;
    b.innerHTML = `<p class="hint">${S.mode === 'self' ? 'SuS melden selbst. Zieh zufällig eine Meldung und schau sie dir am Platz an.' : 'Meldungen wachsen erst, wenn du sie bestätigst.'}</p>
      <button class="btn" data-act="draw">${I('dice')}Stichprobe ziehen</button>
      ${sp ? `<div class="claim" style="border-color:var(--acc2)"><div class="who">${nm(sp.sid)}</div><div>Ziel ${goalNo(sp.key)}: ${esc(taskName(sp.key))}</div><div class="row" style="margin-top:8px"><button class="btn" data-act="spotok" data-sid="${sp.sid}" data-key="${esc(sp.key)}">${I('check')}Passt</button><button class="btn sec" data-act="spotno" data-sid="${sp.sid}" data-key="${esc(sp.key)}">${I('x')}Noch nicht</button></div></div>` : ''}
      <h3 style="margin-top:18px">Offene Anfragen (${pend.length})</h3>
      ${pend.length ? pend.map((x) => `<div class="claim"><div class="who">${nm(x.sid)}</div><div>Ziel ${goalNo(x.key)}: ${esc(taskName(x.key))}</div><div class="row" style="margin-top:8px"><button class="btn" data-act="approve" data-sid="${x.sid}" data-key="${esc(x.key)}">${I('check')}Bestätigen</button><button class="btn sec" data-act="reject" data-sid="${x.sid}" data-key="${esc(x.key)}">${I('x')}Noch nicht</button></div></div>`).join('') : '<p class="hint">Keine offenen Anfragen.</p>'}`;
  }
  if (sheet.kind === 'stud') {
    const st = S.students[sheet.arg]; if (!st) { closeSheet(); return; } h.textContent = st.name; const lv = LV[S.lesson.stufe];
    b.innerHTML = `<p class="hint">${st.on || st.bot ? 'verbunden' : 'nicht verbunden'} · ${Math.round(prog(st) * 100)} %${st.pred ? ' · Vorhersage: ' + esc(lv.pred[4 - st.pred]) : ''}</p>
      ${st.goals.length ? st.goals.map((g) => { const z = S.lesson.ziele.find((x) => x.id === g); if (!z) return ''; return `<h3>${esc(z.ziel)}</h3><ul class="tasks">${z.aufgaben.map((a, i) => { const k = g + ':' + i, c = st.claims[k]; return `<li><button class="task ${c ? (c.st === 'pend' ? 'pend' : c.chk ? 'chk ok' : 'ok') : ''}" data-act="ttog" data-sid="${st.sid}" data-key="${esc(k)}"><span class="st">${c ? I(c.st === 'pend' ? 'hour' : c.chk ? 'star' : 'check') : ''}</span><span>${esc(a)}<small>${c ? (c.st === 'pend' ? 'wartet auf Bestätigung' : c.chk ? 'von dir geprüft' : 'selbst gemeldet') : 'offen'}</small></span></button></li>`; }).join('')}</ul>`; }).join('') : '<p>Hat noch kein Ziel gewählt.</p>'}
      <h3 style="margin-top:14px">Ziel festlegen</h3><div class="row">${S.lesson.ziele.map((z, i) => `<button class="chip" data-act="setgoal" data-sid="${st.sid}" data-v="${z.id}" aria-pressed="${st.goals.includes(z.id)}">Ziel ${i + 1}</button>`).join('')}</div>
      ${st.exit ? `<h3>Exit-Ticket</h3>${Object.entries(st.exit.ans).map(([g, a]) => `<p><b>${esc((S.lesson.ziele.find((z) => z.id === g) || {}).beleg || '')}</b><br>${esc(a.beleg)}<br><span class="hint">${esc(lv.res[4 - a.res] || '')}</span></p>`).join('')}<p><b>Strategie:</b> ${esc(st.exit.strat)}</p>` : ''}
      <button class="btn dangr" data-act="kick" data-sid="${st.sid}" style="margin-top:14px">${I('trash')}Aus der Stunde entfernen</button>`;
  }
  if (sheet.kind === 'timer') { h.textContent = 'Eigene Zeit'; b.innerHTML = `<label class="f" for="tmin">Minuten</label><input type="number" id="tmin" min="1" max="120" value="${Math.round(S.timer.dur / 60)}"><button class="btn" data-act="tcustom" style="margin-top:10px">Übernehmen</button>`; }
  if (sheet.kind === 'more') {
    h.textContent = 'Stunde';
    b.innerHTML = `<p><b>${esc(S.lesson.titel)}</b><br><span class="hint">Code ${S.code} · ${Object.keys(S.students).length} SuS</span></p>
      <div style="display:grid;gap:10px"><button class="btn sec" data-act="fs">${I('expand')}Vollbild</button><button class="btn sec" data-act="plan">${I('back')}Planung ansehen oder neue Stunde</button>
      <form id="manf" class="row" style="gap:8px"><label class="sr" for="mann">Name für SuS ohne Gerät</label><input type="text" id="mann" maxlength="18" placeholder="SuS ohne Gerät: Pseudonym" class="grow"><button class="btn sec" data-act="addman">${I('plus')}Hinzufügen</button></form>
      ${demoT ? `<button class="btn sec" data-act="demooff">${I('bot')}Demo-Klasse stoppen</button>` : `<button class="btn sec" data-act="demo">${I('bot')}Demo-Klasse simulieren</button>`}
      <button class="btn dangr" data-act="endsess">${I('trash')}Stunde beenden und alle Daten löschen</button></div>
      <p class="hint" style="margin-top:16px">Die Demo-Klasse zeigt, wie die Welt mit 18 Figuren wächst. Entferne sie vor der echten Stunde.</p>`;
  }
}
function endSession() { if (!confirmInline('Alle Daten dieser Stunde werden gelöscht.')) return; stopDemo(); stopHost(); S = null; LS.del('lw.sess'); closeSheet(); view = 'setup'; render(); toast('Stunde beendet, Daten gelöscht'); }

/* ---------- Demo-Klasse ---------- */
function startDemo() {
  const w = world(S.lesson.welt); const r = rng(now()); const lv = LV[S.lesson.stufe];
  for (let i = 0; i < 18; i++) { const sid = 'bot' + uid(5); const goals = [S.lesson.ziele[Math.floor(r() * S.lesson.ziele.length)].id]; S.students[sid] = { sid, name: uniqueName(w.pool[i % w.pool.length] + ' ' + (10 + Math.floor(r() * 89)), sid), goals: S.phase === 'join' && r() < 0.3 ? [] : goals, pred: 1 + Math.floor(r() * 4), last: '', claims: {}, exit: null, fb: null, notice: '', joined: now() + i, on: true, bot: true }; }
  renderBoardPart();
  demoT = setInterval(() => {
    const bots = Object.values(S.students).filter((s) => s.bot && !s.man); if (!bots.length) return; const st = bots[Math.floor(Math.random() * bots.length)];
    if (!st.goals.length) { st.goals = [S.lesson.ziele[Math.floor(Math.random() * S.lesson.ziele.length)].id]; renderBoardPart(st.sid); return; }
    if (S.phase === 'exit' && !st.exit && Math.random() < 0.5) { const ans = {}; st.goals.forEach((g) => { ans[g] = { beleg: 'Beispielantwort (Demo)', res: 1 + Math.floor(Math.random() * 4) }; }); st.exit = { ans, strat: strategies(S.lesson)[Math.floor(Math.random() * strategies(S.lesson).length)], t: now() }; renderBoardPart(st.sid); saveSoon(); return; }
    if (S.phase === 'join' || S.phase === 'done') return;
    const z = S.lesson.ziele.find((x) => x.id === st.goals[0]); const open = z.aufgaben.map((_, i) => st.goals[0] + ':' + i).filter((k) => !st.claims[k]);
    if (open.length) { const before = prog(st); st.claims[open[0]] = { st: S.mode === 'self' ? 'ok' : 'pend', t: now(), chk: false }; S.log.push({ sid: st.sid, key: open[0], t: now() }); renderBoardPart(st.sid); afterGrowth(st.sid, before); saveSoon(); }
  }, 1400);
}
function stopDemo() { if (demoT) clearInterval(demoT); demoT = null; if (S) { for (const st of Object.values(S.students)) if (st.bot && !st.man) delete S.students[st.sid]; saveSess(); if (view === 'board') renderBoardPart(); } }

/* ---------- Auswertung ---------- */
function stats() {
  const lv = LV[S.lesson.stufe], st = Object.values(S.students), withGoal = st.filter((s) => s.goals.length), ex = st.filter((s) => s.exit);
  const per = S.lesson.ziele.map((z) => {
    const who = st.filter((s) => s.goals.includes(z.id)); const tickets = who.filter((s) => s.exit && s.exit.ans[z.id]);
    const res = [0, 0, 0, 0], cal = { hi: 0, ok: 0, lo: 0 };
    tickets.forEach((s) => { const r = s.exit.ans[z.id].res; if (r) res[4 - r]++; if (r && s.pred) cal[s.pred > r ? 'hi' : s.pred < r ? 'lo' : 'ok']++; });
    const pred = [0, 0, 0, 0]; who.forEach((s) => { if (s.pred) pred[4 - s.pred]++; });
    const done = who.length ? who.reduce((n, s) => n + z.aufgaben.filter((_, i) => s.claims[z.id + ':' + i] && s.claims[z.id + ':' + i].st === 'ok').length, 0) / (who.length * z.aufgaben.length) : 0;
    return { z, who, tickets, res, pred, cal, done };
  });
  const strat = {}; ex.forEach((s) => { if (s.exit.strat) strat[s.exit.strat] = (strat[s.exit.strat] || 0) + 1; });
  const chk = st.reduce((n, s) => n + Object.values(s.claims).filter((c) => c.chk).length, 0), okc = st.reduce((n, s) => n + Object.values(s.claims).filter((c) => c.st === 'ok').length, 0);
  return { lv, st, withGoal, ex, per, strat, chk, okc };
}
const hbar = (label, v, max, cls = '') => `<div class="hb"><span>${esc(label)}</span><span class="tr"><i class="${cls}" style="width:${max ? Math.round((v / max) * 100) : 0}%"></i></span><span class="v">${v}</span></div>`;
function renderReview() {
  if (!S) { view = 'setup'; render(); return; }
  const k = stats(), lv = k.lv;
  $('#app').innerHTML = `<main id="review" class="screen">
    <div class="top"><button class="btn sec" data-act="back">${I('back')}Zum Board</button><button class="btn hide" id="rvnew" data-act="refresh">${I('reset')}Neue Daten anzeigen</button><span class="grow"></span><button class="btn sec" data-act="csv">${I('down')}CSV</button><button class="btn sec" data-act="copy">${I('copy')}Zusammenfassung kopieren</button>${S.phase === 'exit' ? `<button class="btn" data-act="close">${I('flag')}Abgabe beenden</button>` : S.phase !== 'done' ? `<button class="btn" data-act="open">${I('ticket')}Exit-Ticket öffnen</button>` : ''}</div>
    <h1>${esc(S.lesson.titel)}</h1><p class="hint">${esc(S.lesson.klasse)} · ${new Date(S.started).toLocaleDateString('de-DE')} · ${phaseText()}</p>
    <div class="kpis"><div class="kpi"><b>${k.st.length}</b><span>dabei</span></div><div class="kpi"><b>${k.withGoal.length}</b><span>mit Ziel</span></div><div class="kpi"><b>${k.ex.length}</b><span>Tickets abgegeben</span></div><div class="kpi"><b>${k.okc}</b><span>Aufgaben erledigt, ${k.chk} davon geprüft</span></div></div>
    <div class="rgrid">${k.per.map((p, i) => `<section class="card"><h2>Ziel ${i + 1}</h2><p><b>${esc(p.z.ziel)}</b><br><span class="hint">Kriterium: ${esc(p.z.kriterium)}</span></p>
      <p class="hint">${p.who.length} gewählt · im Schnitt ${Math.round(p.done * 100)} % der Aufgaben erledigt · ${p.tickets.length} Tickets</p>
      <h3>Rückblick am Kriterium</h3>${p.res.map((v, j) => hbar(lv.res[j], v, Math.max(1, ...p.res))).join('')}
      <h3>Vorhersage zu Beginn</h3>${p.pred.map((v, j) => hbar(lv.pred[j], v, Math.max(1, ...p.pred), 'b')).join('')}
      <h3>Vorhersage und Ergebnis</h3>${hbar('zu optimistisch', p.cal.hi, Math.max(1, p.tickets.length), 'c')}${hbar('treffend', p.cal.ok, Math.max(1, p.tickets.length))}${hbar('zu vorsichtig', p.cal.lo, Math.max(1, p.tickets.length), 'b')}
    </section>`).join('')}
    <section class="card"><h2>Gewählte Strategien</h2>${Object.keys(k.strat).length ? Object.entries(k.strat).sort((a, b) => b[1] - a[1]).map(([s, v]) => hbar(s, v, Math.max(...Object.values(k.strat)))).join('') : '<p class="hint">Noch keine Tickets.</p>'}<p class="hint">Die gewählte Strategie ist das Ziel der nächsten Stunde.</p></section></div>
    <section class="card" style="margin-top:16px"><h2>Antworten</h2><p class="hint">Tippe ein Symbol, um eine schnelle Rückmeldung auf das Gerät zu schicken.</p>
      ${k.ex.length ? k.ex.sort((a, b) => a.name.localeCompare(b.name)).map((s) => `<div class="ans"><div class="meta">${esc(s.name)} · Vorhersage: ${esc(s.pred ? lv.pred[4 - s.pred] : '–')}</div>${Object.entries(s.exit.ans).map(([g, a]) => { const z = S.lesson.ziele.find((x) => x.id === g) || {}; return `<p><span class="hint">${esc(z.beleg || z.ziel || '')}</span><br>${esc(a.beleg)}<br><b>${esc(lv.res[4 - a.res] || '')}</b></p>`; }).join('')}<p class="hint">Strategie: ${esc(s.exit.strat)}</p>
        <div class="fb" role="group" aria-label="Rückmeldung">${FB.map((f) => `<button data-act="fb" data-sid="${s.sid}" data-v="${f.k}" aria-pressed="${s.fb === f.k}" aria-label="${f.t}">${I(f.k)}</button>`).join('')}</div></div>`).join('') : '<p class="hint">Noch keine Tickets abgegeben.</p>'}</section></main>`;
  $('#review').addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return; const a = t.dataset.act;
    if (a === 'back') { view = 'board'; render(); }
    if (a === 'refresh') renderReview();
    if (a === 'open') { setPhase('exit'); renderReview(); }
    if (a === 'close') { setPhase('done'); renderReview(); }
    if (a === 'fb') { const st = S.students[t.dataset.sid]; st.fb = st.fb === t.dataset.v ? null : t.dataset.v; push(st.sid); saveSess(); renderReview(); }
    if (a === 'csv') download(`Lernwachstum_${(S.lesson.klasse || 'Klasse').replace(/\W/g, '')}_${new Date(S.started).toISOString().slice(0, 10)}.csv`, toCSV(), 'text/csv;charset=utf-8');
    if (a === 'copy') copyText(summary());
  });
}
function toCSV() {
  const lv = LV[S.lesson.stufe]; const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"'; const rows = [['Pseudonym', 'Ziel', 'Vorhersage', 'Ergebnis', 'Abgleich', 'Aufgaben erledigt', 'davon geprüft', 'Aufgaben gesamt', 'Beleg', 'Strategie neu', 'Strategie letzte Stunde', 'Rückmeldung']];
  for (const s of Object.values(S.students)) for (const g of s.goals) {
    const z = S.lesson.ziele.find((x) => x.id === g); if (!z) continue; const a = s.exit && s.exit.ans[g]; const keys = z.aufgaben.map((_, i) => g + ':' + i);
    rows.push([s.name, z.ziel, s.pred ? lv.pred[4 - s.pred] : '', a && a.res ? lv.res[4 - a.res] : '', a && a.res && s.pred ? (s.pred > a.res ? 'zu optimistisch' : s.pred < a.res ? 'zu vorsichtig' : 'treffend') : '', keys.filter((k) => s.claims[k] && s.claims[k].st === 'ok').length, keys.filter((k) => s.claims[k] && s.claims[k].chk).length, z.aufgaben.length, a ? a.beleg : '', s.exit ? s.exit.strat : '', s.last, s.fb ? FB.find((f) => f.k === s.fb).t : '']);
  }
  return '﻿' + rows.map((r) => r.map(q).join(';')).join('\r\n');
}
function summary() {
  const k = stats(), lv = k.lv; let t = `Lernwachstum – ${S.lesson.titel} (${S.lesson.klasse}, ${new Date(S.started).toLocaleDateString('de-DE')})\n${k.st.length} SuS, ${k.withGoal.length} mit Ziel, ${k.ex.length} Tickets, ${k.okc} Aufgaben erledigt (${k.chk} geprüft)\n`;
  k.per.forEach((p, i) => { t += `\nZiel ${i + 1}: ${p.z.ziel}\n  gewählt: ${p.who.length}, erledigt im Schnitt ${Math.round(p.done * 100)} %\n  Ergebnis: ${p.res.map((v, j) => lv.res[j] + ' ' + v).join(', ')}\n  Vorhersage: ${p.cal.hi} zu optimistisch, ${p.cal.ok} treffend, ${p.cal.lo} zu vorsichtig\n`; });
  t += `\nStrategien für die nächste Stunde:\n${Object.entries(k.strat).sort((a, b) => b[1] - a[1]).map(([s, v]) => `  ${v}× ${s}`).join('\n') || '  –'}\n`;
  return t;
}

/* =====================================================================
   SUS
   ===================================================================== */
let C = null; // Client-Zustand
const saveMe = () => LS.set('lw.me.' + C.code, { sid: C.sid, name: C.name, t: now() });
/* Pseudonyme früherer Stunden entfernen (älter als 12 Stunden oder aus Versionen ohne Zeitstempel). */
function cleanMe(code) {
  try { Object.keys(localStorage).filter((k) => k.startsWith('lw.me.') && k !== 'lw.me.' + code).forEach((k) => { const v = LS.get(k, null); if (!v || !(now() - v.t < 432e5)) LS.del(k); }); } catch (e) {}
}
function bootStudent(code) {
  code = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  cleanMe(code);
  const keep = LS.get('lw.me.' + code, null);
  C = { code, sid: (keep && keep.sid) || uid(10), name: (keep && keep.name) || '', lesson: null, phase: null, me: null, conn: 'wait', step: keep && keep.name ? 'wait' : 'name', draft: { goals: [], pred: 0, last: '' }, ex: {}, strat: '', err: '', wid: new URLSearchParams(location.search).get('w'), bg: null, t0: now() };
  saveMe();
  C.net = Client(code, C.sid, onHostMsg, (s) => { C.conn = s; const d = $('.shead .dot'); if (d) { d.classList.toggle('off', s !== 'ok'); $('.shead .cs').textContent = s === 'ok' ? 'verbunden' : 'Verbindung wird gesucht …'; } $$('[data-needs-net]').forEach((b) => (b.disabled = s !== 'ok')); });
  setInterval(() => { const h = $('.nethint'); if (h) h.classList.toggle('hide', C.conn === 'ok' || now() - C.t0 < 15000); }, 3000);
  sRender();
}
function onHostMsg(m) {
  if (!m) return;
  if (m.t === '_open' || m.t === 'who') { if (C.name) C.net.send({ t: 'hello', name: C.name }); else if (m.t === '_open') C.net.send({ t: 'peek' }); return; }
  if (m.t === 'info') { const ch = m.welt !== C.wid || (m.bg || null) !== C.bg; C.wid = m.welt; C.bg = m.bg || null; if (ch) { if (C.step === 'name') { const v = $('#nm') ? $('#nm').value : ''; C.name = v; sRender(); C.name = ''; } else if (C.lesson) sRender(); } return; }
  if (m.t === 'kicked') { LS.del('lw.me.' + C.code); C.step = 'kicked'; sRender(); return; }
  if (m.t === 'over') { LS.del('lw.me.' + C.code); C.net.stop(); C.step = 'over'; C.name = ''; history.replaceState(null, '', '?sus' + (LOCAL ? '&local=1' : '')); sRender(); return; }
  if (m.t !== 'state') return;
  const prevP = C.me ? sProg() : -1, prevPhase = C.phase, first = !C.lesson;
  C.lesson = m.lesson; C.phase = m.phase; C.mode = m.mode; C.timer = { left: m.timer.left, run: m.timer.run, at: now() }; C.me = m.me;
  if (C.me.name !== C.name) { C.name = C.me.name; saveMe(); }
  if (first) applyWorld(world(C.lesson.welt));
  if (!C.me.goals.length) { if (C.step !== 'goal') C.step = 'goal'; }
  else if (C.me.exit) C.step = 'done';
  else if (C.phase === 'exit') { if (C.step !== 'exit') C.step = 'exit'; }
  else if (C.step !== 'goal') C.step = 'work';
  if (prevPhase && prevPhase !== C.phase && C.phase === 'exit') { vib([80, 60, 80]); }
  const p = sProg();
  if (C.step === 'work' && C.rendered === 'work' && prevP >= 0) { updateMyFig(prevP, p); sTasks(); sNotice(); sHeadUpd(); return; }
  if ((C.step === 'exit' || C.step === 'goal') && C.rendered === C.step) { sHeadUpd(); return; }
  sRender();
}
function sGoals() { return (C.me ? C.me.goals : []).map((g) => C.lesson.ziele.find((z) => z.id === g)).filter(Boolean); }
function sProg() { const gs = sGoals(); const tot = gs.reduce((n, z) => n + z.aufgaben.length, 0); if (!tot) return 0; let d = 0; gs.forEach((z) => z.aufgaben.forEach((_, i) => { const c = C.me.claims[z.id + ':' + i]; if (c && c.st === 'ok') d++; })); return d / tot; }
function sHead() { const w = C.lesson ? world(C.lesson.welt) : null; return `<div class="shead"><span class="dot ${C.conn === 'ok' ? '' : 'off'}" aria-hidden="true"></span><span class="cs">${C.conn === 'ok' ? 'verbunden' : 'Verbindung wird gesucht …'}</span><span class="nethint${C.conn !== 'ok' && now() - C.t0 > 15000 ? '' : ' hide'}" role="status">Dauert es lange? Prüfe, ob WLAN an ist und du im Schul-WLAN bist (nicht mobile Daten).</span><span class="grow"></span>${C.name ? `<span>${esc(C.name)}</span>` : ''}${C.timer && C.phase !== 'done' ? `<span class="row" style="gap:4px">${I('clock')}<span id="stt"></span></span>` : ''}</div>`; }
function sScene(w) { return C.bg && (!C.wid || C.wid === w.id) ? `<div class="bgimg" style="background-image:url('${C.bg.replace(/'/g, '')}')"></div>` : scene(w); }
function myFigHTML(p) { const w = world(C.lesson.welt); const done = Math.round(p * 100); return `<div class="myfig"><div class="bgs" aria-hidden="true">${sScene(w)}</div><div class="prog"><span>${done} %</span><span class="bar" aria-hidden="true"><i style="width:${done}%"></i></span></div><div class="fwrap" id="fw">${figSVG(w, C.sid, p, C.name, 'me')}</div></div>`; }
function updateMyFig(prevP, p) {
  const w = world(C.lesson.welt), fw = $('#fw'); if (!fw) return; fw.innerHTML = figSVG(w, C.sid, p, C.name, 'me'); markNew(fw, 'me', p);
  $('.myfig .prog span').textContent = Math.round(p * 100) + ' %'; $('.myfig .bar i').style.width = Math.round(p * 100) + '%';
  if (p > prevP) { const host = $('.myfig'); burst(host, w, p >= 1); floatWord(host, p >= 1 ? w.w.full : w.w.steps[Math.floor(Math.random() * w.w.steps.length)]); vib(p >= 1 ? [60, 40, 60, 40, 120] : 40); if (p >= 1) chime('full'); }
}
function sHeadUpd() { const h = $('#stud .shead'); if (h) h.outerHTML = sHead(); }
function sRender() {
  const app = $('#app'); C.rendered = C.step;
  if (C.step === 'kicked') { app.innerHTML = `<main id="stud" class="screen"><h1>Du wurdest aus der Stunde entfernt.</h1><p>Frag deine Lehrkraft, wenn das ein Versehen war.</p></main>`; return; }
  if (C.step === 'over') { app.innerHTML = `<main id="stud" class="screen"><h1>Die Stunde ist beendet.</h1><p>Dein Fantasiename wurde von diesem Gerät gelöscht. Du kannst die Seite jetzt schließen.</p></main>`; return; }
  if (C.step === 'name') {
    const w = C.lesson ? world(C.lesson.welt) : C.wid && WORLDS.some((x) => x.id === C.wid) ? world(C.wid) : WORLDS[0]; applyWorld(w); const r = rng(C.sid); const sug = []; for (let i = 0; sug.length < 3 && i < 40; i++) { const x = w.pool[Math.floor(r() * w.pool.length)]; if (!sug.some((y) => y.startsWith(x + ' '))) sug.push(x + ' ' + (10 + Math.floor(r() * 89))); }
    app.innerHTML = `<main id="stud" class="screen">${sHead()}<div class="myfig" style="height:min(30vh,240px)"><div class="bgs" aria-hidden="true">${sScene(w)}</div><div class="fwrap">${figSVG(w, C.sid, 0, 'LW', 'pre')}</div></div>
      <h1>Wähle deinen Namen</h1><p>Nimm einen Fantasienamen, <b>nicht deinen echten Namen</b>.</p>
      <div class="row">${sug.map((s) => `<button class="chip" data-sug="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <label class="f" for="nm">Oder selbst ausdenken</label><input type="text" id="nm" maxlength="18" autocomplete="off" autocapitalize="words" value="${esc(C.name)}">
      <p class="err" id="nerr" role="alert"></p>
      <button class="btn big" data-act="join" data-needs-net ${C.conn === 'ok' ? '' : 'disabled'} style="width:100%;margin-top:8px">${esc(C.lesson ? w.w.join : 'Beitreten')}</button>
      <p class="hint" style="margin-top:12px">Code ${esc(C.code)}</p></main>`;
    app.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.sug) { $('#nm').value = b.dataset.sug; } if (b.dataset.act === 'join') { const v = $('#nm').value.trim(); if (v.length < 2) { $('#nerr').textContent = 'Bitte mindestens 2 Zeichen.'; return; } C.name = v; saveMe(); C.step = 'wait'; C.net.send({ t: 'hello', name: v }); sRender(); } };
    return;
  }
  if (!C.lesson) { app.innerHTML = `<main id="stud" class="screen">${sHead()}<h1>Einen Moment …</h1><p>Du wirst mit der Stunde verbunden. Wenn das länger dauert: Ist das Lehrer-iPad mit der Stunde offen?</p></main>`; return; }
  const w = world(C.lesson.welt), lv = LV[C.lesson.stufe]; applyWorld(w);
  if (C.step === 'goal') {
    const d = C.draft; if (!d.goals.length && C.me.goals.length) { d.goals = [...C.me.goals]; d.pred = C.me.pred; d.last = C.me.last; }
    const max = C.lesson.maxZiele;
    app.innerHTML = `<main id="stud" class="screen">${sHead()}${myFigHTML(0)}
      <h1>${esc(w.w.goalQ)}</h1><p class="hint">${esc(w.w.start)} ${max > 1 ? `Wähle bis zu ${max} Ziele.` : 'Wähle ein Ziel.'}</p>
      <div role="group" aria-label="Ziele">${C.lesson.ziele.map((z) => `<button class="opt" data-goal="${z.id}" aria-pressed="${d.goals.includes(z.id)}"><span class="mk">${I('check')}</span><span>${esc(z.ziel)}<small>Woran du es merkst: ${esc(z.kriterium)} · ${z.aufgaben.length} Aufgaben</small></span></button>`).join('')}</div>
      <h2 style="margin-top:20px">${esc(lv.predQ)}</h2>
      <div class="scale" role="group" aria-label="Vorhersage">${[4, 3, 2, 1].map((v) => `<button class="opt" data-pred="${v}" aria-pressed="${d.pred === v}"><span class="dots" aria-hidden="true">${[1, 2, 3, 4].map((k) => `<b class="${k <= v ? 'on' : ''}"></b>`).join('')}</span>${esc(lv.pred[4 - v])}</button>`).join('')}</div>
      <label class="f" for="last">${esc(lv.lastQ)}</label><select id="last"><option value="">– keine –</option>${C.lesson.strategien.map((s) => `<option ${d.last === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <p class="err" id="gerr" role="alert"></p>
      <button class="btn big" data-act="go" data-needs-net ${C.conn === 'ok' ? '' : 'disabled'} style="width:100%;margin-top:12px">${esc(w.w.join)}</button></main>`;
    app.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.goal) { const g = b.dataset.goal; if (d.goals.includes(g)) d.goals = d.goals.filter((x) => x !== g); else { d.goals.push(g); if (d.goals.length > max) d.goals.shift(); } $$('[data-goal]').forEach((x) => x.setAttribute('aria-pressed', d.goals.includes(x.dataset.goal))); }
      if (b.dataset.pred) { d.pred = +b.dataset.pred; $$('[data-pred]').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.pred === d.pred)); }
      if (b.dataset.act === 'go') { d.last = $('#last').value; C.rendered = null; if (!d.goals.length) { $('#gerr').textContent = 'Wähle zuerst ein Ziel.'; return; } if (!d.pred) { $('#gerr').textContent = 'Gib noch deine Vorhersage an.'; return; } C.net.send({ t: 'goals', goals: d.goals, pred: d.pred, last: d.last }); C.step = 'work'; }
    };
    return;
  }
  if (C.step === 'work') {
    const p = sProg();
    app.innerHTML = `<main id="stud" class="screen">${sHead()}${myFigHTML(p)}<div id="notice"></div>
      <h2>Deine Aufgaben</h2><p class="hint">${C.mode === 'self' ? 'Tippe eine Aufgabe an, wenn du sie erledigt hast. Deine Lehrkraft schaut stichprobenartig nach.' : 'Tippe eine Aufgabe an, wenn du fertig bist. Sie wächst, sobald deine Lehrkraft sie bestätigt.'}</p>
      <div id="tl"></div><button class="btn ghost" data-act="chg" style="margin-top:14px">Ziel ändern</button></main>`;
    lastFig.set('me', { p, sigs: [...$('#fw svg .body').children].map((k) => k.outerHTML) });
    sTasks(); sNotice();
    app.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.key) { if (C.conn !== 'ok') { toast('Keine Verbindung'); return; } const c = C.me.claims[b.dataset.key]; if (c && c.chk) { toast('Schon geprüft'); return; } C.net.send({ t: 'task', key: b.dataset.key, done: !c }); b.classList.add(c ? 'x' : 'pend'); vib(20); }
      if (b.dataset.act === 'chg') { C.step = 'goal'; C.draft.goals = []; sRender(); }
    };
    return;
  }
  if (C.step === 'exit') {
    const gs = sGoals(); if (!C.ex) C.ex = {};
    app.innerHTML = `<main id="stud" class="screen">${sHead()}${myFigHTML(sProg())}<h1>${esc(w.w.exit)}</h1><p class="hint">Dein Exit-Ticket geht direkt an deine Lehrkraft.</p>
      ${gs.map((z) => { const a = C.ex[z.id] || (C.ex[z.id] = { beleg: '', res: 0 }); return `<section class="card" style="margin:14px 0" data-g="${z.id}"><h2>${esc(z.ziel)}</h2><p class="hint">Kriterium: ${esc(z.kriterium)}</p>
        <label class="f" for="b-${z.id}">${esc(lv.belegQ)} ${esc(z.beleg)}</label>${lv.starters.length ? `<div class="starters">${lv.starters.map((s) => `<button data-st="${esc(s)}" data-g="${z.id}">${esc(s)}</button>`).join('')}</div>` : ''}<textarea id="b-${z.id}" data-beleg="${z.id}">${esc(a.beleg)}</textarea>
        <h3 style="margin-top:14px">${esc(lv.resQ)}</h3><div class="scale" role="group" aria-label="Ergebnis">${[4, 3, 2, 1].map((v) => `<button class="opt" data-res="${v}" data-g="${z.id}" aria-pressed="${a.res === v}"><span class="dots" aria-hidden="true">${[1, 2, 3, 4].map((k) => `<b class="${k <= v ? 'on' : ''}"></b>`).join('')}</span>${esc(lv.res[4 - v])}</button>`).join('')}</div>
        <div class="cmp" id="cmp-${z.id}" ${a.res ? '' : 'hidden'}>${a.res ? cmpText(a.res) : ''}</div></section>`; }).join('')}
      <h2>${esc(lv.stratQ)}</h2><div role="group" aria-label="Strategie">${C.lesson.strategien.map((s) => `<button class="opt" data-strat="${esc(s)}" aria-pressed="${C.strat === s}"><span class="mk">${I('check')}</span><span>${esc(s)}</span></button>`).join('')}</div>
      <p class="err" id="xerr" role="alert"></p><button class="btn big" data-act="send" data-needs-net ${C.conn === 'ok' ? '' : 'disabled'} style="width:100%;margin-top:12px">${I('ticket')}Ticket abgeben</button></main>`;
    app.oninput = (e) => { const t = e.target; if (t.dataset.beleg) C.ex[t.dataset.beleg].beleg = t.value; };
    app.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.st) { const ta = $('#b-' + b.dataset.g); ta.value = (ta.value ? ta.value.trimEnd() + ' ' : '') + b.dataset.st.replace(/…$/, ''); C.ex[b.dataset.g].beleg = ta.value; ta.focus(); }
      if (b.dataset.res) { const a = C.ex[b.dataset.g]; a.res = +b.dataset.res; $$(`[data-res][data-g="${b.dataset.g}"]`).forEach((x) => x.setAttribute('aria-pressed', +x.dataset.res === a.res)); const c = $('#cmp-' + b.dataset.g); c.hidden = false; c.textContent = cmpText(a.res); }
      if (b.dataset.strat) { C.strat = b.dataset.strat; $$('[data-strat]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.strat === C.strat)); }
      if (b.dataset.act === 'send') {
        const miss = gs.find((z) => (C.ex[z.id].beleg || '').trim().length < 3 || !C.ex[z.id].res);
        if (miss) { $('#xerr').textContent = 'Bitte für jedes Ziel einen Beleg schreiben und das Ergebnis ankreuzen.'; $('#b-' + miss.id).focus(); return; }
        if (!C.strat) { $('#xerr').textContent = 'Wähle noch eine Strategie für die nächste Stunde.'; return; }
        C.net.send({ t: 'exit', ans: C.ex, strat: C.strat }); b.disabled = true; b.textContent = 'Wird gesendet …';
      }
    };
    return;
  }
  if (C.step === 'done') {
    const p = sProg(), fb = C.me.fb ? FB.find((f) => f.k === C.me.fb) : null;
    app.innerHTML = `<main id="stud" class="screen">${sHead()}${myFigHTML(p)}<h1>Ticket ist angekommen</h1>
      ${fb ? `<div class="cmp row">${I(fb.k)}<span>Rückmeldung deiner Lehrkraft: ${esc(fb.t)}</span></div>` : '<p class="hint">Deine Lehrkraft kann dir gleich noch eine kurze Rückmeldung schicken.</p>'}
      <p><b>Deine Strategie für nächste Stunde:</b><br>${esc(C.me.exit.strat)}</p><p class="hint">Schreib sie dir ins Lerntagebuch, dann hast du sie beim nächsten Mal parat.</p></main>`;
    app.onclick = null;
  }
}
function cmpText(res) { const lv = LV[C.lesson.stufe], pr = C.me.pred; if (!pr) return ''; return `Vorhersage: ${lv.pred[4 - pr]} · Ergebnis: ${lv.res[4 - res]}. ${pr > res ? lv.cmp.hi : pr < res ? lv.cmp.lo : lv.cmp.ok}`; }
function sTasks() {
  const tl = $('#tl'); if (!tl) return;
  tl.innerHTML = sGoals().map((z) => `<h3 style="margin-top:14px">${esc(z.ziel)}</h3>${z.aufgaben.map((a, i) => { const k = z.id + ':' + i, c = C.me.claims[k]; const cls = c ? (c.st === 'pend' ? 'pend' : c.chk ? 'ok chk' : 'ok') : ''; const sub = c ? (c.st === 'pend' ? 'wartet auf Bestätigung' : c.chk ? 'von der Lehrkraft geprüft' : 'erledigt') : 'antippen, wenn erledigt'; return `<button class="task ${cls}" data-key="${esc(k)}" aria-pressed="${!!c}"><span class="st">${c ? I(c.st === 'pend' ? 'hour' : c.chk ? 'star' : 'check') : ''}</span><span>${esc(a)}<small>${sub}</small></span></button>`; }).join('')}`).join('');
}
function sNotice() { const n = $('#notice'); if (n) n.innerHTML = C.me.notice ? `<div class="notice" role="status">${esc(C.me.notice)}</div>` : ''; }
setInterval(() => { if (!C || !C.timer) return; const el = $('#stt'); if (!el) return; const l = C.timer.run ? Math.max(0, C.timer.left - (now() - C.timer.at) / 1000) : C.timer.left; el.textContent = mmss(Math.ceil(l)); }, 500);

/* ---------- Start ---------- */
function bootJoinForm() {
  applyWorld(WORLDS[0]);
  $('#app').innerHTML = `<main id="stud" class="screen"><div class="brand" style="margin:20px 0">${logo()}Lernwachstum</div><h1>Code eingeben</h1><label class="f" for="cj">Code von der Tafel</label><input type="text" id="cj" maxlength="5" autocapitalize="characters" autocomplete="off" style="font-size:28px;letter-spacing:.2em;text-transform:uppercase"><button class="btn big" id="cjb" style="width:100%;margin-top:12px">Weiter</button><p class="hint" style="margin-top:24px">Lehrkraft? <a href="?lehrer">Hier geht es zum Board.</a></p></main>`;
  const go = () => { const v = $('#cj').value.trim().toUpperCase(); if (v.length === 5) { history.replaceState(null, '', '?join=' + v + (LOCAL ? '&local=1' : '')); bootStudent(v); } else toast('Der Code hat 5 Zeichen'); };
  $('#cjb').onclick = go; $('#cj').onkeydown = (e) => { if (e.key === 'Enter') go(); };
}
const isTouchPhone = matchMedia('(max-width: 700px)').matches && !P.has('lehrer');
if (!P.get('join')) cleanMe('');
if (P.get('join')) bootStudent(P.get('join'));
else if (P.has('sus') || (isTouchPhone && !LS.get('lw.sess', null) && !LS.get('lw.draft', null))) bootJoinForm();
else bootTeacher();
}
