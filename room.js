class RoomScene extends Phaser.Scene {
  constructor() {
    super('Room');
  }

  preload() {
    preloadIllustratedAssets(this);
  }

  create() {
    registerPixelSprites(this);
    this.cameras.main.setBackgroundColor(THEME.nightHex);

    // Full-bleed hand-illustrated 2D hostel room background (1280x720 displayed crisp at 960x540)
    this.add.image(480, 270, 'room_bg_img').setDisplaySize(960, 540).setDepth(0);

    // Soft atmospheric rain inside double window (404..554, 80..208) and balcony door (650..728, 80..280)
    this.rainDrops = [];
    if (!reduceMotion()) {
      for (let i = 0; i < 28; i++) {
        const isBalcony = i >= 18;
        const d = this.add.rectangle(
          isBalcony ? Phaser.Math.Between(652, 726) : Phaser.Math.Between(406, 552),
          Phaser.Math.Between(82, isBalcony ? 270 : 204),
          1.4, Phaser.Math.Between(8, 16), 0xb8d0ed, Phaser.Math.FloatBetween(0.22, 0.48)
        ).setDepth(1);
        d.vy = Phaser.Math.Between(140, 240);
        d.isBalcony = isBalcony;
        this.rainDrops.push(d);
      }
    }

    // Subtle warm tungsten flicker over Player's desk lamp (278, 200)
    this.lampHalo = this.add.circle(278, 204, 84, THEME.amber, 0.08).setDepth(2);
    if (!reduceMotion()) {
      this.tweens.add({ targets: this.lampHalo, alpha: 0.14, scale: 1.03, yoyo: true, repeat: -1, duration: 2400, ease: 'Sine.easeInOut' });
    }

    // Gentle fairy light shimmer along Tara's ajar cupboard
    if (!reduceMotion()) {
      [[756, 152], [790, 114], [835, 130], [890, 168], [932, 188]].forEach(([fx, fy], i) => {
        const b = this.add.circle(fx, fy, 7, THEME.amber, 0.16).setDepth(2);
        this.tweens.add({ targets: b, alpha: 0.38, yoyo: true, repeat: -1, duration: 1500 + i * 320 });
      });
    }

    // Soft floating dust motes strictly inside the warm desk-lamp light beam
    if (!reduceMotion()) {
      for (let i = 0; i < 10; i++) {
        const mote = this.add.circle(
          Phaser.Math.Between(240, 365),
          Phaser.Math.Between(195, 315),
          Phaser.Math.FloatBetween(1, 2), THEME.amberSoft, Phaser.Math.FloatBetween(0.18, 0.42)
        ).setDepth(2);
        this.tweens.add({
          targets: mote,
          y: mote.y - Phaser.Math.Between(12, 26),
          x: mote.x + Phaser.Math.Between(-8, 8),
          alpha: 0.04, yoyo: true, repeat: -1,
          duration: Phaser.Math.Between(2800, 4600),
          delay: Phaser.Math.Between(0, 1800)
        });
      }
    }

    // Subtle rising steam over the electric kettle on center side table (418, 240)
    this.kettleSteam = [0, 1, 2].map(i =>
      this.add.circle(418 + i * 3, 232, 5, THEME.paper, 0.18).setDepth(2)
    );
    this.kettleLed = this.add.circle(418, 266, 3.5, THEME.stress, 0).setDepth(3);

    // Subtle cool-blue smartphone glow on Tara's bed (822, 440)
    this.phoneGlow = this.add.circle(822, 440, 38, 0x85c8f2, 0.16).setDepth(2);
    // Sound ripple rings for Day 1 Reels disturbance
    this.soundRings = [0, 1].map(() =>
      this.add.circle(602, 360, 18).setStrokeStyle(1.8, THEME.stress, 0).setDepth(6)
    );
    // Subtle warm-amber conversation pips for Day 2
    this.chatPips = [0, 1, 2].map(() =>
      this.add.circle(560, 355, 4, THEME.amber, 0).setDepth(6)
    );
    // Backlit silhouette behind balcony glass for Day 3 (2 AM phone call)
    this.balconySilhouette = this.add.graphics().setDepth(2).setAlpha(0);
    this.balconySilhouette.fillStyle(0x0b101d, 0.88);
    this.balconySilhouette.fillEllipse(688, 134, 24, 28);
    this.balconySilhouette.fillRoundedRect(670, 148, 36, 78, 12);
    this.balconySilhouette.fillStyle(0x85c8f2, 0.55).fillCircle(676, 148, 5);

    // Time-of-day & relationship atmosphere overlay
    this.timeWash = this.add.rectangle(480, 270, 960, 540, THEME.night, 0).setDepth(7);
    this.morningWash = this.add.rectangle(480, 270, 960, 540, 0xf6cf95, 0).setDepth(2);

    this.events.on('update', (t, dt) => {
      // Rain
      this.rainDrops.forEach(d => {
        d.y += d.vy * (dt / 1000);
        d.x -= 22 * (dt / 1000);
        if (d.isBalcony) {
          if (d.y > 276 || d.x < 650) { d.y = 82; d.x = Phaser.Math.Between(656, 728); }
        } else {
          if (d.y > 206 || d.x < 404) { d.y = 82; d.x = Phaser.Math.Between(410, 554); }
        }
      });

      // Kettle steam (gentle normally, stronger on Day 4)
      if (!reduceMotion()) {
        const strong = this.disturbMode === 'kettle';
        this.kettleSteam.forEach((s, i) => {
          const phase = ((t / (strong ? 1600 : 2800)) + i * 0.33) % 1;
          s.setPosition(417 + Math.sin(t / 700 + i) * 5 + i * 2, 232 - phase * (strong ? 42 : 28));
          s.setScale(0.65 + phase * 1.1).setAlpha(Math.sin(phase * Math.PI) * (strong ? 0.32 : 0.14));
        });
      }

      if (this.disturbMode === 'reels' && !reduceMotion()) {
        const pulse = (Math.sin(t / 190) + 1) / 2;
        this.phoneGlow.setAlpha(0.18 + pulse * 0.18);
        this.soundRings.forEach((r, i) => {
          const phase = ((t / 1500) + i * 0.5) % 1;
          r.setScale(0.7 + phase * 2.1).setStrokeStyle(1.8, THEME.stress, (1 - phase) * 0.55);
        });
      } else if (!reduceMotion()) {
        this.phoneGlow.setAlpha(0.10 + ((Math.sin(t / 1200) + 1) / 2) * 0.08);
      }

      if (this.disturbMode === 'gossip' && !reduceMotion()) {
        this.chatPips.forEach((p, i) => {
          const phase = ((t / 1800) + i * 0.33) % 1;
          p.setPosition(580 - phase * 125, 365 - Math.sin(phase * Math.PI) * 32 - i * 8);
          p.setAlpha(Math.sin(phase * Math.PI) * 0.65);
        });
      }
    });

    this.updateDisturbances = (state) => {
      if (!state) return;
      const talk = state.phase === 'talk';
      this.disturbMode = null;
      this.soundRings.forEach(r => r.setStrokeStyle(1.8, THEME.stress, 0));
      this.chatPips.forEach(p => p.setAlpha(0));
      this.balconySilhouette.setAlpha(0);
      this.kettleLed.setAlpha(0);
      this.morningWash.setAlpha(0);

      // Morning / Evening / Night lighting mood + subtle bond tint
      const stressRatio = Phaser.Math.Clamp((50 - state.bond) / 50, 0, 1);
      if (state.day === 4) {
        // Exam morning — gentle warm golden sunrise over the room
        this.timeWash.setFillStyle(0xf5cb90, 0.05);
        this.morningWash.setAlpha(0.14);
      } else if (state.phase === 'study') {
        // Late-night study — deeper cool blue atmosphere, brighter lamp island
        this.timeWash.setFillStyle(THEME.night, 0.14 + stressRatio * 0.14);
        this.lampHalo.setAlpha(0.18);
      } else if (state.phase === 'sleep') {
        // Very late night — hush blue darkness
        this.timeWash.setFillStyle(THEME.night, 0.28);
      } else {
        // Evening/11 PM talk phase
        this.timeWash.setFillStyle(stressRatio > 0.2 ? THEME.night : THEME.amber, stressRatio > 0.2 ? stressRatio * 0.2 : 0.02);
      }

      if (state.day === 0 && talk) {
        this.disturbMode = 'reels';
        this.phoneGlow.setPosition(822, 440);
      } else if (state.day === 1 && talk) {
        this.disturbMode = 'gossip';
      } else if (state.day === 2 && talk) {
        this.disturbMode = 'balcony';
        this.balconySilhouette.setAlpha(0.95);
        this.phoneGlow.setPosition(678, 148);
      } else if (state.day === 3) {
        this.disturbMode = 'kettle';
        this.kettleLed.setAlpha(talk ? 0.95 : 0.35);
      }
    };

    this.cameras.main.fadeIn(reduceMotion() ? 140 : 520, 15, 21, 35);
  }
}
