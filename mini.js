RoomScene.prototype.study = function () {
  const s = this.state;
  const last = s.history[s.history.length - 1];
  const noise = { honest: 0.2, hint: 0.4, silent: 0.6, snap: 0.5 }[last] || 0.4;
  const mood = noise < 0.3 ? 'Tara is using earphones. It is calmer.' : 'The room is noisy. Watch out!';
  const exam = s.day === 4;
  this.panel(exam ? '📝 The exam' : '📚 Stay focused',
    `Catch ⭐. Dodge 📱 💬 🎵. Move with your mouse or arrow keys.\n${mood}`,
    [['Go!', () => this.focusGame(noise, exam)]]);
};

RoomScene.prototype.focusGame = function (noise, exam) {
  this.busy = true;
  const sky = this.add.rectangle(480, 270, 960, 540, 0x2b2545, 0.96).setDepth(30).setInteractive();
  const book = this.add.text(480, 480, '📖', { fontSize: '60px' }).setOrigin(0.5).setDepth(32);
  const label = this.add.text(480, 30, '', { fontFamily: 'Georgia, serif', fontSize: '24px', color: '#fff4e0' })
    .setOrigin(0.5).setDepth(32);
  let items = [], score = 0, combo = 0, left = 20000;

  const spawner = this.time.addEvent({ delay: 380, loop: true, callback: () => {
    const bad = Math.random() < noise;
    const icon = bad ? Phaser.Utils.Array.GetRandom(['📱', '💬', '🎵']) : '⭐';
    const item = this.add.text(Phaser.Math.Between(60, 900), 60, icon, { fontSize: '40px' })
      .setOrigin(0.5).setDepth(31);
    item.bad = bad;
    item.speed = Phaser.Math.Between(22, 36) / 100;
    items.push(item);
  }});

  const follow = p => { book.x = Phaser.Math.Clamp(p.x, 40, 920); };
  this.input.on('pointermove', follow);

  const tick = (time, delta) => {
    const k = this.keys;
    const move = (k.D.isDown || k.RIGHT.isDown) - (k.A.isDown || k.LEFT.isDown);
    book.x = Phaser.Math.Clamp(book.x + move * delta * 0.6, 40, 920);
    left -= delta;

    items = items.filter(item => {
      item.y += item.speed * delta;
      if (Math.abs(item.x - book.x) < 48 && Math.abs(item.y - book.y) < 36) {
        if (item.bad) {
          score = Math.max(0, score - 3);
          combo = 0;
          this.cameras.main.shake(200, 0.012);
        } else {
          combo += 1;
          score += combo >= 5 ? 2 : 1;
        }
        item.destroy();
        return false;
      }
      if (item.y > 540) {
        if (!item.bad) combo = 0;
        item.destroy();
        return false;
      }
      return true;
    });

    label.setText(`⏳ ${Math.max(0, Math.ceil(left / 1000))}    ⭐ ${score}    ${combo >= 5 ? '🔥 Double points!' : 'Combo ' + combo}`);
    if (left <= 0) finish();
  };

  const finish = () => {
    this.events.off('update', tick);
    this.input.off('pointermove', follow);
    spawner.remove();
    [sky, book, label, ...items].forEach(o => o.destroy());

    let best = 0;
    try {
      best = Number(localStorage.getItem('room345best')) || 0;
      localStorage.setItem('room345best', Math.max(best, score));
    } catch (e) {}

    const s = this.state;
    const gain = Math.min(25, score);
    s.study = limit(s.study + gain);
    const result = `Score ${score}. Study +${gain}.\n${score > best ? '🎉 New best score!' : 'Best score: ' + best}`;
    if (exam) return this.panel('📝 Exam done', result, [['See your ending', () => this.ending()]]);
    s.energy = limit(s.energy - 20);
    s.phase = 'sleep';
    this.refresh();
    this.panel('📚 Well done', result, [['Go to sleep soon', () => {}]]);
  };

  this.events.on('update', tick);
};
