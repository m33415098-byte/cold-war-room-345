// Indie narrative art-direction tokens & custom UI drawing helpers for Cold War, Room 345
window.THEME = {
  night: 0x0f1523,
  nightHex: '#0F1523',
  shadow: 0x161f31,
  shadowHex: '#161F31',
  slate: 0x243047,
  slateHex: '#243047',
  slateLight: 0x364663,
  slateLightHex: '#364663',
  rain: 0x7a96ba,
  rainHex: '#7A96BA',
  border: 0x526482,
  borderHex: '#526482',
  muted: '#A8B5C9',
  amber: 0xf2b661,
  amberHex: '#F2B661',
  amberSoft: 0xffdea6,
  amberDim: 0xb8813a,
  paper: 0xefe7d6,
  paperHex: '#EFE7D6',
  stress: 0xc25951,
  stressHex: '#C25951',
  sage: 0x72a392,
  sageHex: '#72A392',
  rose: 0xb57d86,
  roseHex: '#B57D86',
  blue: 0x6a90b5,
  blueHex: '#6A90B5',
  fontDisplay: '"Fraunces", Georgia, serif',
  fontBody: '"IBM Plex Sans", system-ui, -apple-system, sans-serif'
};

const reduceMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const cubicBezier = (x1, y1, x2, y2) => t => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  let u = t;
  for (let i = 0; i < 6; i++) {
    const x = ((ax * u + bx) * u + cx) * u - t;
    const dx = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(x) < 1e-5 || Math.abs(dx) < 1e-5) break;
    u -= x / dx;
  }
  return ((ay * u + by) * u + cy) * u;
};

// Matches CSS cubic-bezier(0.23, 1, 0.32, 1)
const easeOutUI = cubicBezier(0.23, 1, 0.32, 1);

// Persistent mute toggle
window.gameMuted = false;
try { window.gameMuted = localStorage.getItem('room345muted') === '1'; } catch (e) {}

window.toggleMute = function () {
  window.gameMuted = !window.gameMuted;
  try { localStorage.setItem('room345muted', window.gameMuted ? '1' : '0'); } catch (e) {}
  return window.gameMuted;
};

// Preload helper for all illustrated game assets
window.preloadIllustratedAssets = function (scene) {
  if (!scene.textures.exists('title_bg_img')) scene.load.image('title_bg_img', 'assets/title_bg.jpg');
  if (!scene.textures.exists('room_bg_img')) scene.load.image('room_bg_img', 'assets/room_bg.jpg');
  if (!scene.textures.exists('char_player')) scene.load.image('char_player', 'assets/player.png');
  if (!scene.textures.exists('char_tara')) scene.load.image('char_tara', 'assets/tara.png');
  if (!scene.textures.exists('char_tara_hurt')) scene.load.image('char_tara_hurt', 'assets/tara_hurt.png');
  if (!scene.textures.exists('port_tara_warm')) scene.load.image('port_tara_warm', 'assets/portrait_tara_warm.jpg');
  if (!scene.textures.exists('port_tara_talk')) scene.load.image('port_tara_talk', 'assets/portrait_tara_talk.jpg');
  if (!scene.textures.exists('port_tara_hurt')) scene.load.image('port_tara_hurt', 'assets/portrait_tara_hurt.jpg');
  if (!scene.textures.exists('port_player')) scene.load.image('port_player', 'assets/portrait_player.jpg');
  if (!scene.textures.exists('port_player_stressed')) scene.load.image('port_player_stressed', 'assets/portrait_player_stressed.jpg');
};

