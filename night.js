// Atmospheric bedtime mini games & editorial Day transition card over dimmed illustrated room
const plainRest = RoomScene.prototype.rest;
const ding = note => { if (typeof chime === 'function') chime(note); };

RoomScene.prototype.rest = function () {
  if (this.state.day % 2 === 0) this.chaiGame();
  else this.hushGame();
};

RoomScene.prototype.nightSky = function () {
  this.busy = true;
  const bgImg = this.add.image(480, 270, 'room_bg_img').setDisplaySize(960, 540).setDepth(30);
  const sky = this.add.graphics().setDepth(30.5);
  sky.fillStyle(THEME.night, 0.88).fillRect(0, 0, 960, 540);
  sky.fillStyle(THEME.night, 0.96).fillRect(0, 0, 960, 50);
  sky.lineStyle(1.5, THEME.border, 0.7).strokeRoundedRect(24, 54, 912, 464, 14);
  const blocker = this.add.zone(480, 270, 960, 540).setDepth(30).setInteractive();
  return [bgImg, sky, blocker];
};

RoomScene.prototype.endNight = function (title, result, sleep, energy) {
  const s = this.state;
  this.panel(title, result, [['Go to sleep', () => {
    s.sleep = limit(s.sleep + sleep);
    plainRest.call(this);
    s.energy = limit(s.energy + energy);
    this.refresh();
    try { localStorage.setItem('room345', JSON.stringify(s)); } catch (e) {}

    // Editorial night-to-morning chapter transition card
    const card = this.add.rectangle(480, 270, 960, 540, THEME.night, 0.96).setDepth(40);
    const dayTxt = this.add.text(480, 248, `Day ${s.day + 1}`, {
      fontFamily: THEME.fontDisplay, fontSize: '42px', color: THEME.amberHex
    }).setOrigin(0.5).setDepth(41);
    const subTxt = this.add.text(480, 300, 'Another morning in Room 345.', {
      fontFamily: THEME.fontBody, fontSize: '15px', fontStyle: 'italic', color: THEME.muted
    }).setOrigin(0.5).setDepth(41);
    this.time.delayedCall(reduceMotion() ? 550 : 1250, () => {
      this.tweens.add({
        targets: [card, dayTxt, subTxt], alpha: 0, duration: 420, ease: easeOutUI,
        onComplete: () => { card.destroy(); dayTxt.destroy(); subTxt.destroy(); }
      });
    });
  }]]);
};

RoomScene.prototype.chaiGame = function () {
  this.panel('Bedtime Chai', 'Make 3 warm cups.\nClick or press Space / Enter when the marker hits the amber zone.', [['Start', () => {
    const items = this.nightSky();
    const blocker = items[2];
    const add = o => { items.push(o.setDepth(32)); return o; };
    const label = add(this.add.text(480, 118, '', {
      fontFamily: THEME.fontDisplay, fontSize: '20px', color: THEME.paperHex, align: 'center', lineSpacing: 8
    }).setOrigin(0.5));
    const mug = add(this.add.image(480, 242, 'icon_chai').setScale(2.0));
    add(this.add.rectangle(480, 370, 610, 28, THEME.shadow, 1).setStrokeStyle(1.5, THEME.border));
    const gold = add(this.add.rectangle(480, 370, 140, 24, THEME.amber, 0.92));
    const dot = add(this.add.rectangle(480, 370, 12, 38, THEME.paper, 1).setStrokeStyle(1.5, THEME.night));
    add(this.add.text(480, 424, 'Click anywhere or press Space', {
      fontFamily: THEME.fontBody, fontSize: '12px', color: THEME.muted
    }).setOrigin(0.5));

    let cups = 0, good = 0, t = 0, locked = false;
    const show = message => label.setText(`Cup ${cups + 1} of 3   ·   Perfect ${good}\n${message}`);
    const attempt = () => {
      if (locked) return;
      locked = true;
      const hit = Math.abs(dot.x - gold.x) <= 70 * gold.scaleX + 8;
      if (hit) good += 1;
      ding(hit ? 660 : 200);
      show(hit ? 'Perfect pour' : 'Spilled a little');
      mug.setTint(hit ? THEME.amber : THEME.stress);
      this.time.delayedCall(620, () => {
        mug.clearTint();
        cups += 1;
        if (cups === 3) {
          this.events.off('update', tick);
          items.forEach(o => o.destroy());
          return this.endNight('Chai Time', `${good} of 3 perfect cups.\nEnergy +${good * 6}`, 0, good * 6);
        }
        gold.scaleX = 1 - cups * 0.25;
        locked = false;
        show('Wait for the amber zone...');
      });
    };

    const tick = (time, delta) => {
      if (!locked) t += delta * (0.0022 + cups * 0.0007);
      dot.x = 480 + Math.sin(t) * 290;
      if (this.keys && (Phaser.Input.Keyboard.JustDown(this.keys.SPACE) || Phaser.Input.Keyboard.JustDown(this.keys.ENTER))) attempt();
    };
    show('Wait for the amber zone...');
    if (this.keys) { Phaser.Input.Keyboard.JustDown(this.keys.SPACE); Phaser.Input.Keyboard.JustDown(this.keys.ENTER); }
    this.events.on('update', tick);
    blocker.on('pointerdown', attempt);
  }]]);
};

