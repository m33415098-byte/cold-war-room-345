const buildRoom = RoomScene.prototype.create;

RoomScene.prototype.create = function () {
  buildRoom.call(this);

  const hair = this.add.circle(0, -42, 17, 0x4a3550);
  const face = this.add.circle(0, -38, 13, 0xf2c9a8);
  const eyes = [-5, 5].map(x => this.add.circle(x, -39, 2, 0x3d3159));
  const body = this.add.ellipse(0, -14, 28, 32, 0x8fb8d8);
  const shadow = this.add.ellipse(0, 2, 30, 10, 0x3d3159, 0.25);
  this.look = this.add.container(0, 0, [body, hair, face, ...eyes]);
  this.player = this.add.container(480, 420, [shadow, this.look]).setDepth(5);

  // Places you cannot walk through: [x1, y1, x2, y2]
  this.walls = [
    [60, 150, 150, 185], [810, 150, 900, 185],
    [200, 145, 340, 240], [620, 145, 760, 240],
    [245, 235, 300, 290], [665, 235, 720, 290],
    [60, 260, 190, 485], [770, 260, 900, 485],
    [450, 135, 510, 205], [641, 451, 689, 499]
  ];

  this.spots = [
    [270, 310, 'My desk... I really need to study.'],
    [208, 380, 'My bed. Five more minutes?'],
    [480, 222, 'My kettle. MY kettle. ...It is fine.'],
    [420, 165, 'Moon cat is sleeping. Lucky.'],
    [752, 380, 'Their phone is still glowing.']
  ];

  this.keys = this.input.keyboard.addKeys('W,A,S,D,E,UP,DOWN,LEFT,RIGHT');
  this.target = null;

  this.hint = this.add.text(0, 0, 'Press E ✨', {
    fontFamily: 'Georgia, serif', fontSize: '15px', color: '#3d3159',
    backgroundColor: '#fde6c8', padding: { x: 8, y: 4 }
  }).setOrigin(0.5).setDepth(10).setVisible(false).setInteractive();

  this.cloud = this.add.text(480, 480, '', {
    fontFamily: 'Georgia, serif', fontSize: '18px', color: '#3d3159',
    backgroundColor: '#fff8ff', padding: { x: 16, y: 10 }
  }).setOrigin(0.5).setDepth(10).setVisible(false);

  this.think = () => {
    if (!this.near) return;
    this.cloud.setText('💭 ' + this.near[2]).setVisible(true);
    if (this.cloudTimer) this.cloudTimer.remove();
    this.cloudTimer = this.time.delayedCall(2500, () => this.cloud.setVisible(false));
  };

  this.hint.on('pointerdown', this.think);
  this.input.on('pointerdown', (p, over) => {
    if (!over.length) this.target = { x: p.worldX, y: p.worldY };
  });
};

RoomScene.prototype.update = function (time, delta) {
  const k = this.keys, p = this.player;
  let dx = (k.D.isDown || k.RIGHT.isDown) - (k.A.isDown || k.LEFT.isDown);
  let dy = (k.S.isDown || k.DOWN.isDown) - (k.W.isDown || k.UP.isDown);

  if (dx || dy) {
    this.target = null;
  } else if (this.target) {
    const tx = this.target.x - p.x, ty = this.target.y - p.y;
    if (Math.hypot(tx, ty) < 6) this.target = null;
    else { dx = tx; dy = ty; }
  }

  const length = Math.hypot(dx, dy);
  if (length) {
    const step = 0.18 * Math.min(delta, 40);
    const free = (x, y) => x > 55 && x < 905 && y > 160 && y < 505 &&
      !this.walls.some(w => x > w[0] - 12 && x < w[2] + 12 && y > w[1] - 12 && y < w[3] + 12);
    const nx = p.x + dx / length * step, ny = p.y + dy / length * step;
    if (free(nx, p.y)) p.x = nx;
    if (free(p.x, ny)) p.y = ny;
  }
  this.look.y = length ? -Math.abs(Math.sin(time / 90)) * 5 : 0;

  this.near = this.spots.find(s => Math.hypot(s[0] - p.x, s[1] - p.y) < 50);
  this.hint.setVisible(!!this.near).setPosition(p.x, p.y - 75);
  if (Phaser.Input.Keyboard.JustDown(k.E)) this.think();
};
