// Custom floating top day ribbon, bottom stat HUD, and atmospheric Focus / Exam mini game
const glossCreate = RoomScene.prototype.create;
const glossRefresh = RoomScene.prototype.refresh;

RoomScene.prototype.create = function () {
  this.hud = null;
  glossCreate.call(this);
};

RoomScene.prototype.refresh = function () {
  glossRefresh.call(this);
  const s = this.state;
  if (!this.hud) {
    // Sleek floating top-left Day & Objective ribbon (keeps ceiling/room open!)
    this.hudTopBg = this.add.graphics().setDepth(9);
    drawPixelPanel(this.hudTopBg, 168, 24, 304, 32, { fill: THEME.night, alpha: 0.88, border: THEME.border, radius: 10, corners: false, shadow: false });
    this.hudDay = this.add.text(30, 24, '', {
      fontFamily: THEME.fontDisplay, fontSize: '13px', color: THEME.amberHex
    }).setOrigin(0, 0.5).setDepth(11);
    this.hudGoal = this.add.text(112, 24, '', {
      fontFamily: THEME.fontBody, fontSize: '12px', color: THEME.paperHex
    }).setOrigin(0, 0.5).setDepth(11);

    // Sleek floating bottom-left statistics bar (keeps entire illustrated room visible!)
    this.hud = this.add.graphics().setDepth(9);
    this.hudBotBg = this.add.graphics().setDepth(8.8);
    drawPixelPanel(this.hudBotBg, 352, 514, 676, 36, { fill: THEME.night, alpha: 0.90, border: THEME.border, radius: 10, corners: false, shadow: false });

    this.hudStats = [0, 1, 2, 3, 4].map(i =>
      this.add.text(32 + i * 130, 507, '', {
        fontFamily: THEME.fontBody, fontSize: '11px', fontStyle: 'bold', color: THEME.paperHex
      }).setOrigin(0, 0.5).setDepth(11)
    );
    this.hudVals = [0, 1, 2, 3, 4].map(i =>
      this.add.text(136 + i * 130, 507, '', {
        fontFamily: THEME.fontBody, fontSize: '11px', color: THEME.muted
      }).setOrigin(1, 0.5).setDepth(11)
    );
  }

  const goal = { talk: 'Talk to Tara', study: s.day === 4 ? 'Take exam' : 'Study at desk', sleep: 'Get some rest' }[s.phase];
  this.hudDay.setText(`Day ${s.day + 1}/5`);
  this.hudGoal.setText(`·  ${goal}`);
  this.bar.setVisible(false);

  this.hud.clear();
  [
    ['Focus', s.focus, s.focus < 35 ? THEME.stress : THEME.blue],
    ['Energy', s.energy, s.energy < 30 ? THEME.stress : THEME.amber],
    ['Sleep', s.sleep, s.sleep < 35 ? THEME.stress : 0x7cb8e0],
    ['Study', s.study, THEME.sage],
    ['Courage', s.confidence, THEME.rose]
  ].forEach(([name, value, color], i) => {
    const x = 32 + i * 130;
    this.hudStats[i].setText(name).setColor(value < 30 && name !== 'Study' && name !== 'Courage' ? THEME.stressHex : THEME.paperHex);
    this.hudVals[i].setText(String(value));
    this.hud.fillStyle(THEME.slate, 0.95).fillRoundedRect(x, 519, 104, 5, 2.5);
    if (value > 0) this.hud.fillStyle(color, 1).fillRoundedRect(x, 519, Math.max(4, Math.round(value * 1.04)), 5, 2.5);
  });
};

