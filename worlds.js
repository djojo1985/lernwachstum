/* Lernwachstum – Bildwelten.
   Jede Welt: Farben, Schriften, Sprache, Namenspool, Hintergrund und draw(rng, p, info).
   draw liefert SVG-Inhalt für viewBox 0 0 200 240 (Boden bei y≈220). p = Fortschritt 0..1. */
(function () {
  'use strict';
  const f = (n) => Math.round(n * 10) / 10;
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const rr = (r, a, b) => a + r() * (b - a);
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16);
    let R = (n >> 16) + amt, G = ((n >> 8) & 255) + amt, B = (n & 255) + amt;
    R = Math.max(0, Math.min(255, R)); G = Math.max(0, Math.min(255, G)); B = Math.max(0, Math.min(255, B));
    return '#' + ((R << 16) | (G << 8) | B).toString(16).padStart(6, '0');
  };

  /* ---------- WIESE ---------- */
  function wiese(r, p) {
    const kind = pick(r, ['sonnenblume', 'tulpe', 'mohn', 'lavendel', 'laubbaum', 'apfelbaum', 'tanne', 'kirschbaum']);
    const sway = rr(r, -14, 14);
    let s = `<ellipse cx="100" cy="222" rx="48" ry="9" fill="#7a5230"/><ellipse cx="100" cy="219" rx="40" ry="6" fill="#94653d"/>`;
    if (p <= 0) {
      return s + `<ellipse class="pop" cx="100" cy="214" rx="9" ry="6" fill="#6b4422"/><path d="M96 212 q4 -5 8 0" stroke="#a37a4f" stroke-width="2" fill="none"/>`;
    }
    const isTree = /baum|tanne/.test(kind);
    if (!isTree) {
      const H = 24 + 150 * p, topX = 100 + sway * p, topY = 216 - H;
      const leafN = Math.min(6, Math.floor(p * 7));
      s += `<path d="M100 216 Q${f(100 - sway * 0.6)} ${f(216 - H * 0.5)} ${f(topX)} ${f(topY)}" stroke="#3f8f3a" stroke-width="${f(3 + p * 3)}" fill="none" stroke-linecap="round"/>`;
      for (let i = 0; i < leafN; i++) {
        const t = (i + 1) / (leafN + 1.5), y = 216 - H * t, x = 100 + (topX - 100) * t * t, side = i % 2 ? 1 : -1;
        s += `<ellipse class="pop" cx="${f(x + side * 13)}" cy="${f(y)}" rx="14" ry="5.5" fill="${i % 2 ? '#56b04a' : '#4aa23f'}" transform="rotate(${side * -28} ${f(x + side * 13)} ${f(y)})"/>`;
      }
      if (p < 0.2) s += `<ellipse cx="${f(topX - 6)}" cy="${f(topY + 2)}" rx="8" ry="4" fill="#6cc35f" transform="rotate(30 ${f(topX - 6)} ${f(topY + 2)})"/><ellipse cx="${f(topX + 6)}" cy="${f(topY + 2)}" rx="8" ry="4" fill="#6cc35f" transform="rotate(-30 ${f(topX + 6)} ${f(topY + 2)})"/>`;
      const col = { sonnenblume: '#f7c32e', tulpe: pick(r, ['#e8435a', '#f08a24', '#d84fa0', '#f5d04c']), mohn: '#e3342f', lavendel: '#8e6bd6' }[kind];
      if (kind === 'lavendel') {
        const n = Math.max(1, Math.round(p * 9));
        for (let i = 0; i < n; i++) s += `<ellipse class="pop" cx="${f(topX + (i % 2 ? 3 : -3))}" cy="${f(topY + i * 5)}" rx="5" ry="3.5" fill="${i % 3 ? col : shade(col, 25)}"/>`;
        if (p >= 1) for (let k = -1; k <= 1; k += 2) { const x2 = topX + k * 22; s += `<path d="M100 216 Q${f(100 + k * 8)} 160 ${f(x2)} ${f(topY + 30)}" stroke="#3f8f3a" stroke-width="3" fill="none"/>`; for (let i = 0; i < 6; i++) s += `<ellipse cx="${f(x2)}" cy="${f(topY + 30 + i * 5)}" rx="4.5" ry="3" fill="${col}"/>`; }
      } else if (p < 0.55) {
        /* nichts weiter */
      } else if (p < 0.85) {
        s += `<ellipse class="pop" cx="${f(topX)}" cy="${f(topY - 8)}" rx="9" ry="13" fill="${col}"/><path d="M${f(topX - 9)} ${f(topY - 2)} q9 10 18 0" fill="#3f8f3a"/>`;
      } else {
        const R = 14 + 12 * p;
        if (kind === 'tulpe') {
          s += `<path class="pop" d="M${f(topX - R)} ${f(topY - R * 1.2)} q0 ${f(R * 1.6)} ${f(R)} ${f(R * 1.4)} q${f(R)} 0 ${f(R)} ${f(-R * 1.4)} l${f(-R * 0.5)} ${f(R * 0.5)} l${f(-R * 0.5)} ${f(-R * 0.7)} l${f(-R * 0.5)} ${f(R * 0.7)} z" fill="${col}"/>`;
        } else {
          const k = kind === 'sonnenblume' ? 14 : 5;
          let pet = '';
          for (let i = 0; i < k; i++) { const a = (360 / k) * i; pet += `<ellipse cx="${f(topX)}" cy="${f(topY - R * 0.6)}" rx="${kind === 'mohn' ? R * 0.55 : R * 0.28}" ry="${f(R * 0.62)}" fill="${i % 2 ? col : shade(col, -18)}" transform="rotate(${a} ${f(topX)} ${f(topY)})"/>`; }
          s += `<g class="pop">${pet}<circle cx="${f(topX)}" cy="${f(topY)}" r="${f(R * (kind === 'sonnenblume' ? 0.5 : 0.3))}" fill="${kind === 'sonnenblume' ? '#6b3f1d' : '#222'}"/></g>`;
        }
        if (p >= 1) s += butterfly(r, topX + 34, topY - 30);
      }
      return s;
    }
    /* Bäume */
    const T = 16 + 104 * p, w = 4 + 10 * p, top = 216 - T;
    s += `<path d="M${f(100 - w)} 217 L${f(100 - w * 0.55)} ${f(top + 6)} L${f(100 + w * 0.55)} ${f(top + 6)} L${f(100 + w)} 217 Z" fill="#7b5233"/>`;
    if (kind === 'tanne') {
      const L = 1 + Math.round(p * 4);
      for (let i = 0; i < L; i++) { const y = 216 - T * 0.25 - i * (T * 0.75 / L) - 6, wd = (22 + 34 * p) * (1 - i / (L + 1)); s += `<path class="pop" d="M${f(100 - wd)} ${f(y)} L100 ${f(y - 30 - 10 * p)} L${f(100 + wd)} ${f(y)} Z" fill="${i % 2 ? '#2f7d4a' : '#276b3f'}"/>`; }
      if (p >= 1) s += `<path d="M100 ${f(top - 26)} l3 7 7 0 -5.5 4.5 2 7 -6.5 -4 -6.5 4 2 -7 -5.5 -4.5 7 0z" fill="#f7c32e"/>`;
      return s;
    }
    const n = Math.max(1, Math.round(1 + p * 6)), R = 10 + 26 * p;
    const greens = kind === 'kirschbaum' && p >= 0.8 ? ['#f6b6cf', '#f28fb6', '#fbd0e1'] : ['#4ba446', '#3c9140', '#62b84f'];
    let crown = '';
    for (let i = 0; i < n; i++) { const a = r() * 6.28, d = i === 0 ? 0 : rr(r, 0.4, 0.9) * R; crown += `<circle class="pop" cx="${f(100 + Math.cos(a) * d)}" cy="${f(top - R * 0.3 + Math.sin(a) * d * 0.7)}" r="${f(R * rr(r, 0.6, 0.9))}" fill="${greens[i % 3]}"/>`; }
    s += crown;
    if (kind === 'apfelbaum' && p >= 0.7) { const k = Math.round((p - 0.6) * 18); for (let i = 0; i < k; i++) { const a = r() * 6.28, d = r() * R; s += `<circle class="pop" cx="${f(100 + Math.cos(a) * d)}" cy="${f(top - R * 0.3 + Math.sin(a) * d * 0.7)}" r="4.5" fill="#e23b3b"/>`; } }
    if (p >= 1) s += butterfly(r, 150, top - R);
    return s;
  }
  function butterfly(r, x, y) {
    const c = pick(r, ['#f08a24', '#5b8def', '#d84fa0', '#f5d04c']);
    return `<g class="flutter" style="transform-origin:${f(x)}px ${f(y)}px"><ellipse cx="${f(x - 5)}" cy="${f(y)}" rx="6" ry="8" fill="${c}"/><ellipse cx="${f(x + 5)}" cy="${f(y)}" rx="6" ry="8" fill="${c}"/><rect x="${f(x - 1)}" y="${f(y - 6)}" width="2" height="12" rx="1" fill="#333"/></g>`;
  }

  /* ---------- RITTER ---------- */
  function ritter(r, p) {
    const skin = pick(r, ['#f2c9a0', '#e0ac7e', '#c68a5c', '#8d5a3b', '#f6d7b8']);
    const tunic = pick(r, ['#3c64b1', '#2f8a5b', '#a8323e', '#7a4aa8', '#c78a1c']);
    const shieldC = pick(r, ['#2853a6', '#b3252f', '#1f7a4c', '#6b3fa0', '#d39b12']);
    const emblem = pick(r, ['kreuz', 'stern', 'balken', 'sparren', 'kreis', 'turm']);
    const plume = pick(r, ['#e23b3b', '#f5d04c', '#5b8def', '#ffffff', '#3bb273']);
    let order = ['helm', 'schild', 'schwert', 'brust', 'stiefel', 'umhang', 'fahne'];
    if (r() > 0.5) order = ['schild', 'helm', 'brust', 'schwert', 'umhang', 'stiefel', 'fahne'];
    const k = Math.round(p * order.length), has = (x) => order.indexOf(x) > -1 && order.indexOf(x) < k;
    let s = `<ellipse cx="100" cy="221" rx="40" ry="6" fill="rgba(0,0,0,.18)"/>`;
    if (has('fahne')) s += `<g class="pop"><rect x="150" y="40" width="4" height="180" fill="#6b4a2b"/><path class="wave" d="M154 44 h40 l-8 14 8 14 h-40z" fill="${shieldC}"/><circle cx="168" cy="58" r="5" fill="#f5d04c"/></g>`;
    if (has('umhang')) s += `<path class="pop" d="M76 124 Q68 180 64 212 L136 212 Q132 180 124 124 Z" fill="${shade(shieldC, -30)}"/>`;
    // Beine
    s += `<rect x="86" y="178" width="11" height="40" rx="4" fill="#5b4632"/><rect x="103" y="178" width="11" height="40" rx="4" fill="#5b4632"/>`;
    if (has('stiefel')) s += `<g class="pop"><rect x="83" y="202" width="16" height="18" rx="4" fill="#3a2a1c"/><rect x="101" y="202" width="16" height="18" rx="4" fill="#3a2a1c"/></g>`;
    // Körper
    s += `<path d="M80 124 h40 l4 58 h-48 z" fill="${p <= 0 ? '#8a6a46' : tunic}"/><rect x="78" y="168" width="44" height="6" fill="#5b3d22"/>`;
    if (has('brust')) s += `<g class="pop"><path d="M81 126 h38 l2 40 h-42 z" fill="#b9c1cc"/><path d="M100 128 v36" stroke="#8a94a3" stroke-width="2"/><path d="M84 132 q16 8 32 0" stroke="#e7ecf2" stroke-width="2" fill="none"/></g>`;
    // Arme
    s += `<rect x="68" y="128" width="11" height="40" rx="5" fill="${has('brust') ? '#9aa3b0' : p <= 0 ? '#8a6a46' : tunic}"/><rect x="121" y="128" width="11" height="40" rx="5" fill="${has('brust') ? '#9aa3b0' : p <= 0 ? '#8a6a46' : tunic}"/>`;
    // Kopf
    s += `<circle cx="100" cy="104" r="17" fill="${skin}"/><circle cx="94" cy="103" r="2" fill="#222"/><circle cx="106" cy="103" r="2" fill="#222"/><path d="M95 111 q5 4 10 0" stroke="#7a3d2a" stroke-width="1.8" fill="none"/>`;
    if (p <= 0) s += `<path d="M81 106 q0 -26 19 -26 q19 0 19 26 l-5 -2 q0 -16 -14 -16 q-14 0 -14 16z" fill="#7a5a38"/>`;
    if (has('helm')) s += `<g class="pop"><path d="M81 106 q0 -28 19 -28 q19 0 19 28 v8 h-38z" fill="#aab3bf"/><rect x="85" y="100" width="30" height="5" rx="2" fill="#2b2f36"/><path d="M100 80 v34" stroke="#7d8794" stroke-width="2"/>${p >= 1 ? `<path class="wave" d="M100 78 q10 -24 28 -20 q-14 6 -16 22z" fill="${plume}"/>` : ''}</g>`;
    if (has('schwert')) s += `<g class="pop"><rect x="128" y="70" width="6" height="74" rx="2" fill="#d9dee5"/><rect x="120" y="142" width="22" height="5" rx="2" fill="#a77b2d"/><rect x="128" y="147" width="6" height="16" rx="2" fill="#5b3d22"/></g>`;
    if (has('schild')) {
      let em = '';
      if (emblem === 'kreuz') em = `<path d="M75 128 v44 M58 146 h34" stroke="#f5d04c" stroke-width="6"/>`;
      if (emblem === 'stern') em = `<path d="M75 132 l4 9 10 1 -7.5 6.5 2.5 10 -9 -5.5 -9 5.5 2.5 -10 -7.5 -6.5 10 -1z" fill="#f5d04c"/>`;
      if (emblem === 'balken') em = `<path d="M60 136 L92 160" stroke="#fff" stroke-width="7"/>`;
      if (emblem === 'sparren') em = `<path d="M60 160 L75 138 L90 160" stroke="#fff" stroke-width="7" fill="none"/>`;
      if (emblem === 'kreis') em = `<circle cx="75" cy="148" r="9" fill="#fff"/>`;
      if (emblem === 'turm') em = `<path d="M67 162 v-20 h4 v4 h3 v-4 h3 v4 h3 v-4 h4 v20z" fill="#fff"/>`;
      s += `<g class="pop"><path d="M55 124 h40 v26 q0 22 -20 30 q-20 -8 -20 -30z" fill="${shieldC}" stroke="#2b2f36" stroke-width="2.5"/>${em}</g>`;
    }
    return s;
  }

  /* ---------- GIPFEL ---------- */
  function gipfel(r, p) {
    const rock = pick(r, ['#7d8597', '#8a7f72', '#6f7f8c', '#8d8a99']);
    const px = 100 + rr(r, -22, 22), pyTop = 52 + rr(r, -8, 8);
    const flag = pick(r, ['#e23b3b', '#f5d04c', '#3b7de2', '#3bb273', '#d84fa0']);
    const fall = r() > 0.55;
    let s = `<path d="M10 220 L${f(px - 70)} 120 L${f(px - 30)} 150 L${f(px)} ${f(pyTop)} L${f(px + 40)} 135 L${f(px + 62)} 110 L194 220 Z" fill="${rock}"/>`;
    s += `<path d="M${f(px)} ${f(pyTop)} L${f(px + 40)} 135 L${f(px + 62)} 110 L194 220 L${f(px + 10)} 220 Z" fill="${shade(rock, -22)}"/>`;
    s += `<path d="M${f(px - 16)} ${f(pyTop + 30)} L${f(px)} ${f(pyTop)} L${f(px + 18)} ${f(pyTop + 34)} l-8 -6 -6 8 -6 -8z" fill="#f4f7fb"/>`;
    if (fall) s += `<path d="M${f(px + 22)} 150 q4 30 -2 70" stroke="#bfe6ff" stroke-width="6" fill="none" class="shimmer"/>`;
    s += `<rect x="0" y="210" width="200" height="14" fill="#5aa64a"/>`;
    for (let i = 0; i < 4; i++) { const x = 18 + i * 14 + (i > 1 ? 120 : 0); s += `<path d="M${x} 214 l7 -22 7 22z" fill="#2f7d4a"/>`; }
    // Pfad + Lager
    const pts = [[40, 210], [70, 190], [56, 168], [88, 150], [74, 126], [px - 6, 100], [px - 12, 80], [px, pyTop + 2]];
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) d += ` L${f(pts[i][0])} ${f(pts[i][1])}`;
    s += `<path d="${d}" stroke="#fff" stroke-opacity=".75" stroke-width="2.5" stroke-dasharray="3 5" fill="none"/>`;
    const seg = p * (pts.length - 1), i0 = Math.min(pts.length - 2, Math.floor(seg)), t = seg - i0;
    for (let c = 1; c <= Math.floor(seg) && c < pts.length - 1; c++) s += `<path class="pop" d="M${f(pts[c][0] - 6)} ${f(pts[c][1])} l6 -9 6 9z" fill="#f08a24"/>`;
    const cx = pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * t, cy = pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * t;
    if (p >= 1) s += `<g class="pop"><rect x="${f(px - 1)}" y="${f(pyTop - 30)}" width="2.5" height="32" fill="#333"/><path class="wave" d="M${f(px + 1.5)} ${f(pyTop - 30)} h22 l-6 7 6 7 h-22z" fill="${flag}"/></g>`;
    s += `<g class="pop"><circle cx="${f(cx)}" cy="${f(cy - 13)}" r="4.5" fill="#f2c9a0"/><rect x="${f(cx - 4)}" y="${f(cy - 9)}" width="8" height="10" rx="2" fill="${flag}"/><rect x="${f(cx - 7)}" y="${f(cy - 9)}" width="4" height="8" rx="1" fill="#5b4632"/></g>`;
    return s;
  }

  /* ---------- WELTRAUM ---------- */
  function weltraum(r, p) {
    const body = pick(r, ['#f4f1ea', '#e9eef6', '#fdf6e3']);
    const acc = pick(r, ['#e2463b', '#2f6fd6', '#f2a51a', '#18a38a', '#8e5bd6']);
    const W = rr(r, 26, 38), fin = pick(r, ['spitz', 'rund', 'delta']);
    let s = `<rect x="56" y="214" width="88" height="8" rx="2" fill="#5d6577"/><rect x="66" y="208" width="68" height="6" fill="#7d879b"/>`;
    if (p <= 0) return s + `<g class="pop"><path d="M86 206 q14 -34 28 0z" fill="${body}" stroke="#aab" /><circle cx="100" cy="192" r="5" fill="#5fb6e6" stroke="#2b3a55" stroke-width="2"/><path d="M84 206 l-6 8 M116 206 l6 8" stroke="#555" stroke-width="2.5"/></g>`;
    const lift = p >= 1 ? -26 : 0;
    const bh = 34 + 100 * p, x0 = 100 - W / 2, yb = 206 + lift, yt = yb - bh;
    s += `<g class="${p >= 1 ? 'hover' : ''}">`;
    if (p >= 1) s += `<path class="flame" d="M${f(100 - W * 0.35)} ${f(yb)} q${f(W * 0.35)} 46 ${f(W * 0.7)} 0z" fill="#ffb02e"/><path class="flame" d="M${f(100 - W * 0.2)} ${f(yb)} q${f(W * 0.2)} 28 ${f(W * 0.4)} 0z" fill="#fff3b0"/>`;
    if (p >= 0.7) for (const sx of [-1, 1]) { const bx = 100 + sx * (W / 2 + 7); s += `<g class="pop"><rect x="${f(bx - 6)}" y="${f(yb - bh * 0.45)}" width="12" height="${f(bh * 0.45)}" rx="4" fill="${body}" stroke="#9aa" stroke-width="1"/><path d="M${f(bx - 6)} ${f(yb - bh * 0.45)} q6 -16 12 0z" fill="${acc}"/></g>`; }
    if (p >= 0.3) {
      let fp = fin === 'spitz' ? `l-14 18 v6 l14 -6z` : fin === 'rund' ? `q-18 8 -14 24 l14 -8z` : `l-18 24 h18z`;
      const fd = `<path d="M${f(x0)} ${f(yb - 26)} ${fp}" fill="${acc}"/>`;
      s += `<g class="pop">${fd}</g><g class="pop"><g transform="translate(200 0) scale(-1 1)">${fd}</g></g>`;
    }
    s += `<rect x="${f(x0)}" y="${f(yt)}" width="${f(W)}" height="${f(bh)}" rx="6" fill="${body}" stroke="#a5adbd" stroke-width="1.5"/>`;
    s += `<rect x="${f(x0)}" y="${f(yb - 14)}" width="${f(W)}" height="7" fill="${acc}"/>`;
    s += `<path d="M${f(x0)} ${f(yt + 2)} Q100 ${f(yt - W * 1.5)} ${f(x0 + W)} ${f(yt + 2)} Z" fill="${acc}"/>`;
    const wn = 1 + Math.floor(p * 3.2);
    for (let i = 0; i < wn; i++) s += `<circle class="pop" cx="100" cy="${f(yt + 16 + i * (bh - 34) / Math.max(1, wn))}" r="${f(W * 0.2)}" fill="#5fb6e6" stroke="#2b3a55" stroke-width="2.5"/>`;
    s += `</g>`;
    if (p >= 1) s += `<g class="pop" fill="#fff" opacity=".85"><circle cx="72" cy="214" r="10"/><circle cx="128" cy="214" r="10"/><circle cx="90" cy="218" r="8"/><circle cx="112" cy="218" r="8"/></g>`;
    return s;
  }

  /* ---------- KORALLENRIFF ---------- */
  function riff(r, p) {
    const col = pick(r, ['#ff6f61', '#ff8fb1', '#f7a541', '#b07ce8', '#f5d04c', '#4fd1c5']);
    const type = pick(r, ['ast', 'ast', 'faecher', 'hirn']);
    let s = `<path d="M10 222 Q100 204 190 222 Z" fill="#f2deb0"/><ellipse cx="60" cy="218" rx="10" ry="3" fill="#e5cc96"/>`;
    if (p <= 0) return s + `<circle class="pop" cx="100" cy="212" r="6" fill="${col}"/><circle cx="96" cy="210" r="1.5" fill="#fff" opacity=".7"/>`;
    if (type === 'hirn') {
      const R = 14 + 46 * p;
      s += `<ellipse class="pop" cx="100" cy="${f(216 - R * 0.55)}" rx="${f(R)}" ry="${f(R * 0.7)}" fill="${col}"/>`;
      for (let i = 0; i < 2 + Math.round(p * 5); i++) s += `<path d="M${f(100 - R * 0.8 + i * R * 0.3)} ${f(216 - R * 0.2)} q8 ${f(-R * 0.5)} 0 ${f(-R * 0.9)}" stroke="${shade(col, -40)}" stroke-width="2.5" fill="none"/>`;
    } else if (type === 'faecher') {
      const H = 30 + 140 * p, Wd = 20 + 70 * p;
      s += `<path class="pop" d="M100 218 L${f(100 - Wd)} ${f(218 - H * 0.8)} Q100 ${f(218 - H * 1.15)} ${f(100 + Wd)} ${f(218 - H * 0.8)} Z" fill="${col}" opacity=".9"/>`;
      for (let i = -3; i <= 3; i++) s += `<path d="M100 218 L${f(100 + i * Wd / 3.2)} ${f(218 - H * 0.92)}" stroke="${shade(col, -35)}" stroke-width="1.5"/>`;
    } else {
      const depth = 1 + Math.round(p * 4), L = 22 + 34 * p;
      const br = (x, y, a, len, d) => {
        const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
        let o = `<path d="M${f(x)} ${f(y)} L${f(x2)} ${f(y2)}" stroke="${col}" stroke-width="${f(2 + d * 2.2)}" stroke-linecap="round"/>`;
        if (d <= 1) return o + `<circle class="pop" cx="${f(x2)}" cy="${f(y2)}" r="4.5" fill="${shade(col, 30)}"/>`;
        const n = r() > 0.6 ? 3 : 2;
        for (let i = 0; i < n; i++) o += br(x2, y2, a + (i - (n - 1) / 2) * rr(r, 0.45, 0.7), len * rr(r, 0.65, 0.82), d - 1);
        return o;
      };
      s += `<g class="sway" style="transform-origin:100px 218px">${br(100, 218, -Math.PI / 2, L, depth)}</g>`;
    }
    const fish = Math.floor(p * 3.99);
    const fc = ['#ff9a1f', '#3b7de2', '#f5d04c', '#e23b3b'];
    for (let i = 0; i < fish; i++) {
      const x = 30 + r() * 140, y = 40 + r() * 100, c = pick(r, fc), dir = r() > 0.5 ? 1 : -1;
      s += `<g class="pop swim" transform="translate(${f(x)} ${f(y)}) scale(${dir} 1)"><ellipse cx="0" cy="0" rx="11" ry="7" fill="${c}"/><path d="M-10 0 l-9 -7 v14z" fill="${c}"/><circle cx="5" cy="-2" r="1.8" fill="#222"/>${c === '#ff9a1f' ? '<path d="M-2 -7 v14" stroke="#fff" stroke-width="3"/>' : ''}</g>`;
    }
    if (p >= 1) s += `<path class="pop" d="M150 214 l4 -10 4 10 10 0 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6z" fill="#ff6f61"/>`;
    return s;
  }

  /* ---------- SKYLINE ---------- */
  function skyline(r, p) {
    const style = pick(r, ['glas', 'ziegel', 'deco', 'rund', 'beton']);
    const W = rr(r, 54, 88), x0 = 100 - W / 2;
    const base = { glas: '#3c5a86', ziegel: '#9c4a3a', deco: '#c7b38a', rund: '#5f6b7a', beton: '#8b9098' }[style];
    const F = 1 + Math.round(p * 11), fh = 13;
    let s = `<rect x="20" y="214" width="160" height="8" fill="#2a2f3a"/>`;
    if (p <= 0) return s + `<g class="pop"><rect x="${f(x0)}" y="204" width="${f(W)}" height="10" fill="#6b5a45"/><path d="M${f(x0 + 6)} 204 v-26 h40" stroke="#f2b632" stroke-width="3" fill="none"/></g>`;
    const top = 214 - F * fh;
    s += `<rect x="${f(x0)}" y="${f(top)}" width="${f(W)}" height="${f(F * fh)}" fill="${base}" ${style === 'rund' ? 'rx="10"' : ''}/>`;
    s += `<rect x="${f(x0 + W - 8)}" y="${f(top)}" width="8" height="${f(F * fh)}" fill="${shade(base, -25)}"/>`;
    const cols = Math.max(2, Math.floor(W / 13));
    for (let fl = 0; fl < F; fl++) {
      const y = 214 - (fl + 1) * fh + 3;
      if (style === 'glas') s += `<rect class="pop" x="${f(x0 + 4)}" y="${f(y)}" width="${f(W - 12)}" height="7" fill="${r() > 0.45 ? '#ffd76a' : '#9fc4ef'}" opacity=".9"/>`;
      else for (let c = 0; c < cols; c++) s += `<rect class="pop" x="${f(x0 + 5 + c * ((W - 12) / cols))}" y="${f(y)}" width="${f((W - 12) / cols - 4)}" height="7" fill="${r() > 0.5 ? '#ffd76a' : shade(base, -45)}"/>`;
    }
    if (style === 'deco' && F > 3) s += `<rect x="${f(x0 + 8)}" y="${f(top - 10)}" width="${f(W - 16)}" height="10" fill="${base}"/><rect x="${f(x0 + 18)}" y="${f(top - 18)}" width="${f(W - 36)}" height="8" fill="${base}"/>`;
    if (p < 1) s += `<g class="pop"><path d="M${f(x0 + W - 10)} ${f(top)} v-40 M${f(x0 + W - 34)} ${f(top - 40)} h50" stroke="#f2b632" stroke-width="3" fill="none"/><path d="M${f(x0 + W + 12)} ${f(top - 40)} v14" stroke="#ccc" stroke-width="1.5"/><rect x="${f(x0 + W + 7)}" y="${f(top - 26)}" width="10" height="6" fill="#f2b632"/></g>`;
    else {
      const crown = pick(r, ['antenne', 'garten', 'heli', 'spitze']);
      if (crown === 'antenne') s += `<g class="pop"><path d="M100 ${f(top)} v-34" stroke="#ccd" stroke-width="2.5"/><circle class="blink" cx="100" cy="${f(top - 36)}" r="4" fill="#ff4d4d"/></g>`;
      if (crown === 'garten') s += `<g class="pop">${[0, 1, 2, 3].map((i) => `<circle cx="${f(x0 + 10 + i * (W - 20) / 3)}" cy="${f(top - 7)}" r="9" fill="#4ba446"/>`).join('')}</g>`;
      if (crown === 'heli') s += `<g class="pop"><rect x="${f(x0 + 6)}" y="${f(top - 5)}" width="${f(W - 12)}" height="5" fill="#2a2f3a"/><circle cx="100" cy="${f(top - 2)}" r="10" fill="none" stroke="#f2b632" stroke-width="2"/><text x="100" y="${f(top + 1)}" font-size="9" text-anchor="middle" fill="#f2b632" font-family="sans-serif" font-weight="700">H</text></g>`;
      if (crown === 'spitze') s += `<path class="pop" d="M${f(x0 + 4)} ${f(top)} L100 ${f(top - 44)} L${f(x0 + W - 4)} ${f(top)} Z" fill="${shade(base, 20)}"/>`;
    }
    return s;
  }

  /* ---------- MISCHPULT ---------- */
  const TRACKS = ['Drums', 'Bass', 'Synth', 'Vocals', 'Gitarre', 'Keys', 'Strings', 'Bläser', 'Percussion', 'Chor', 'Pad', 'Lead'];
  function mischpult(r, p) {
    const c = pick(r, ['#ff3d7f', '#00d1ff', '#ffd23f', '#7cff6b', '#b388ff', '#ff8a3d']);
    const name = pick(r, TRACKS);
    let s = `<rect x="56" y="12" width="88" height="214" rx="10" fill="#15161c" stroke="#2c2f3a" stroke-width="2"/>`;
    s += `<rect x="64" y="20" width="72" height="18" rx="4" fill="${c}"/><text x="100" y="33" text-anchor="middle" font-size="11" font-weight="700" fill="#111" font-family="Chakra Petch, sans-serif">${name}</text>`;
    for (let i = 0; i < 3; i++) {
      const on = p > i / 3, a = -130 + (on ? rr(r, 60, 260) : 20), cx = 76 + i * 24, cy = 56;
      s += `<circle cx="${cx}" cy="${cy}" r="9" fill="#2a2d38" stroke="${on ? c : '#3a3d48'}" stroke-width="2.5"/><path d="M${cx} ${cy} l${f(Math.cos((a * Math.PI) / 180) * 7)} ${f(Math.sin((a * Math.PI) / 180) * 7)}" stroke="#eee" stroke-width="2"/>`;
    }
    const lit = Math.round(p * 12);
    for (let i = 0; i < 12; i++) {
      const y = 196 - i * 10, col = i >= 10 ? '#ff4d4d' : i >= 7 ? '#ffd23f' : '#45e06f';
      s += `<rect class="${i < lit ? 'pop led' : ''}" x="70" y="${y}" width="16" height="7" rx="2" fill="${i < lit ? col : '#262833'}" style="animation-delay:${(i * 0.04).toFixed(2)}s"/>`;
    }
    s += `<rect x="114" y="86" width="5" height="116" rx="2" fill="#0b0c10"/>`;
    const fy = 196 - p * 104;
    s += `<rect class="pop" x="104" y="${f(fy - 6)}" width="25" height="12" rx="3" fill="#d6d9e0"/><rect x="104" y="${f(fy - 1)}" width="25" height="2" fill="${c}"/>`;
    s += `<rect x="96" y="210" width="16" height="10" rx="2" fill="${p > 0 ? '#2a2d38' : '#ff4d4d'}"/><text x="104" y="218" font-size="7" text-anchor="middle" fill="#fff" font-family="sans-serif">M</text><rect x="116" y="210" width="16" height="10" rx="2" fill="${p >= 1 ? '#ffd23f' : '#2a2d38'}"/><text x="124" y="218" font-size="7" text-anchor="middle" fill="${p >= 1 ? '#111' : '#fff'}" font-family="sans-serif">S</text>`;
    if (p >= 1) s += `<g class="pop float"><path d="M156 60 v-26 l14 -4 v26" stroke="${c}" stroke-width="3" fill="none"/><ellipse cx="152" cy="61" rx="5" ry="4" fill="${c}"/><ellipse cx="166" cy="57" rx="5" ry="4" fill="${c}"/></g>`;
    return s;
  }

  /* ---------- STERNBILD ---------- */
  function sternbild(r, p) {
    const tint = pick(r, ['#ffffff', '#ffe29a', '#9be7ff', '#ffb3c7', '#c9b6ff']);
    const N = 10, pts = [];
    let x = rr(r, 40, 70), y = rr(r, 150, 200);
    for (let i = 0; i < N; i++) { pts.push([x, y]); x = Math.max(22, Math.min(178, x + rr(r, -38, 52))); y = Math.max(22, Math.min(214, y + rr(r, -46, 22))); }
    const n = Math.max(1, 1 + Math.round(p * 9));
    let s = '';
    if (p >= 1) s += `<polygon class="pop" points="${pts.map((q) => q.map(f).join(',')).join(' ')}" fill="${tint}" opacity=".07"/>`;
    for (let i = 1; i < n; i++) s += `<path class="draw" d="M${f(pts[i - 1][0])} ${f(pts[i - 1][1])} L${f(pts[i][0])} ${f(pts[i][1])}" stroke="${tint}" stroke-opacity=".55" stroke-width="1.6"/>`;
    if (n > 6) s += `<path class="draw" d="M${f(pts[1][0])} ${f(pts[1][1])} L${f(pts[5][0])} ${f(pts[5][1])}" stroke="${tint}" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="3 4"/>`;
    for (let i = 0; i < n; i++) {
      const R = i === n - 1 ? 4.5 : rr(r, 2.2, 3.6);
      s += `<circle class="pop twinkle" cx="${f(pts[i][0])}" cy="${f(pts[i][1])}" r="${f(R * 2.6)}" fill="${tint}" opacity=".16" style="animation-delay:${(r() * 3).toFixed(2)}s"/><circle class="pop" cx="${f(pts[i][0])}" cy="${f(pts[i][1])}" r="${f(R)}" fill="${tint}"/>`;
    }
    for (let i = n; i < N && p < 1; i++) s += `<circle cx="${f(pts[i][0])}" cy="${f(pts[i][1])}" r="1.2" fill="${tint}" opacity=".25"/>`;
    return s;
  }

  /* ---------- GRAFFITI ---------- */
  function graffiti(r, p, info) {
    const txt = (info && info.initials) || 'XY';
    const c1 = pick(r, ['#ff3d7f', '#00c2ff', '#ffd23f', '#7cff6b', '#b388ff', '#ff8a3d']);
    const c2 = pick(r, ['#2b2bff', '#ff2b2b', '#00a86b', '#7a1fff', '#ff6a00']);
    const T = (extra) => `<text x="100" y="150" text-anchor="middle" font-family="'Permanent Marker', 'Marker Felt', cursive" font-size="${txt.length > 1 ? 96 : 120}" ${extra}>${txt.replace(/[<>&"']/g, '')}</text>`;
    let s = '';
    if (p <= 0) return `<g class="pop" transform="rotate(-12 100 150)"><rect x="86" y="110" width="28" height="74" rx="6" fill="#c9ccd4"/><rect x="86" y="110" width="28" height="18" rx="4" fill="${c1}"/><rect x="95" y="98" width="10" height="12" rx="2" fill="#555"/></g><circle cx="128" cy="96" r="3" fill="${c1}" opacity=".6"/><circle cx="136" cy="88" r="2" fill="${c1}" opacity=".4"/>`;
    if (p >= 0.85) for (let i = 0; i < 5; i++) { const x = 60 + r() * 80; s += `<rect class="pop drip" x="${f(x)}" y="140" width="5" height="${f(rr(r, 14, 36))}" rx="2.5" fill="${c1}"/>`; }
    if (p >= 0.45) s += `<g class="pop">${T(`fill="${c2}" transform="translate(7 7)"`)}</g>`;
    if (p >= 0.25) s += `<g class="pop">${T(`fill="${c1}"`)}</g>`;
    if (p >= 0.65) s += `<g class="pop">${T(`fill="none" stroke="#111" stroke-width="3.5"`)}${T(`fill="none" stroke="#fff" stroke-width="1.2" transform="translate(-2 -2)" opacity=".8"`)}</g>`;
    else s += T(`fill="none" stroke="#111" stroke-width="2" stroke-dasharray="6 5"`);
    if (p >= 0.85) s += `<g class="pop twinkle"><path d="M40 70 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#fff"/><path d="M160 180 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#fff"/></g>`;
    if (p >= 1) s += `<g class="pop"><path d="M74 64 l8 -22 14 14 4 -20 4 20 14 -14 8 22z" fill="#ffd23f" stroke="#111" stroke-width="3"/><path d="M30 196 q70 24 150 -8 l-6 -8 m6 8 l-10 4" stroke="${c2}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
    return s;
  }

  /* ---------- Hintergründe (Board) ---------- */
  const SCN = {
    wiese: `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#e8f7ff"/></linearGradient></defs><rect width="1600" height="900" fill="url(#sk)"/><circle cx="1380" cy="140" r="70" fill="#ffe58a"/><g class="cloud"><ellipse cx="300" cy="150" rx="90" ry="28" fill="#fff"/><ellipse cx="350" cy="130" rx="60" ry="30" fill="#fff"/></g><g class="cloud c2"><ellipse cx="900" cy="100" rx="80" ry="22" fill="#fff"/><ellipse cx="940" cy="85" rx="50" ry="24" fill="#fff"/></g><path d="M0 560 Q400 430 800 540 T1600 500 V900 H0Z" fill="#9fd67a"/><path d="M0 660 Q500 560 1000 650 T1600 620 V900 H0Z" fill="#76c25a"/><path d="M0 760 Q600 700 1600 760 V900 H0Z" fill="#5fae4a"/></svg>`,
    ritter: `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb6e8"/><stop offset="1" stop-color="#dcecf8"/></linearGradient></defs><rect width="1600" height="900" fill="url(#sk)"/><g fill="#9aa7bd"><rect x="1180" y="300" width="260" height="200"/><rect x="1150" y="240" width="60" height="260"/><rect x="1410" y="240" width="60" height="260"/><rect x="1280" y="200" width="60" height="120"/><path d="M1145 240 l35 -50 35 50z M1405 240 l35 -50 35 50z M1275 200 l35 -60 35 60z"/></g><path d="M0 520 Q500 460 1000 520 T1600 500 V900H0Z" fill="#8fc46a"/><path d="M0 700 Q800 640 1600 700 V900H0Z" fill="#6fae4f"/></svg>`,
    gipfel: `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb3f2"/><stop offset="1" stop-color="#eaf5ff"/></linearGradient></defs><rect width="1600" height="900" fill="url(#sk)"/><path d="M0 520 L200 330 L380 460 L620 250 L860 450 L1080 300 L1320 470 L1600 320 V900H0Z" fill="#b8c7da"/><path d="M560 300 L620 250 L680 300 L650 290 L620 310 L590 290Z M1030 340 L1080 300 L1130 340 L1100 330 L1080 345Z" fill="#fff"/><g class="cloud"><ellipse cx="400" cy="200" rx="120" ry="26" fill="#fff" opacity=".9"/></g><g class="cloud c2"><ellipse cx="1200" cy="160" rx="100" ry="22" fill="#fff" opacity=".9"/></g><path d="M0 720 Q800 660 1600 720 V900H0Z" fill="#6aae55"/></svg>`,
    weltraum: `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1d5c"/><stop offset=".55" stop-color="#8e6bc4"/><stop offset="1" stop-color="#f3b6c8"/></linearGradient></defs><rect width="1600" height="900" fill="url(#sk)"/><g fill="#fff">${Array.from({ length: 60 }, (_, i) => `<circle class="tw" cx="${(i * 263) % 1600}" cy="${(i * 97) % 420}" r="${1 + (i % 3)}" style="animation-delay:${(i % 7) * 0.4}s"/>`).join('')}</g><circle cx="1300" cy="180" r="60" fill="#f7d9a8"/><circle cx="1280" cy="170" r="12" fill="#e8c48e"/><path d="M0 640 Q500 560 1000 620 T1600 600 V900H0Z" fill="#b59ad6"/><path d="M0 760 Q800 700 1600 760 V900H0Z" fill="#9c80c4"/></svg>`,
    riff: `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fd0d4"/><stop offset="1" stop-color="#0d6c8f"/></linearGradient></defs><rect width="1600" height="900" fill="url(#sk)"/><g fill="#fff" opacity=".12"><path d="M200 0 L320 0 L120 900 L40 900Z"/><path d="M700 0 L780 0 L640 900 L560 900Z"/><path d="M1200 0 L1300 0 L1150 900 L1060 900Z"/></g><g fill="#fff" opacity=".5">${Array.from({ length: 24 }, (_, i) => `<circle class="bub" cx="${(i * 211) % 1600}" cy="${880}" r="${3 + (i % 4) * 2}" style="animation-delay:${(i % 8) * 0.9}s"/>`).join('')}</g><path d="M0 800 Q800 740 1600 800 V900H0Z" fill="#e9d49b"/></svg>`,
    skyline: `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1330"/><stop offset=".7" stop-color="#3a2f6b"/><stop offset="1" stop-color="#e07a5f"/></linearGradient></defs><rect width="1600" height="900" fill="url(#sk)"/><circle cx="1320" cy="150" r="46" fill="#f5efe0"/><g fill="#1c2140">${Array.from({ length: 22 }, (_, i) => `<rect x="${i * 74}" y="${560 + ((i * 53) % 160)}" width="64" height="400"/>`).join('')}</g><rect y="820" width="1600" height="80" fill="#14182c"/></svg>`,
    mischpult: `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><rect width="1600" height="900" fill="#0b0b12"/><g opacity=".22"><path class="beam" d="M300 0 L120 900 L520 900Z" fill="#ff3d7f"/><path class="beam b2" d="M800 0 L620 900 L980 900Z" fill="#00d1ff"/><path class="beam" d="M1300 0 L1100 900 L1500 900Z" fill="#ffd23f"/></g><rect y="840" width="1600" height="60" fill="#16161f"/></svg>`,
    sternbild: `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><radialGradient id="sk" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#1c2a5a"/><stop offset="1" stop-color="#070b1e"/></radialGradient></defs><rect width="1600" height="900" fill="url(#sk)"/><g fill="#fff">${Array.from({ length: 140 }, (_, i) => `<circle class="tw" cx="${(i * 389) % 1600}" cy="${(i * 151) % 900}" r="${(i % 5) * 0.35 + 0.5}" opacity="${0.25 + (i % 4) * 0.15}" style="animation-delay:${(i % 9) * 0.5}s"/>`).join('')}</g></svg>`,
    graffiti: `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><pattern id="br" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="#8d4a3c"/><rect x="2" y="2" width="56" height="26" fill="#a5594a"/><rect x="62" y="2" width="56" height="26" fill="#9a5244"/><rect x="-28" y="32" width="56" height="26" fill="#9a5244"/><rect x="32" y="32" width="56" height="26" fill="#a5594a"/><rect x="92" y="32" width="56" height="26" fill="#a0564a"/></pattern></defs><rect width="1600" height="900" fill="url(#br)"/><rect y="820" width="1600" height="80" fill="#3b3b40"/></svg>`
  };

  const W = [
    { id: 'wiese', name: 'Wachstum', kurz: 'Samen werden zu Blumen und Bäumen', stufen: ['u'], draw: wiese,
      font: { d: 'Baloo 2', b: 'Nunito', q: 'Baloo+2:wght@600;800&family=Nunito:wght@400;700' },
      c: { bg: '#eaf7e4', ink: '#1f3b1a', card: '#ffffff', acc: '#3f9a3a', acc2: '#f7c32e', soft: '#d6efc9', deep: '#2d6e2a' }, rad: 22,
      w: { fig: 'Pflanze', join: 'Samen pflanzen', start: 'Dein Samen liegt in der Erde.', steps: ['Ein neues Blatt!', 'Es wächst!', 'Schon größer!', 'Frisch gegossen!'], full: 'In voller Blüte!', exit: 'Erntezeit', goalQ: 'Was soll heute bei dir wachsen?', place: 'Unsere Wiese', wait: 'Die Wiese wartet auf Samen …' },
      pool: ['Klee', 'Mohn', 'Kresse', 'Ahorn', 'Linde', 'Minze', 'Birke', 'Kamille', 'Salbei', 'Efeu', 'Distel', 'Lupine'], parts: ['#56b04a', '#f7c32e', '#e8435a'] },
    { id: 'ritter', name: 'Ritter', kurz: 'Knappen werden ausgerüstet', stufen: ['u'], draw: ritter,
      font: { d: 'Cinzel', b: 'Alegreya Sans', q: 'Cinzel:wght@700;900&family=Alegreya+Sans:wght@400;700' },
      c: { bg: '#efe6d2', ink: '#2b2218', card: '#fbf6ea', acc: '#9c2a2a', acc2: '#d39b12', soft: '#e5d6b5', deep: '#5c1b1b' }, rad: 6,
      w: { fig: 'Ritter', join: 'Als Knappe antreten', start: 'Du bist noch Knappe.', steps: ['Neue Ausrüstung!', 'Rüstung erhalten!', 'Stärker gewappnet!', 'Der Schmied nickt dir zu!'], full: 'Zum Ritter geschlagen!', exit: 'Ritterprüfung', goalQ: 'Welche Prüfung nimmst du heute an?', place: 'Unser Burghof', wait: 'Der Burghof wartet auf Knappen …' },
      pool: ['Löwe', 'Falke', 'Eiche', 'Greif', 'Wolf', 'Bär', 'Adler', 'Hirsch', 'Fuchs', 'Rabe', 'Luchs', 'Drache'], parts: ['#d39b12', '#9c2a2a', '#b9c1cc'] },
    { id: 'gipfel', name: 'Gipfel', kurz: 'Jede Seilschaft auf ihrer eigenen Route', stufen: ['u', 'm'], draw: gipfel,
      font: { d: 'Rubik', b: 'Rubik', q: 'Rubik:wght@400;600;800' },
      c: { bg: '#e6f1fb', ink: '#14304d', card: '#ffffff', acc: '#e0582b', acc2: '#3b7de2', soft: '#d3e5f6', deep: '#1d4f80' }, rad: 14,
      w: { fig: 'Route', join: 'Aufbrechen', start: 'Du stehst am Fuß deines Bergs.', steps: ['Ein Lager höher!', 'Weiter bergauf!', 'Gute Route!', 'Trittsicher!'], full: 'Gipfel erreicht!', exit: 'Gipfelbuch', goalQ: 'Welchen Gipfel nimmst du dir heute vor?', place: 'Unser Gebirge', wait: 'Die Berge warten auf Seilschaften …' },
      pool: ['Gams', 'Murmel', 'Steinbock', 'Adler', 'Edelweiß', 'Enzian', 'Firn', 'Grat', 'Fels', 'Kiesel', 'Lawine', 'Alpendohle'], parts: ['#e0582b', '#ffffff', '#3b7de2'] },
    { id: 'weltraum', name: 'Weltraum', kurz: 'Raketen werden gebaut und heben ab', stufen: ['u', 'm'], draw: weltraum,
      font: { d: 'Orbitron', b: 'Exo 2', q: 'Orbitron:wght@600;800&family=Exo+2:wght@400;700' },
      c: { bg: '#ece6f8', ink: '#1e1640', card: '#ffffff', acc: '#6a3fc4', acc2: '#ff8a3d', soft: '#ddd3f3', deep: '#2b1d5c' }, rad: 16,
      w: { fig: 'Rakete', join: 'Startrampe betreten', start: 'Deine Kapsel steht auf der Rampe.', steps: ['Bauteil montiert!', 'Systeme laufen!', 'Countdown läuft!', 'Treibstoff getankt!'], full: 'Abgehoben!', exit: 'Missionsbericht', goalQ: 'Was ist heute deine Mission?', place: 'Unser Raumhafen', wait: 'Der Raumhafen wartet auf Crews …' },
      pool: ['Komet', 'Nova', 'Orion', 'Luna', 'Vega', 'Pulsar', 'Apollo', 'Sirius', 'Nebula', 'Quasar', 'Saturn', 'Meteor'], parts: ['#ffd23f', '#ffffff', '#ff8a3d'] },
    { id: 'riff', name: 'Korallenriff', kurz: 'Korallen wachsen, Fische ziehen ein', stufen: ['u'], draw: riff,
      font: { d: 'Fredoka', b: 'Nunito', q: 'Fredoka:wght@500;700&family=Nunito:wght@400;700' },
      c: { bg: '#e0f6f7', ink: '#0b3a4a', card: '#ffffff', acc: '#0d8fa8', acc2: '#ff6f61', soft: '#c7eef0', deep: '#0d6c8f' }, rad: 24,
      w: { fig: 'Riff', join: 'Ins Riff tauchen', start: 'Ein kleiner Korallenpolyp sitzt im Sand.', steps: ['Dein Riff wächst!', 'Neue Bewohner!', 'Es blubbert!', 'Noch bunter!'], full: 'Ein lebendiges Riff!', exit: 'Logbuch', goalQ: 'Was soll heute in deinem Riff wachsen?', place: 'Unser Riff', wait: 'Das Riff wartet auf Taucher …' },
      pool: ['Clownfisch', 'Krake', 'Seestern', 'Rochen', 'Seepferd', 'Delfin', 'Qualle', 'Garnele', 'Muräne', 'Schildkröte', 'Wal', 'Hummer'], parts: ['#ffffff', '#ff6f61', '#ffd23f'] },
    { id: 'skyline', name: 'Skyline', kurz: 'Stockwerk für Stockwerk entsteht eine Stadt', stufen: ['m', 'o'], draw: skyline,
      font: { d: 'Archivo', b: 'Archivo', q: 'Archivo:wght@400;600;800' },
      c: { bg: '#eceef4', ink: '#141a2e', card: '#ffffff', acc: '#e07a5f', acc2: '#3d5a80', soft: '#dde1ea', deep: '#0d1330' }, rad: 4,
      w: { fig: 'Gebäude', join: 'Bauplatz sichern', start: 'Dein Fundament ist gegossen.', steps: ['Neues Stockwerk!', 'Rohbau wächst!', 'Licht an!', 'Statik passt!'], full: 'Richtfest!', exit: 'Bauabnahme', goalQ: 'Was baust du heute?', place: 'Unsere Skyline', wait: 'Die Baustelle wartet …' },
      pool: ['Atlas', 'Loft', 'Pier', 'Kuppel', 'Brücke', 'Hafen', 'Kran', 'Fassade', 'Plaza', 'Tower', 'Atrium', 'Viadukt'], parts: ['#ffd76a', '#e07a5f', '#ffffff'] },
    { id: 'mischpult', name: 'Mischpult', kurz: 'Spuren werden zu einem Track gemischt', stufen: ['m', 'o'], draw: mischpult,
      font: { d: 'Chakra Petch', b: 'Chakra Petch', q: 'Chakra+Petch:wght@400;600;700' },
      c: { bg: '#15151d', ink: '#f2f2f7', card: '#1f2029', acc: '#ff3d7f', acc2: '#00d1ff', soft: '#2a2b36', deep: '#0b0b12' }, rad: 10, dark: true,
      w: { fig: 'Spur', join: 'Spur anlegen', start: 'Deine Spur ist noch stumm.', steps: ['Pegel steigt!', 'Sound sitzt!', 'Mix wird voller!', 'Sauber eingepegelt!'], full: 'Deine Spur ist im Mix!', exit: 'Mixdown', goalQ: 'Welche Spur nimmst du heute auf?', place: 'Unser Mix', wait: 'Das Pult wartet auf Spuren …' },
      pool: ['Bass', 'Beat', 'Echo', 'Hall', 'Loop', 'Groove', 'Chorus', 'Riff', 'Synth', 'Tempo', 'Delay', 'Reverb'], parts: ['#ff3d7f', '#00d1ff', '#ffd23f'] },
    { id: 'sternbild', name: 'Sternbild', kurz: 'Punkte verbinden sich zu Sternbildern', stufen: ['o', 'm'], draw: sternbild,
      font: { d: 'Cormorant Garamond', b: 'Inter', q: 'Cormorant+Garamond:wght@500;700&family=Inter:wght@400;600' },
      c: { bg: '#0c1230', ink: '#eef1ff', card: '#141c40', acc: '#ffe29a', acc2: '#9be7ff', soft: '#1e2850', deep: '#070b1e' }, rad: 12, dark: true,
      w: { fig: 'Sternbild', join: 'Ersten Stern setzen', start: 'Ein erster Stern leuchtet.', steps: ['Ein neuer Stern ist verbunden.', 'Das Bild wird klarer.', 'Eine weitere Verbindung.'], full: 'Dein Sternbild ist vollständig.', exit: 'Reflexion', goalQ: 'Welches Ziel setzt du dir heute?', place: 'Unser Himmel', wait: 'Der Himmel ist noch dunkel …' },
      pool: ['Lyra', 'Wega', 'Draco', 'Kassiopeia', 'Atair', 'Deneb', 'Rigel', 'Capella', 'Polaris', 'Antares', 'Orion', 'Andromeda'], parts: ['#ffe29a', '#ffffff', '#9be7ff'] },
    { id: 'graffiti', name: 'Graffiti', kurz: 'Aus Skizzen werden fertige Pieces', stufen: ['m', 'o'], draw: graffiti,
      font: { d: 'Permanent Marker', b: 'Rubik', q: 'Permanent+Marker&family=Rubik:wght@400;600;800' },
      c: { bg: '#2a2a2f', ink: '#f5f5f5', card: '#34343b', acc: '#ffd23f', acc2: '#ff3d7f', soft: '#404048', deep: '#1a1a1e' }, rad: 8, dark: true,
      w: { fig: 'Piece', join: 'Wand reservieren', start: 'Deine Spraydose ist geschüttelt.', steps: ['Neue Farbschicht!', 'Fett!', 'Outline sitzt!', 'Sauberer Strich!'], full: 'Piece fertig!', exit: 'Signatur', goalQ: 'Was bringst du heute an die Wand?', place: 'Unsere Wand', wait: 'Die Wand ist noch leer …' },
      pool: ['Neon', 'Ink', 'Spray', 'Flow', 'Krone', 'Blitz', 'Drip', 'Fade', 'Chrome', 'Wildstyle', 'Kappa', 'Outline'], parts: ['#ffd23f', '#ff3d7f', '#00c2ff'] }
  ];
  W.forEach((w) => { w.scene = SCN[w.id]; });
  window.LW_WORLDS = W;
})();
