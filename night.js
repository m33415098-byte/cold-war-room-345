const plainRest = RoomScene.prototype.rest;
const nightStyle = { fontFamily: 'Georgia, serif', fontSize: '24px', color: '#fff4e0', align: 'center' };
const ding = note => { if (typeof chime === 'function') chime(note); };

RoomScene.prototype.rest = function () {
  if (this.state.day % 2 === 0) this.chaiGame();
  else this.hushGame();
};

RoomScene.prototype.nightSky = function () {
  this.busy = true;
  const sky = this.add.graphics().setDepth(30)
    .fillGradientStyle(0x2b2545, 0x2b2545, 0x8a6fb0, 0xd99bb5, 1).fillRect(0, 0, 960, 540);
  const blocker = this.add.zone(480, 270, 960, 540).setDepth(30).setInteractive();
  return [sky, blocker];
};

RoomScene.prototype.endNight = function (title, result, sleep, energy) {
  const s = this.state;
  this.panel(title, result, [['🌙 Go to sleep', () => {
    s.sleep = limit(s.sleep + sleep);
    plainRest.call(this);
    s.energy = limit(s.energy + energy);
    this.refresh();
    try { localStorage.setItem('room345', JSON.stringify(s)); } catch (e) {}
  }]]);
};

RoomScene.prototype.chaiGame = function () {
  this.panel('🫖 Bedtime chai', 'Make 3 cups.\nClick when the white dot is in the GOLD zone.', [['Start', () => {
    const items = this.nightSky();
    const blocker = items[1];
    const add = o => { items.push(o.setDepth(32)); return o; };
    const label = add(this.add.text(480, 110, '', nightStyle).setOrigin(0.5));
    add(this.add.text(480, 230, '🫖', { fontSize: '90px' }).setOrigin(0.5));
    add(this.add.rectangle(480, 370, 610, 30, 0xffffff, 0.3));
    const gold = add(this.add.rectangle(480, 370, 140, 30, 0xffd98a));
    const dot = add(this.add.circle(480, 370, 18, 0xffffff));
    let cups = 0, good = 0, t = 0, locked = false;
    const show = message => label.setText(`Cup ${cups + 1} of 3     ☕ ${good}\n${message}`);
    const tick = (time, delta) => {
      if (!locked) t += delta * (0.0022 + cups * 0.0007);
      dot.x = 480 + Math.sin(t) * 290;
    };
    show('Click!');
    this.events.on('update', tick);

    blocker.on('pointerdown', () => {
      if (locked) return;
      locked = true;
      const hit = Math.abs(dot.x - gold.x) <= 70 * gold.scaleX + 10;
      if (hit) good += 1;
      ding(hit ? 700 : 200);
      show(hit ? '✨ Perfect!' : 'Oops, spilled!');
      this.time.delayedCall(700, () => {
        cups += 1;
        if (cups === 3) {
          this.events.off('update', tick);
          items.forEach(o => o.destroy());
          return this.endNight('☕ Chai time', `${good} of 3 perfect cups.\nEnergy +${good * 6}`, 0, good * 6);
        }
        gold.scaleX = 1 - cups * 0.25;
        locked = false;
        show('Click!');
      });
    });
  }]]);
};

RoomScene.prototype.hushGame = function () {
  const loud = this.state.history[this.state.history.length - 1] !== 'honest';
  this.panel('🤫 Noisy night', 'Click each noise bubble before it gets too big!', [['Start', () => {
    const items = this.nightSky();
    const label = this.add.text(480, 40, '', nightStyle).setOrigin(0.5).setDepth(32);
    items.push(label);
    const bubbles = new Set();
    let hushed = 0, missed = 0, left = 12;
    const show = () => label.setText(`⏳ ${left}     🤫 ${hushed}     💥 ${missed}`);
    const remove = bubble => {
      bubbles.delete(bubble);
      this.tweens.killTweensOf(bubble);
      bubble.destroy();
    };
    show();

    const spawner = this.time.addEvent({ delay: loud ? 600 : 850, loop: true, callback: () => {
      const bubble = this.add.text(Phaser.Math.Between(90, 870), Phaser.Math.Between(120, 460),
        Phaser.Utils.Array.GetRandom(['📢', '📱', '😂', '🎵']),
        { fontSize: '40px', backgroundColor: 'rgba(255,255,255,0.25)', padding: { x: 12, y: 10 } })
        .setOrigin(0.5).setDepth(33).setInteractive({ useHandCursor: true });
      bubbles.add(bubble);
      bubble.on('pointerdown', () => { hushed += 1; ding(600); remove(bubble); show(); });
      this.tweens.add({ targets: bubble, scale: 1.9, duration: 2200,
        onComplete: () => { missed += 1; remove(bubble); show(); } });
    }});

    this.time.addEvent({ delay: 1000, repeat: 11, callback: () => {
      left -= 1;
      show();
      if (left > 0) return;
      spawner.remove();
      [...bubbles].forEach(remove);
      items.forEach(o => o.destroy());
      const change = Math.min(20, hushed * 2) - missed * 4;
      this.endNight('🌙 Finally quiet', `Hushed ${hushed}, missed ${missed}.\nSleep ${change >= 0 ? '+' : ''}${change}`, change, 0);
    }});
  }]]);
};