RoomScene.prototype.focusGame = function (noise, exam) {
  this.busy = true;
  const bgImg = this.add.image(480, 270, 'room_bg_img').setDisplaySize(960, 540).setDepth(30);
  const sky = this.add.graphics().setDepth(30.5);
  sky.fillStyle(THEME.night, 0.88).fillRect(0, 0, 960, 540);
  sky.fillStyle(THEME.night, 0.96).fillRect(0, 0, 960, 50);
  sky.lineStyle(1.5, THEME.border, 0.7).strokeRoundedRect(24, 54, 912, 464, 14);

  const blocker = this.add.zone(480, 270, 960, 540).setDepth(30).setInteractive();

  // Illustrated-style open study notebook paddle
  const paddleBase = this.add.graphics();
  drawPixelPanel(paddleBase, 0, 0, 104, 42, { fill: THEME.slate, border: THEME.amber, radius: 10, corners: false, shadow: false });
  const paddleIcon = this.add.image(0, 0, 'icon_book').setScale(1.15);
  const book = this.add.container(480, 474, [paddleBase, paddleIcon]).setDepth(32);

  const label = this.add.text(480, 26, '', {
    fontFamily: THEME.fontBody, fontSize: '14px', fontStyle: 'bold', color: THEME.paperHex
  }).setOrigin(0.5).setDepth(33);

  let items = [], score = 0, combo = 0, left = 15000, shield = 0, slow = 0;

  const pop = (text, x, y, color = THEME.amberHex) => {
    const t = this.add.text(x, y, text, {
      fontFamily: THEME.fontBody, fontSize: '13px', fontStyle: 'bold', color
    }).setOrigin(0.5).setDepth(34);
    this.tweens.add({ targets: t, y: y - 42, alpha: 0, duration: reduceMotion() ? 350 : 650, ease: easeOutUI, onComplete: () => t.destroy() });
  };
  const sound = note => { if (typeof chime === 'function') chime(note); };

  const spawner = this.time.addEvent({
    delay: 280, loop: true, callback: () => {
      const roll = Math.random();
      let kind = 'star', tex = 'icon_note', tag = 'CATCH', tagColor = THEME.sageHex, ringColor = THEME.amber;
      if (roll < 0.06) { kind = 'ears'; tex = 'icon_ears'; tag = 'SHIELD'; tagColor = THEME.sageHex; ringColor = THEME.sage; }
      else if (roll < 0.11) { kind = 'chai'; tex = 'icon_chai'; tag = 'CALM'; tagColor = THEME.amberDim; ringColor = THEME.amber; }
      else if (Math.random() < noise) {
        kind = 'bad';
        tex = Phaser.Utils.Array.GetRandom(['icon_phone', 'icon_chat', 'icon_music']);
        tag = 'DODGE'; tagColor = THEME.stressHex; ringColor = THEME.stress;
      }
      const box = this.add.graphics();
      box.fillStyle(THEME.shadow, 0.94).fillRoundedRect(-21, -21, 42, 42, 10);
      box.lineStyle(1.75, ringColor, 0.92).strokeRoundedRect(-21, -21, 42, 42, 10);
      const sprite = this.add.image(0, 0, tex).setScale(0.66);
      const badge = this.add.text(0, 31, tag, {
        fontFamily: THEME.fontBody, fontSize: '9px', fontStyle: 'bold', color: THEME.paperHex,
        backgroundColor: tagColor, padding: { x: 5, y: 2 }
      }).setOrigin(0.5);

      const item = this.add.container(Phaser.Math.Between(68, 892), 78, [box, sprite, badge]).setDepth(31);
      item.kind = kind;
      item.speed = Phaser.Math.Between(30, 45) / 100;
      items.push(item);
    }
  });

  const follow = p => { book.x = Phaser.Math.Clamp(p.x, 78, 882); };
  this.input.on('pointermove', follow);

  const tick = (time, delta) => {
    const k = this.keys;
    const move = (k.D.isDown || k.RIGHT.isDown) - (k.A.isDown || k.LEFT.isDown);
    book.x = Phaser.Math.Clamp(book.x + move * delta * 0.65, 78, 882);
    left -= delta;
    shield = Math.max(0, shield - delta);
    slow = Math.max(0, slow - delta);
    const speed = (slow ? 0.5 : 1) * (left < 5000 ? 1.35 : 1);

    items = items.filter(item => {
      item.y += item.speed * delta * speed;
      if (Math.abs(item.x - book.x) < 62 && Math.abs(item.y - book.y) < 34) {
        if (item.kind === 'star') {
          combo += 1;
          const points = combo >= 5 ? 2 : 1;
          score += points;
          pop('+' + points, item.x, item.y - 10, THEME.amberHex);
          sound(480 + Math.min(combo, 10) * 38);
        } else if (item.kind === 'ears') {
          shield = 5000;
          pop('Shield!', item.x, item.y - 10, THEME.sageHex);
          sound(700);
        } else if (item.kind === 'chai') {
          slow = 4000;
          pop('Calm...', item.x, item.y - 10, THEME.amberHex);
          sound(540);
        } else if (shield) {
          pop('Blocked!', item.x, item.y - 10, THEME.sageHex);
          sound(620);
        } else {
          score = Math.max(0, score - 3);
          combo = 0;
          pop('-3', item.x, item.y - 10, THEME.stressHex);
          sound(160);
          if (!reduceMotion()) this.cameras.main.shake(180, 0.008);
        }
        item.destroy();
        return false;
      }
      if (item.y > 510) {
        if (item.kind === 'star') combo = 0;
        item.destroy();
        return false;
      }
      return true;
    });

    const flags = [];
    if (shield) flags.push(`Shield ${Math.ceil(shield / 1000)}s`);
    if (slow) flags.push(`Calm ${Math.ceil(slow / 1000)}s`);
    if (left < 5000) flags.push('Final Rush');
    label.setText(`${Math.max(0, Math.ceil(left / 1000))}s   ·   Score ${score}   ·   ${combo >= 5 ? '2× Combo ' + combo : 'Combo ' + combo}${flags.length ? '   ·   ' + flags.join(' · ') : ''}`);
    label.setColor(left < 5000 ? THEME.stressHex : THEME.paperHex);
    if (left <= 0) finish();
  };

  const finish = () => {
    this.events.off('update', tick);
    this.input.off('pointermove', follow);
    spawner.remove();
    [bgImg, sky, blocker, book, label, ...items].forEach(o => o.destroy());
    let best = 0;
    try {
      best = Number(localStorage.getItem('room345best')) || 0;
      localStorage.setItem('room345best', Math.max(best, score));
    } catch (e) {}
    const s = this.state;
    const gain = Math.min(25, Math.round(score * 0.8));
    s.study = limit(s.study + gain);
    const rank = score >= 25 ? 'Focus rating: Sharp' : score >= 12 ? 'Focus rating: Steady' : 'Focus rating: Distracted';
    const result = `${rank}\nScore: ${score}  ·  Study +${gain}\n${score > best ? 'New best score!' : 'Best: ' + best}`;
    if (exam) return this.panel('Exam done', result, [['See your ending', () => this.ending()]]);
    s.energy = limit(s.energy - 20);
    s.phase = 'sleep';
    this.refresh();
    this.panel('Study complete', result, [['Close the book', () => {}]]);
  };

  this.events.on('update', tick);
};
