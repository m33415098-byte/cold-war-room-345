const guideCreate = RoomScene.prototype.create;
const guideRefresh = RoomScene.prototype.refresh;

function tagBubbles() {
  this.children.list.forEach(o => {
    if (o.type !== 'Container' || o.depth !== 31 || o.tagged) return;
    o.tagged = true;
    const icon = o.list[1].text;
    const word = icon === '⭐' ? 'CATCH' : (icon === '🎧' || icon === '🫖') ? 'POWER' : 'DODGE';
    o.add(this.add.text(0, 42, word, { fontFamily: 'Georgia, serif', fontSize: '14px', color: '#ffffff',
      backgroundColor: word === 'DODGE' ? '#b84a6b' : '#3f7d68', padding: { x: 5, y: 2 } }).setOrigin(0.5));
  });
}

RoomScene.prototype.create = function () {
  this.arrow = null;
  guideCreate.call(this);
  this.cloud.setY(435);

  this.arrow = this.add.text(0, 0, '👇', { fontSize: '40px' }).setOrigin(0.5).setDepth(11);
  this.tweens.add({ targets: this.arrow, scale: 1.3, yoyo: true, repeat: -1, duration: 500 });

  this.next = this.add.text(480, 485, '', { fontFamily: 'Georgia, serif', fontSize: '22px', color: '#3d3159',
    backgroundColor: '#fde6c8', padding: { x: 26, y: 10 } })
    .setOrigin(0.5).setDepth(12).setInteractive({ useHandCursor: true });
  this.next.on('pointerdown', () => {
    if (this.busy) return;
    const phase = this.state.phase;
    const [x, y] = { talk: [690, 380], study: [270, 300], sleep: [215, 380] }[phase];
    this.player.setPosition(x, y);
    this.target = null;
    if (phase === 'talk') this.situation();
    else if (phase === 'study') this.study();
    else this.rest();
  });
  this.arrow.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.next.emit('pointerdown'));

  this.events.off('update', tagBubbles, this);
  this.events.on('update', tagBubbles, this);
  this.refresh();
};

RoomScene.prototype.refresh = function () {
  guideRefresh.call(this);
  if (!this.arrow) return;
  const phase = this.state.phase;
  const [x, y] = { talk: [735, 300], study: [270, 135], sleep: [125, 295] }[phase];
  this.arrow.setPosition(x, y);
  this.next.setText({ talk: '💬 Talk to Tara', study: '📚 Study now', sleep: '🌙 Go to sleep' }[phase]);
};

RoomScene.prototype.study = function () {
  const last = this.state.history[this.state.history.length - 1];
  const noise = { honest: 0.2, hint: 0.4, silent: 0.6, snap: 0.5 }[last] || 0.4;
  const exam = this.state.day === 4;
  this.panel(exam ? '📝 The exam' : '📚 How to play',
    'Move your mouse left and right.\n⭐ CATCH for points\n🎧 🫖 POWER: shield and slow time\n📱 💬 🎵 DODGE',
    [['Go!', () => this.focusGame(noise, exam)]]);
};
