const buildRoom = RoomScene.prototype.create;

RoomScene.prototype.create = function () {
  buildRoom.call(this);

  // Soft elliptical contact shadow under Player's sneakers
  const pShadow = this.add.ellipse(0, 0, 56, 16, 0x090d16, 0.45);
  // Hand-illustrated full-body Player sprite (assets/player.png, 91x300 scaled cleanly to ~168px tall)
  this.look = this.add.sprite(0, 0, 'char_player').setDisplaySize(54, 178).setOrigin(0.5, 0.97);
  this.playerBaseScaleX = this.look.scaleX;
  this.playerBaseScaleY = this.look.scaleY;
  this.player = this.add.container(404, 476, [pShadow, this.look]).setDepth(5);
  this.walkBobPhase = 0;
  this.idleBreathPhase = 0;

  // Walkable floor is the center woven rug & hallway between desks and beds!
  this.walkBounds = { x1: 350, x2: 616, y1: 348, y2: 502 };
  this.walls = []; // kept for compatibility

  // Interactive spots aligned EXACTLY to room_grid.png (indices 0 desk, 1 bed, 4 Tara preserved!)
  this.spots = [
    [352, 360, 'My desk. Highlighted notes, lukewarm chai, one steady lamp.', 'Study Desk'],
    [352, 444, 'My bed. Folded neatly, slippers lined up. Still can\'t sleep.', 'My Bed'],
    [428, 350, 'Shared electric kettle. Keeps the late nights going.', 'Electric Kettle'],
    [479, 348, 'Rain on the grille. The stray cat sleeps right through it.', 'Window & Cat'],
    [594, 466, 'Tara is scrolling on her phone.', 'Tara'],
    [598, 350, 'Balcony door. Damp towel on the rail, wet streetlights below.', 'Balcony'],
    [352, 348, 'Exam timetable.', 'Exam Timetable'],
    [614, 376, 'Tara\'s cupboard is half open. A scarf is spilling onto the floor.', 'Tara\'s Cupboard'],
    [556, 358, 'Tara\'s desk. Open reels tab, ring-stained mug, tangled earphones.', 'Tara\'s Desk'],
    [614, 488, 'Overflowing dustbin. Crumpled drafts and empty snack wrappers.', 'Dustbin'],
    [614, 460, 'Her phone charger stretches across the floor from the wall socket.', 'Mobile Phone'],
    [352, 348, 'Wall clock.', 'Wall Clock'],
    [352, 372, 'My steel almirah. Closed and locked for exam week.', 'My Cupboard']
  ];

  this.keys = this.input.keyboard.addKeys('W,A,S,D,E,UP,DOWN,LEFT,RIGHT,ENTER,SPACE,M,ESC,ONE,TWO,THREE,FOUR');
  this.target = null;
  this.pendingSpot = null;

  // Dynamic live clock hands subtly overlaid on the illustrated round wall clock (309, 95)
  this.clockHour = this.add.rectangle(309, 95, 2, 10, 0x201918).setOrigin(0.5, 0.9).setDepth(3).setAlpha(0.75);
  this.clockMin = this.add.rectangle(309, 95, 1.5, 13, THEME.stress).setOrigin(0.5, 0.9).setDepth(3).setAlpha(0.8);

  // Subtle amber hairline hover highlight & editorial label on clickable room objects
  this.hoverReticle = this.add.graphics().setDepth(9).setVisible(false);
  this.hoverLabel = this.add.text(0, 0, '', {
    fontFamily: THEME.fontBody, fontSize: '11px', fontStyle: 'bold', color: THEME.amberHex,
    backgroundColor: 'rgba(15,21,35,0.88)', padding: { x: 9, y: 4 }
  }).setOrigin(0.5).setDepth(10).setVisible(false);

  // Contextual [E] interaction prompt floating gently above Player
  this.hint = this.add.text(0, 0, 'E  Interact', {
    fontFamily: THEME.fontBody, fontSize: '11px', fontStyle: 'bold', color: THEME.nightHex,
    backgroundColor: THEME.amberHex, padding: { x: 10, y: 4 }
  }).setOrigin(0.5).setDepth(11).setVisible(false).setInteractive({ useHandCursor: true });

  // Editorial thought caption above bottom HUD bar
  this.cloud = this.add.text(480, 480, '', {
    fontFamily: THEME.fontBody, fontSize: '14px', fontStyle: 'italic', color: THEME.paperHex,
    backgroundColor: 'rgba(15,21,35,0.92)', padding: { x: 16, y: 8 },
    wordWrap: { width: 580 }, align: 'center'
  }).setOrigin(0.5).setDepth(14).setVisible(false);

  this.think = () => {
    if (!this.near) return;
    this.cloud.setText(this.near[2]).setVisible(true);
    if (this.cloudTimer) this.cloudTimer.remove();
    this.cloudTimer = this.time.delayedCall(3000, () => this.cloud.setVisible(false));
  };

  this.hint.on('pointerdown', this.think);

  // Direct clickable object zones aligned EXACTLY to illustrated room_bg.jpg!
  // [zoneX, zoneY, zoneW, zoneH, spotIndex, walkX, walkY, label]
  const interactZones = [
    [312, 270, 152, 134, 0, 356, 360, 'Study Desk'],
    [176, 428, 286, 154, 1, 356, 446, 'My Bed'],
    [428, 278, 58, 92, 2, 428, 354, 'Electric Kettle'],
    [479, 148, 154, 132, 3, 479, 352, 'Window & Cat'],
    [602, 396, 78, 156, 4, 540, 466, 'Tara'],
    [689, 182, 92, 214, 5, 598, 356, 'Balcony'],
    [310, 163, 108, 68, 6, 356, 350, 'Exam Timetable'],
    [810, 232, 132, 240, 7, 610, 378, 'Tara\'s Cupboard'],
    [562, 282, 152, 132, 8, 558, 358, 'Tara\'s Desk'],
    [874, 485, 62, 74, 9, 612, 484, 'Dustbin'],
    [822, 440, 52, 54, 10, 612, 460, 'Mobile Phone'],
    [309, 95, 48, 48, 11, 356, 350, 'Wall Clock'],
    [172, 218, 132, 224, 12, 356, 372, 'My Cupboard']
  ];

  interactZones.forEach(([zx, zy, zw, zh, spotIdx, wx, wy, label]) => {
    const z = this.add.zone(zx, zy, zw, zh).setDepth(8).setInteractive({ useHandCursor: true });
    z.on('pointerover', () => {
      if (this.busy) return;
      this.hoverReticle.clear()
        .lineStyle(1.5, THEME.amber, 0.72)
        .strokeRoundedRect(zx - zw / 2, zy - zh / 2, zw, zh, 8);
      this.hoverReticle.setVisible(true);
      this.hoverLabel.setText(label).setPosition(Math.round(zx), Math.max(54, Math.round(zy - zh / 2 - 12))).setVisible(true);
    });
    z.on('pointerout', () => {
      this.hoverReticle.setVisible(false);
      this.hoverLabel.setVisible(false);
    });
    z.on('pointerdown', () => {
      if (this.busy) return;
      this.hoverReticle.setVisible(false);
      this.hoverLabel.setVisible(false);
      const spot = this.spots[spotIdx];
      // Direct click on Tara / Desk / Bed / Timetable / Clock / Phone / Balcony triggers cleanly
      const instant = [6, 11, 2, 3, 7, 8, 9, 10, 12].includes(spotIdx) ||
        spotIdx === 4 || spotIdx === 0 || spotIdx === 1 || spotIdx === 5;
      if (instant) {
        if (spotIdx === 4 || spotIdx === 0 || spotIdx === 1) {
          this.target = null;
        }
        this.near = spot;
        this.think();
        return;
      }
      this.target = { x: wx, y: wy };
      this.pendingSpot = spot;
    });
  });

  this.input.on('pointerdown', (p, over) => {
    if (!over.length && !this.busy) {
      this.pendingSpot = null;
      this.target = { x: p.worldX, y: p.worldY };
    }
  });
};

