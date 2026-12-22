// Subtle amber target indicator and sleek bottom-right phase action CTA
const guideCreate = RoomScene.prototype.create;
const guideRefresh = RoomScene.prototype.refresh;

RoomScene.prototype.create = function () {
  this.arrow = null;
  guideCreate.call(this);
  this.cloud.setY(468);

  // Subtle amber diamond pin above the active objective
  const m = this.add.graphics();
  m.fillStyle(THEME.amber, 0.22).fillCircle(0, 0, 14);
  m.fillStyle(THEME.amber, 1).fillTriangle(-7, -8, 7, -8, 0, 2);
  m.fillStyle(THEME.paper, 0.95).fillTriangle(-3, -7, 3, -7, 0, -2);
  this.arrow = this.add.container(0, 0, [m]).setDepth(11).setSize(42, 42)
    .setInteractive({ useHandCursor: true });
  if (!reduceMotion()) {
    this.tweens.add({ targets: m, y: -6, yoyo: true, repeat: -1, duration: 850, ease: 'Sine.easeInOut' });
  }

  // Sleek bottom-right primary button aligned cleanly beside the bottom stat bar
  this.nextBg = this.add.graphics({ x: 824, y: 514 }).setDepth(11.5);
  drawPixelButton(this.nextBg, 232, 36, 'primary');
  this.next = this.add.text(824, 514, '', {
    fontFamily: THEME.fontBody, fontSize: '13px', fontStyle: 'bold', color: THEME.nightHex
  }).setOrigin(0.5).setDepth(12).setInteractive({ useHandCursor: true });

  const triggerNext = () => {
    if (this.busy) return;
    const phase = this.state.phase;
    if (phase === 'talk') return this.situation();
    if (phase === 'study') return this.study();
    return this.rest();
  };

  this.next.on('pointerdown', triggerNext);
  this.arrow.on('pointerdown', triggerNext);

  this.refresh();
};

RoomScene.prototype.refresh = function () {
  guideRefresh.call(this);
  if (!this.arrow) return;
  const phase = this.state.phase;
  const pos = phase === 'talk'
    ? (this.state.day === 2 ? [689, 108] : [602, 272])
    : phase === 'study' ? [312, 186] : [176, 336];
  this.arrow.setPosition(pos[0], pos[1]);
  this.next.setText({
    talk: 'Talk to Tara',
    study: this.state.day === 4 ? 'Take the Exam' : 'Start Studying',
    sleep: 'Go to Sleep'
  }[phase]);
};

RoomScene.prototype.study = function () {
  const last = this.state.history[this.state.history.length - 1];
  const noise = { honest: 0.2, hint: 0.4, silent: 0.6, snap: 0.5 }[last] || 0.4;
  const exam = this.state.day === 4;
  this.panel(
    exam ? 'Final Exam' : 'Study Session',
    'Move with your mouse or A/D / Arrow keys.\n\nCatch amber sparks for points.\nGrab headphones (shield) and chai (slow time).\nDodge phones, chat bubbles, and loud music.',
    [['Start', () => this.focusGame(noise, exam)]]
  );
};
