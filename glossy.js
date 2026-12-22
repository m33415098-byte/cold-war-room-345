const glossCreate = RoomScene.prototype.create;
const glossRefresh = RoomScene.prototype.refresh;

const glass = (g, x, y, w, h, r, alpha) => {
  g.fillStyle(0x2b2545, 0.18).fillRoundedRect(x + 4, y + 7, w, h, r);
  g.fillStyle(0xf3eaff, alpha).fillRoundedRect(x, y, w, h, r);
  g.fillStyle(0xffffff, 0.3).fillRoundedRect(x + 6, y + 4, w - 12, h * 0.4, Math.min(r, h * 0.2));
  g.lineStyle(2, 0xffffff, 0.9).strokeRoundedRect(x, y, w, h, r);
};

RoomScene.prototype.create = function () {
  this.hud = null;
  glossCreate.call(this);
  this.cloud.setBackgroundColor('rgba(255,255,255,0.82)');
};

RoomScene.prototype.refresh = function () {
  glossRefresh.call(this);
  const s = this.state;
  if (!this.hud) {
    this.hud = this.add.graphics().setDepth(9);
    this.hudText = [0, 1, 2, 3, 4, 5].map(i => this.add.text(i ? 285 + (i - 1) * 130 : 14, i ? 511 : 518, '',
      { fontFamily: 'Georgia, serif', fontSize: '12px', color: '#fff4e0' }).setDepth(10));
  }
  this.hudText[0].setText(this.bar.text.split('|')[0].trim());
  this.bar.setVisible(false);
  this.hud.clear();
  [['Focus', s.focus, 0xbfa6f0], ['Energy', s.energy, 0xffd59e], ['Sleep', s.sleep, 0x9fd0f0],
    ['Study', s.study, 0xa8e6c1], ['Courage', s.confidence, 0xf7aecb]].forEach(([name, value, color], i) => {
    const x = 285 + i * 130;
    this.hudText[i + 1].setText(`${name} ${value}`);
    this.hud.fillStyle(0xffffff, 0.2).fillRoundedRect(x, 529, 110, 6, 3);
    if (value > 5) this.hud.fillStyle(color).fillRoundedRect(x, 529, value * 1.1, 6, 3);
  });
};

