document.head.insertAdjacentHTML('beforeend', '<style>html,body{height:100% !important;margin:0;overflow:hidden}</style>');

const uiRoom = RoomScene.prototype.create;

RoomScene.prototype.create = function () {
  uiRoom.call(this);
  this.cameras.main.setBackgroundColor('#544a7d');

  // Magic gem instead of the thumb
  this.tweens.killTweensOf(this.arrow);
  this.arrow.destroy();
  const ring = this.add.circle(0, 0, 20).setStrokeStyle(3, 0xffe6a3);
  const glow = this.add.circle(0, 0, 18, 0xffe6a3, 0.35);
  const gem = this.add.graphics();
  gem.fillStyle(0xfff6dc).fillTriangle(-11, 0, 0, -16, 11, 0);
  gem.fillStyle(0xf7b8d8).fillTriangle(-11, 0, 0, 16, 11, 0);
  gem.lineStyle(2, 0xffffff).strokePoints([{ x: 0, y: -16 }, { x: 11, y: 0 }, { x: 0, y: 16 }, { x: -11, y: 0 }], true);
  this.arrow = this.add.container(0, 0, [glow, ring, gem]).setDepth(11).setSize(60, 60)
    .setInteractive({ useHandCursor: true });
  this.arrow.on('pointerdown', () => this.next.emit('pointerdown'));
  this.tweens.add({ targets: gem, y: -9, yoyo: true, repeat: -1, duration: 800, ease: 'Sine.easeInOut' });
  this.tweens.add({ targets: ring, scale: 1.8, alpha: 0, repeat: -1, duration: 1400 });

  // Rounded glowing button with smooth hover crossfade and press feedback
  const drawPill = (g, hover) => {
    for (let i = 4; i > 0; i--) g.lineStyle(i * 4, 0xffe2a8, hover ? 0.18 : 0.09).strokeRoundedRect(-140, -26, 280, 52, 26);
    g.fillStyle(hover ? 0xfff6e6 : 0xfde8f1).fillRoundedRect(-140, -26, 280, 52, 26);
    g.lineStyle(2, 0xffffff).strokeRoundedRect(-140, -26, 280, 52, 26);
  };
  const pill = this.add.graphics({ x: 480, y: 485 }).setDepth(11.5);
  const pillHover = this.add.graphics({ x: 480, y: 485 }).setDepth(11.6).setAlpha(0);
  drawPill(pill, false);
  drawPill(pillHover, true);

  const setPillHover = (on) => {
    this.tweens.killTweensOf(pillHover, 'alpha');
    this.tweens.add({ targets: pillHover, alpha: on ? 1 : 0, duration: 160, ease: easeOutUI });
  };
  const nextFx = pressFeedback(this, [pill, pillHover, this.next], setPillHover);
  this.next.setBackgroundColor('rgba(0,0,0,0)');
  this.next.on('pointerover', nextFx.over);
  this.next.on('pointerout', nextFx.out);
  this.next.on('pointerdown', nextFx.down);
  this.next.on('pointerup', nextFx.up);
  this.hint.setBackgroundColor('rgba(255,255,255,0.75)');

  this.refresh();
};
