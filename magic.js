document.head.insertAdjacentHTML('beforeend', '<style>body{background:linear-gradient(135deg,#f6d9c4,#e9cfe8,#c7daf2,#b9b3da) !important}</style>');

function paintMagic(scene, strength) {
  const wash = scene.add.graphics().setDepth(3);
  [[140, 90, 0xffe2a8], [420, 60, 0xf7c4dd], [800, 120, 0xb8d8ff], [200, 430, 0xcbb8f5],
    [560, 330, 0xffd6e7], [860, 440, 0xffe9b8]].forEach(([x, y, color]) => {
    for (let r = 190; r > 30; r -= 20) wash.fillStyle(color, strength).fillCircle(x, y, r);
  });

  for (let i = 0; i < 45; i++) {
    const x = Phaser.Math.Between(20, 940), y = Phaser.Math.Between(20, 520);
    const spark = scene.add.circle(x, y, Phaser.Math.FloatBetween(1.2, 3.2), 0xffe6a3, 0.9).setDepth(35);
    scene.tweens.add({ targets: spark, y: y - Phaser.Math.Between(20, 60), alpha: 0, yoyo: true, repeat: -1,
      duration: Phaser.Math.Between(1800, 4000), delay: Phaser.Math.Between(0, 2000) });
  }
}

const magicRoom = RoomScene.prototype.create;
RoomScene.prototype.create = function () {
  magicRoom.call(this);
  paintMagic(this, 0.014);
};

document.addEventListener('DOMContentLoaded', () => {
  const magicTitle = TitleScene.prototype.create;
  TitleScene.prototype.create = function () {
    magicTitle.call(this);
    paintMagic(this, 0.012);
  };
});

const pearl = (g, x, y, w, h, r, alpha) => {
  for (let i = 4; i > 0; i--) {
    g.lineStyle(i * 4, 0xffe2a8, 0.09).strokeRoundedRect(x, y, w, h, r);
  }
  g.fillGradientStyle(0xfff3df, 0xfde4f0, 0xe3ecff, 0xeee4ff, alpha).fillRect(x + r / 2, y + r / 2, w - r, h - r);
  g.fillStyle(0xfffaf4, alpha * 0.8).fillRoundedRect(x, y, w, h, r);
  g.lineStyle(2, 0xffffff, 1).strokeRoundedRect(x, y, w, h, r);
};

const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
// Matches --ease-out: cubic-bezier(0.23, 1, 0.32, 1)
const easeOutUI = cubicBezier(0.23, 1, 0.32, 1);

const pressFeedback = (scene, targets, isHover) => {
  const still = reduceMotion();
  const hoverScale = still ? 1 : 1.02;
  const pressScale = still ? 1 : 0.97;
  const animate = (scale, duration) => {
    targets.forEach(t => {
      if (!t || !t.scene) return;
      scene.tweens.killTweensOf(t, 'scaleX,scaleY');
      scene.tweens.add({ targets: t, scaleX: scale, scaleY: scale, duration, ease: easeOutUI });
    });
  };
  return {
    over: () => { if (isHover) isHover(true); if (!still) animate(hoverScale, 160); },
    out: () => { if (isHover) isHover(false); animate(1, 160); },
    down: () => animate(pressScale, 110),
    up: () => animate(hoverScale, 160)
  };
};

RoomScene.prototype.panel = function (title, body, buttons) {
  this.busy = true;
  this.target = null;
  const still = reduceMotion();
  const backdrop = this.add.rectangle(480, 270, 960, 540, 0x8f86c4, 0.35).setInteractive().setAlpha(0);
  const card = this.add.graphics({ x: 480, y: 270 }).setAlpha(0).setScale(still ? 1 : 0.96);
  pearl(card, -350, -215, 700, 430, 36, 0.85);
  const style = { fontFamily: 'Georgia, serif', color: '#3d3159', align: 'center', wordWrap: { width: 620 } };
  const titleText = this.add.text(480, 100, title, { ...style, fontSize: '28px' }).setOrigin(0.5)
    .setAlpha(0).setScale(still ? 1 : 0.96);
  const bodyText = this.add.text(480, 180, body, { ...style, fontSize: '19px' }).setOrigin(0.5)
    .setAlpha(0).setScale(still ? 1 : 0.96);
  const items = [backdrop, card, titleText, bodyText];

  let closing = false;
  const closeAndRun = (action) => {
    if (closing) return;
    closing = true;
    const finish = () => {
      items.forEach(o => { if (o && o.scene) o.destroy(); });
      this.busy = false;
      action();
    };
    if (still) {
      this.tweens.add({ targets: items, alpha: 0, duration: 150, ease: easeOutUI, onComplete: finish });
    } else {
      this.tweens.add({ targets: backdrop, alpha: 0, duration: 160, ease: easeOutUI });
      this.tweens.add({
        targets: items.slice(1), alpha: 0, scaleX: 0.96, scaleY: 0.96,
        duration: 160, ease: easeOutUI, onComplete: finish
      });
    }
  };

  this.tweens.add({ targets: backdrop, alpha: 1, duration: 240, ease: easeOutUI });
  this.tweens.add({
    targets: [card, titleText, bodyText],
    alpha: 1, scaleX: 1, scaleY: 1, duration: 250, ease: easeOutUI
  });

  buttons.forEach(([label, action], i) => {
    const y = 265 + i * 55;
    const back = this.add.graphics({ x: 480, y }).setAlpha(0).setScale(still ? 1 : 0.96);
    back.fillStyle(0xffffff, 0.6).fillRoundedRect(-310, -22, 620, 44, 22);
    const glow = this.add.graphics({ x: 480, y }).setAlpha(0).setScale(still ? 1 : 0.96);
    pearl(glow, -310, -22, 620, 44, 22, 1);

    const b = this.add.text(480, y, label, { ...style, fontSize: '17px', fixedWidth: 620,
      padding: { y: 11 } }).setOrigin(0.5).setAlpha(0).setScale(still ? 1 : 0.96)
      .setInteractive({ useHandCursor: true });

    const delay = still ? 0 : 40 + i * 30;
    this.tweens.add({ targets: [back, b], alpha: 1, scaleX: 1, scaleY: 1, duration: 220, delay, ease: easeOutUI });
    this.tweens.add({ targets: glow, scaleX: 1, scaleY: 1, duration: 220, delay, ease: easeOutUI });

    const setHover = (on) => {
      if (closing || !glow.scene) return;
      this.tweens.killTweensOf(glow, 'alpha');
      this.tweens.add({ targets: glow, alpha: on ? 1 : 0, duration: 160, ease: easeOutUI });
    };
    const fx = pressFeedback(this, [back, glow, b], setHover);

    b.on('pointerdown', () => { fx.down(); closeAndRun(action); });
    b.on('pointerover', fx.over);
    b.on('pointerout', fx.out);
    items.push(back, glow, b);
  });
  items.forEach(o => o.setDepth(20));
};