RoomScene.prototype.hushGame = function () {
  const loud = this.state.history[this.state.history.length - 1] !== 'honest';
  this.panel('Noisy Night', 'Click each noise alert before it expands and wakes you up.', [['Start', () => {
    const items = this.nightSky();
    const label = this.add.text(480, 26, '', {
      fontFamily: THEME.fontBody, fontSize: '14px', fontStyle: 'bold', color: THEME.paperHex
    }).setOrigin(0.5).setDepth(32);
    items.push(label);
    const bubbles = new Set();
    let hushed = 0, missed = 0, left = 12;
    const show = () => label.setText(`${left}s   ·   Hushed ${hushed}   ·   Missed ${missed}`);
    const remove = bubble => { bubbles.delete(bubble); this.tweens.killTweensOf(bubble); bubble.destroy(); };
    show();

    const spawner = this.time.addEvent({
      delay: loud ? 620 : 880, loop: true, callback: () => {
        const tex = Phaser.Utils.Array.GetRandom(['icon_phone', 'icon_chat', 'icon_music']);
        const bg = this.add.graphics();
        bg.fillStyle(THEME.shadow, 0.95).fillRoundedRect(-24, -24, 48, 48, 12);
        bg.lineStyle(1.75, THEME.stress, 0.95).strokeRoundedRect(-24, -24, 48, 48, 12);
        const icon = this.add.image(0, 0, tex).setScale(0.72);
        const bubble = this.add.container(Phaser.Math.Between(96, 864), Phaser.Math.Between(112, 456), [bg, icon])
          .setSize(52, 52).setDepth(33).setInteractive({ useHandCursor: true });
        bubbles.add(bubble);
        bubble.on('pointerdown', () => { hushed += 1; ding(580); remove(bubble); show(); });
        this.tweens.add({
          targets: bubble, scale: reduceMotion() ? 1.25 : 1.75, duration: 2200,
          onComplete: () => { missed += 1; ding(180); remove(bubble); show(); }
        });
      }
    });

    this.time.addEvent({
      delay: 1000, repeat: 11, callback: () => {
        left -= 1;
        show();
        if (left > 0) return;
        spawner.remove();
        [...bubbles].forEach(remove);
        items.forEach(o => o.destroy());
        const change = Math.min(20, hushed * 2) - missed * 4;
        this.endNight('Finally Quiet', `Hushed ${hushed}, missed ${missed}.\nSleep ${change >= 0 ? '+' : ''}${change}`, change, 0);
      }
    });
  }]]);
};
