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

RoomScene.prototype.panel = function (title, body, buttons) {
  this.busy = true;
  this.target = null;
  const items = [this.add.rectangle(480, 270, 960, 540, 0x8f86c4, 0.35).setInteractive()];
  const card = this.add.graphics();
  pearl(card, 130, 55, 700, 430, 36, 0.85);
  items.push(card);
  const style = { fontFamily: 'Georgia, serif', color: '#3d3159', align: 'center', wordWrap: { width: 620 } };
  items.push(this.add.text(480, 100, title, { ...style, fontSize: '28px' }).setOrigin(0.5));
  items.push(this.add.text(480, 180, body, { ...style, fontSize: '19px' }).setOrigin(0.5));
  buttons.forEach(([label, action], i) => {
    const y = 265 + i * 55;
    const back = this.add.graphics();
    const draw = hover => {
      back.clear();
      if (hover) pearl(back, 170, y - 22, 620, 44, 22, 1);
      else back.fillStyle(0xffffff, 0.6).fillRoundedRect(170, y - 22, 620, 44, 22);
    };
    draw(false);
    const b = this.add.text(480, y, label, { ...style, fontSize: '17px', fixedWidth: 620,
      padding: { y: 11 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    b.on('pointerdown', () => {
      items.forEach(o => o.destroy());
      this.busy = false;
      action();
    });
    b.on('pointerover', () => draw(true));
    b.on('pointerout', () => draw(false));
    items.push(back, b);
  });
  items.forEach(o => o.setDepth(20));
};