RoomScene.prototype.update = function (time, delta) {
  const k = this.keys, p = this.player;
  if (this.busy) {
    if (this.hoverReticle) this.hoverReticle.setVisible(false);
    if (this.hoverLabel) this.hoverLabel.setVisible(false);
  }
  let dx = (k.D.isDown || k.RIGHT.isDown) - (k.A.isDown || k.LEFT.isDown);
  let dy = (k.S.isDown || k.DOWN.isDown) - (k.W.isDown || k.UP.isDown);

  if (dx || dy) {
    this.target = null;
    this.pendingSpot = null;
  } else if (this.target) {
    const tx = this.target.x - p.x, ty = this.target.y - p.y;
    const dist = Math.hypot(tx, ty);
    if (dist < 10) {
      this.target = null;
      if (this.pendingSpot && !this.busy) {
        this.near = this.pendingSpot;
        this.pendingSpot = null;
        this.think();
      }
    } else { dx = tx; dy = ty; }
  }

  const length = Math.hypot(dx, dy);
  const b = this.walkBounds;
  if (length) {
    const step = 0.21 * Math.min(delta, 40);
    p.x = Phaser.Math.Clamp(p.x + dx / length * step, b.x1, b.x2);
    p.y = Phaser.Math.Clamp(p.y + dy / length * step, b.y1, b.y2);
    if (dx < -0.1) this.look.setFlipX(true);
    else if (dx > 0.1) this.look.setFlipX(false);

    if (!reduceMotion()) {
      this.walkBobPhase += delta * 0.015;
      this.look.y = -Math.abs(Math.sin(this.walkBobPhase)) * 5;
      this.look.setAngle(Math.sin(this.walkBobPhase) * 2.2);
    }
  } else {
    this.look.y = 0;
    this.look.setAngle(0);
    if (!reduceMotion()) {
      this.idleBreathPhase += delta * 0.0022;
      const breath = Math.sin(this.idleBreathPhase) * 0.012;
      this.look.setScale(this.playerBaseScaleX * (1 - breath * 0.4), this.playerBaseScaleY * (1 + breath));
    }
  }

  // Subtle tired tint when exhausted
  const tired = this.state && (this.state.sleep < 45 || this.state.energy < 35);
  if (tired) this.look.setTint(0xcad5e8);
  else this.look.clearTint();

  // Dynamic depth sorting between Player and Tara
  if (this.tara) {
    p.setDepth(p.y >= this.tara.y ? 5.2 : 4.2);
  }

  // Pick closest spot within reach for keyboard [E]
  let closest = null;
  let bestDist = 66;
  for (const spot of this.spots) {
    const d = Math.hypot(spot[0] - p.x, spot[1] - p.y);
    if (d < bestDist) { bestDist = d; closest = spot; }
  }
  this.near = closest;

  let showHint = false;
  if (!this.busy && this.near) {
    const idx = this.spots.indexOf(this.near);
    const phase = this.state ? this.state.phase : 'talk';
    if (idx === 4 && phase === 'talk') { this.hint.setText('E  Talk to Tara'); showHint = true; }
    else if (idx === 0 && phase === 'study') { this.hint.setText(this.state.day === 4 ? 'E  Take Exam' : 'E  Study'); showHint = true; }
    else if (idx === 1 && phase === 'sleep') { this.hint.setText('E  Sleep'); showHint = true; }
    else if (idx !== 4) {
      this.hint.setText(`E  ${this.near[3]}`);
      showHint = true;
    }
  }

  this.hint.setVisible(showHint).setPosition(Math.round(p.x), Math.round(p.y - 188));
  if (Phaser.Input.Keyboard.JustDown(k.E) && showHint) this.think();
};