// Custom editorial indie journal panel (rounded dark slate, hairline brass trim, subtle corner ticks)
window.drawPixelPanel = function (g, x, y, w, h, opts = {}) {
  const fill = opts.fill !== undefined ? opts.fill : THEME.shadow;
  const alpha = opts.alpha !== undefined ? opts.alpha : 0.94;
  const border = opts.border !== undefined ? opts.border : THEME.border;
  const r = opts.radius !== undefined ? opts.radius : 12;
  const left = x - w / 2;
  const top = y - h / 2;

  g.clear();
  if (opts.shadow !== false) {
    g.fillStyle(0x070a12, 0.52).fillRoundedRect(left + 2, top + 8, w, h, r);
  }
  g.fillStyle(fill, alpha).fillRoundedRect(left, top, w, h, r);
  g.lineStyle(1.5, border, 0.72).strokeRoundedRect(left, top, w, h, r);
  // Subtle warm top highlight rule
  g.lineStyle(1, THEME.amber, opts.accent !== false ? 0.35 : 0.14);
  g.beginPath();
  g.moveTo(left + r + 8, top + 1);
  g.lineTo(left + w - r - 8, top + 1);
  g.strokePath();
  // Fine inner frame corner ticks for handcrafted journal feel
  if (opts.corners !== false) {
    const tk = 10;
    const ox = left + 8, oy = top + 8, ex = left + w - 8, ey = top + h - 8;
    g.lineStyle(1.2, THEME.amber, 0.42);
    g.beginPath();
    g.moveTo(ox, oy + tk); g.lineTo(ox, oy); g.lineTo(ox + tk, oy);
    g.moveTo(ex - tk, oy); g.lineTo(ex, oy); g.lineTo(ex, oy + tk);
    g.moveTo(ox, ey - tk); g.lineTo(ox, ey); g.lineTo(ox + tk, ey);
    g.moveTo(ex - tk, ey); g.lineTo(ex, ey); g.lineTo(ex, ey - tk);
    g.strokePath();
  }
};

// Custom editorial button frame centered at (0, 0)
window.drawPixelButton = function (g, w, h, state = 'idle') {
  const left = -w / 2;
  const top = -h / 2;
  const r = Math.min(10, h / 2);
  const isFocus = state === 'focus' || state === 'hover';
  const isPrimary = state === 'primary';
  const isDanger = state === 'danger';

  let fill = THEME.shadow;
  let fillAlpha = 0.88;
  let border = THEME.border;
  let borderAlpha = 0.65;
  let bw = 1.25;

  if (isPrimary) {
    fill = THEME.amber;
    fillAlpha = 1;
    border = THEME.amberSoft;
    borderAlpha = 0.95;
    bw = 1.5;
  } else if (isDanger) {
    fill = THEME.stress;
    fillAlpha = 1;
    border = THEME.paper;
    borderAlpha = 0.7;
    bw = 1.5;
  } else if (isFocus) {
    fill = THEME.slate;
    fillAlpha = 0.96;
    border = THEME.amber;
    borderAlpha = 1;
    bw = 1.75;
  }

  g.clear();
  if (isPrimary || isFocus) {
    g.fillStyle(THEME.amber, isPrimary ? 0.14 : 0.08).fillRoundedRect(left - 2, top - 2, w + 4, h + 4, r + 2);
  }
  g.fillStyle(fill, fillAlpha).fillRoundedRect(left, top, w, h, r);
  g.lineStyle(bw, border, borderAlpha).strokeRoundedRect(left, top, w, h, r);
  // Subtle left amber accent bar on focused secondary buttons
  if (isFocus && !isPrimary) {
    g.fillStyle(THEME.amber, 1).fillRoundedRect(left + 5, top + 7, 3, h - 14, 1.5);
  }
};

// Shared press/hover motion helper
window.pressFeedback = function (scene, targets, onHover) {
  const still = reduceMotion();
  const hoverScale = still ? 1 : 1.015;
  const pressScale = still ? 1 : 0.975;
  const animate = (scale, duration) => {
    targets.forEach(t => {
      if (!t || !t.scene) return;
      scene.tweens.killTweensOf(t, 'scaleX,scaleY');
      scene.tweens.add({ targets: t, scaleX: scale, scaleY: scale, duration, ease: easeOutUI });
    });
  };
  return {
    over: () => { if (onHover) onHover(true); if (!still) animate(hoverScale, 140); },
    out: () => { if (onHover) onHover(false); animate(1, 140); },
    down: () => animate(pressScale, 100),
    up: () => animate(hoverScale, 140)
  };
};

// Helper kept for crisp procedural mini-game icon canvas textures
window.makePixelTexture = function (scene, key, w, h, drawFn) {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  drawFn(ctx, w, h);
  tex.refresh();
  return key;
};

// Shared CSS reset & indie typography variables
if (!document.getElementById('room345-theme-style')) {
  document.head.insertAdjacentHTML('beforeend', `<style id="room345-theme-style">
    :root {
      --night: #0F1523;
      --shadow: #161F31;
      --slate: #243047;
      --border: #526482;
      --muted: #A8B5C9;
      --amber: #F2B661;
      --paper: #EFE7D6;
      --stress: #C25951;
      --sage: #72A392;
      --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
      --font-display: "Fraunces", Georgia, serif;
      --font-body: "IBM Plex Sans", system-ui, -apple-system, sans-serif;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--night) !important;
      color: var(--paper);
      font-family: var(--font-body);
    }
    canvas {
      display: block;
    }
  </style>`);
}