RoomScene.prototype.panel = function (title, body, buttons) {
  this.busy = true;
  this.target = null;
  const items = [this.add.rectangle(480, 270, 960, 540, 0x2b2545, 0.35).setInteractive()];
  const card = this.add.graphics();
  glass(card, 130, 55, 700, 430, 32, 0.76);
  items.push(card);
  const style = { fontFamily: 'Georgia, serif', color: '#3d3159', align: 'center', wordWrap: { width: 620 } };
  items.push(this.add.text(480, 100, title, { ...style, fontSize: '28px' }).setOrigin(0.5));
  items.push(this.add.text(480, 180, body, { ...style, fontSize: '19px' }).setOrigin(0.5));
  buttons.forEach(([label, action], i) => {
    const y = 265 + i * 55;
    const back = this.add.graphics();
    glass(back, 170, y - 22, 620, 44, 18, 0.5);
    const b = this.add.text(480, y, label, { ...style, fontSize: '17px', fixedWidth: 620,
      padding: { y: 11 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    b.on('pointerdown', () => {
      items.forEach(o => o.destroy());
      this.busy = false;
      action();
    });
    b.on('pointerover', () => { back.clear(); glass(back, 170, y - 22, 620, 44, 18, 0.95); });
    b.on('pointerout', () => { back.clear(); glass(back, 170, y - 22, 620, 44, 18, 0.5); });
    items.push(back, b);
  });
  items.forEach(o => o.setDepth(20));
};

RoomScene.prototype.focusGame = function (noise, exam) {
  this.busy = true;
  const sky = this.add.graphics().setDepth(30)
    .fillGradientStyle(0x2b2545, 0x2b2545, 0x9a76b8, 0xd99bb5, 1).fillRect(0, 0, 960, 540);
  const blocker = this.add.zone(480, 270, 960, 540).setDepth(30).setInteractive();
  const tray = this.add.graphics();
  glass(tray, -55, -30, 110, 60, 22, 0.45);
  const book = this.add.container(480, 475, [tray, this.add.text(0, 0, '📖', { fontSize: '38px' }).setOrigin(0.5)]).setDepth(32);
  const label = this.add.text(480, 32, '', { fontFamily: 'Georgia, serif', fontSize: '22px', color: '#fff4e0' })
    .setOrigin(0.5).setDepth(33);
  let items = [], score = 0, combo = 0, left = 15000, shield = 0, slow = 0;

  const pop = (text, x, y) => {
    const t = this.add.text(x, y, text, { fontFamily: 'Georgia, serif', fontSize: '22px', color: '#fff4e0' })
      .setOrigin(0.5).setDepth(34);
    this.tweens.add({ targets: t, y: y - 60, alpha: 0, duration: 800, onComplete: () => t.destroy() });
  };
  const sound = note => { if (typeof chime === 'function') chime(note); };

  const spawner = this.time.addEvent({ delay: 270, loop: true, callback: () => {
    const roll = Math.random();
    let kind = 'star', icon = '⭐', color = 0xffe9a8;
    if (roll < 0.05) { kind = 'ears'; icon = '🎧'; color = 0xa8e6c1; }
    else if (roll < 0.1) { kind = 'chai'; icon = '🫖'; color = 0x9fd0f0; }
    else if (Math.random() < noise) {
      kind = 'bad'; color = 0xff8fab;
      icon = Phaser.Utils.Array.GetRandom(['📱', '💬', '🎵']);
    }
    const bubble = this.add.graphics().fillStyle(color, 0.35).fillCircle(0, 0, 30)
      .lineStyle(2, 0xffffff, 0.8).strokeCircle(0, 0, 30).fillStyle(0xffffff, 0.7).fillEllipse(-10, -14, 18, 9);
    const item = this.add.container(Phaser.Math.Between(60, 900), 70,
      [bubble, this.add.text(0, 0, icon, { fontSize: '28px' }).setOrigin(0.5)]).setDepth(31);
    item.kind = kind;
    item.speed = Phaser.Math.Between(32, 48) / 100;
    items.push(item);
  }});

  const follow = p => { book.x = Phaser.Math.Clamp(p.x, 60, 900); };
  this.input.on('pointermove', follow);

  const tick = (time, delta) => {
    const k = this.keys;
    const move = (k.D.isDown || k.RIGHT.isDown) - (k.A.isDown || k.LEFT.isDown);
    book.x = Phaser.Math.Clamp(book.x + move * delta * 0.6, 60, 900);
    left -= delta;
    shield = Math.max(0, shield - delta);
    slow = Math.max(0, slow - delta);
    const speed = (slow ? 0.5 : 1) * (left < 5000 ? 1.4 : 1);

    items = items.filter(item => {
      item.y += item.speed * delta * speed;
      if (Math.abs(item.x - book.x) < 70 && Math.abs(item.y - book.y) < 40) {
        if (item.kind === 'star') {
          combo += 1;
          const points = combo >= 5 ? 2 : 1;
          score += points;
          pop('+' + points, item.x, item.y);
          sound(500 + Math.min(combo, 10) * 40);
        } else if (item.kind === 'ears') {
          shield = 5000;
          pop('Shield!', item.x, item.y);
        } else if (item.kind === 'chai') {
          slow = 4000;
          pop('Calm...', item.x, item.y);
        } else if (shield) {
          pop('Blocked!', item.x, item.y);
        } else {
          score = Math.max(0, score - 3);
          combo = 0;
          pop('-3', item.x, item.y);
          sound(160);
          this.cameras.main.shake(200, 0.012);
        }
        item.destroy();
        return false;
      }
      if (item.y > 540) {
        if (item.kind === 'star') combo = 0;
        item.destroy();
        return false;
      }
      return true;
    });

    label.setText(`⏳ ${Math.max(0, Math.ceil(left / 1000))}   ⭐ ${score}   ${combo >= 5 ? '🔥 Double!' : 'Combo ' + combo}` +
      `${shield ? '   🎧' : ''}${slow ? '   🫖' : ''}${left < 5000 ? '   ⚡ RUSH' : ''}`);
    if (left <= 0) finish();
  };

  const finish = () => {
    this.events.off('update', tick);
    this.input.off('pointermove', follow);
    spawner.remove();
    [sky, blocker, book, label, ...items].forEach(o => o.destroy());
    let best = 0;
    try {
      best = Number(localStorage.getItem('room345best')) || 0;
      localStorage.setItem('room345best', Math.max(best, score));
    } catch (e) {}
    const s = this.state;
    const gain = Math.min(25, Math.round(score * 0.8));
    s.study = limit(s.study + gain);
    const stars = score >= 25 ? '🌟🌟🌟' : score >= 12 ? '🌟🌟' : '🌟';
    const result = `${stars}\nScore ${score}. Study +${gain}.\n${score > best ? 'New best score!' : 'Best: ' + best}`;
    if (exam) return this.panel('📝 Exam done', result, [['See your ending', () => this.ending()]]);
    s.energy = limit(s.energy - 20);
    s.phase = 'sleep';
    this.refresh();
    this.panel('📚 Well done', result, [['Close the book', () => {}]]);
  };

  this.events.on('update', tick);
};
