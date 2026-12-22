class RoomScene extends Phaser.Scene {
  constructor() {
    super('Room');
  }

  create() {
    const g = this.add.graphics();
    const box = (color, x, y, w, h, r = 8) =>
      g.fillStyle(color).fillRoundedRect(x, y, w, h, r);

    // Wall and wooden floor
    box(0x8f7fb0, 40, 30, 880, 120, 16);
    box(0xd9b8a7, 40, 140, 880, 370, 4);
    g.lineStyle(2, 0xc7a292);
    for (let y = 175; y < 510; y += 35) g.lineBetween(40, y, 920, y);

    // Rug
    box(0xb9a3d0, 340, 300, 280, 150, 60);
    box(0xd3c0e3, 362, 318, 236, 114, 45);

    // Night window with moon
    box(0xfde6c8, 400, 45, 160, 85);
    box(0x2b2545, 408, 53, 144, 69, 4);
    g.fillStyle(0xfff1d6).fillCircle(520, 75, 13);
    box(0xfde6c8, 477, 53, 6, 69, 0);

    // Balcony door
    box(0xfde6c8, 720, 45, 120, 105);
    box(0x4a3f6b, 730, 55, 100, 95, 4);
    g.fillStyle(0xffd9a0).fillCircle(815, 105, 5);

    // Your bed (left) and roommate's bed (right)
    const bed = (x, y, blanket) => {
      box(0x8a6a62, x, y, 130, 220, 12);
      box(blanket, x + 8, y + 8, 114, 204, 10);
      box(0xfff4e8, x + 22, y + 18, 86, 45, 18);
    };
    bed(60, 165, 0xa9c4d9);
    bed(770, 215, 0xe8b7b9);
    box(0x3d3159, 815, 340, 24, 42, 5); // roommate's phone

    // Study desk, laptop, books, chair
    box(0x9c7568, 230, 150, 200, 75);
    box(0x4a3f6b, 280, 157, 65, 40, 4);
    box(0xbfe3ef, 285, 161, 55, 31, 2);
    box(0x8fb8a8, 368, 165, 42, 12, 2);
    box(0xe8a6a6, 372, 179, 38, 12, 2);
    box(0x7d6a99, 290, 232, 60, 50, 16);

    // Kettle table
    box(0x9c7568, 590, 150, 90, 65);
    box(0xf4efe9, 615, 158, 36, 40, 14);
    box(0xf4efe9, 648, 165, 14, 8, 3);

    // Dustbin, paper and clothes on the floor
    g.fillStyle(0x6f6685).fillCircle(710, 470, 24);
    g.fillStyle(0x4a3f6b).fillCircle(710, 470, 17);
    g.fillStyle(0xfff4e8).fillCircle(675, 488, 7);
    box(0x9fb7c9, 700, 385, 55, 28, 14);

    // Warm lamp glow
    const glow = this.add.circle(250, 165, 75, 0xffdf9e, 0.2);
    g.fillStyle(0xfde6c8).fillCircle(250, 165, 13);
    this.tweens.add({ targets: glow, alpha: 0.5, yoyo: true, repeat: -1, duration: 1800 });

    // Fairy lights
    for (let x = 65; x <= 900; x += 38) {
      const light = this.add.circle(x, 36 + (x % 3) * 4, 4, 0xfff1b8);
      this.tweens.add({ targets: light, alpha: 0.25, yoyo: true, repeat: -1,
        duration: Phaser.Math.Between(700, 1800) });
    }

    // Kettle steam
    for (let i = 0; i < 3; i++) {
      const steam = this.add.circle(625 + i * 8, 150, 5, 0xffffff, 0.6);
      this.tweens.add({ targets: steam, y: 110, alpha: 0, repeat: -1,
        duration: 2000, delay: i * 600 });
    }

    this.add.text(480, 525, 'Room 345  •  Exam week, Day 1', {
      fontFamily: 'Georgia, serif', fontSize: '18px', color: '#f3e3f1'
    }).setOrigin(0.5);

    this.cameras.main.fadeIn(900, 43, 37, 69);
  }
}
