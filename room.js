class RoomScene extends Phaser.Scene {
  constructor() {
    super('Room');
  }

  create() {
    const g = this.add.graphics();
    const box = (color, x, y, w, h, r = 8) =>
      g.fillStyle(color).fillRoundedRect(x, y, w, h, r);

    // A 3D-looking block: shadow, front side, then top
    const block = (top, side, x, y, w, d, h) => {
      g.fillStyle(0x3d3159, 0.2).fillRoundedRect(x + 10, y + 10, w, d, 10);
      box(side, x, y + d - h - 8, w, h + 8);
      box(top, x, y - h, w, d);
    };

    // Wall and floor
    box(0x8f7fb0, 40, 20, 880, 130, 16);
    box(0x7d6c9f, 40, 132, 880, 12, 0);
    box(0xd9b8a7, 40, 144, 880, 366, 4);
    g.lineStyle(2, 0xc7a292);
    for (let y = 175; y < 510; y += 35) g.lineBetween(40, y, 920, y);

    // Rug
    box(0xb9a3d0, 345, 310, 270, 150, 60);
    box(0xd3c0e3, 367, 328, 226, 114, 45);

    // Window and balcony door
    box(0xfde6c8, 400, 35, 160, 85);
    box(0x2b2545, 408, 43, 144, 69, 4);
    g.fillStyle(0xfff1d6).fillCircle(525, 65, 13);
    box(0xfde6c8, 477, 43, 6, 69, 0);
    box(0xfde6c8, 585, 40, 80, 100);
    box(0x4a3f6b, 593, 48, 64, 92, 4);
    g.fillStyle(0xffd9a0).fillCircle(645, 98, 4);

    // Two almirahs
    [60, 810].forEach(x => {
      block(0xb89080, 0x9c7568, x, 150, 90, 35, 100);
      g.lineStyle(3, 0x6f5049).lineBetween(x + 45, 90, x + 45, 180);
      g.fillStyle(0xfde6c8).fillCircle(x + 37, 135, 4).fillCircle(x + 53, 135, 4);
    });

    // Two study tables with laptop, books and chair
    [200, 620].forEach(x => {
      block(0xb89080, 0x8a6a62, x, 185, 140, 55, 40);
      box(0x4a3f6b, x + 45, 130, 55, 36, 4);
      box(0xbfe3ef, x + 49, 134, 47, 28, 2);
      box(0x9e93b8, x + 42, 166, 61, 9, 3);
      box(0x8fb8a8, x + 108, 162, 26, 9, 2);
      box(0xe8a6a6, x + 110, 173, 26, 9, 2);
      block(0x9b88b8, 0x7d6a99, x + 45, 255, 55, 35, 20);
    });

    // Two beds: yours (blue) and roommate's (pink)
    [[60, 0xa9c4d9], [770, 0xe8b7b9]].forEach(([x, blanket]) => {
      block(0xfff4e8, 0x8a6a62, x, 285, 130, 200, 25);
      box(blanket, x, 340, 130, 120, 10);
      box(0xffffff, x + 22, 270, 86, 45, 18);
    });
    box(0x3d3159, 815, 380, 24, 42, 5);

    // Shared kettle table
    block(0xb89080, 0x8a6a62, 450, 170, 60, 35, 35);
    box(0xf4efe9, 462, 120, 34, 36, 14);
    box(0xf4efe9, 493, 130, 14, 8, 3);
    g.fillStyle(0x3d3159).fillCircle(473, 136, 2).fillCircle(485, 136, 2);

    // Dustbin and paper
    g.fillStyle(0x6f6685).fillCircle(665, 475, 24);
    g.fillStyle(0x4a3f6b).fillCircle(665, 470, 17);
    g.fillStyle(0xfff4e8).fillCircle(630, 492, 7);

    // Sleepy moon cat on the window
    g.fillStyle(0xf6d9b0).fillEllipse(438, 108, 44, 22).fillCircle(419, 102, 11);
    g.fillTriangle(409, 97, 412, 84, 419, 93).fillTriangle(419, 93, 427, 84, 429, 97);
    g.lineStyle(2, 0x3d3159).lineBetween(413, 102, 417, 102).lineBetween(422, 102, 426, 102);
    const zzz = this.add.text(408, 68, 'z z', { fontSize: '14px', color: '#fff4e0' });
    this.tweens.add({ targets: zzz, y: 52, alpha: 0, repeat: -1, duration: 2200 });

    // Lamps and fairy lights
    [222, 642].forEach(x => {
      const glow = this.add.circle(x, 145, 55, 0xffdf9e, 0.2);
      this.add.circle(x, 145, 10, 0xfde6c8);
      this.tweens.add({ targets: glow, alpha: 0.5, yoyo: true, repeat: -1, duration: 1800 });
    });
    for (let x = 65; x <= 900; x += 38) {
      const light = this.add.circle(x, 27 + (x % 3) * 4, 4, 0xfff1b8);
      this.tweens.add({ targets: light, alpha: 0.25, yoyo: true, repeat: -1,
        duration: Phaser.Math.Between(700, 1800) });
    }

    this.add.text(480, 525, 'Room 345  •  Exam week, Day 1', {
      fontFamily: 'Georgia, serif', fontSize: '18px', color: '#f3e3f1'
    }).setOrigin(0.5);

    this.cameras.main.fadeIn(900, 43, 37, 69);
  }
}
