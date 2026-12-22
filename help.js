const helpRoom = RoomScene.prototype.create;

RoomScene.prototype.create = function () {
  this.panel = (title, body, buttons) => {
    if (!title.startsWith('Exam week')) RoomScene.prototype.panel.call(this, title, body, buttons);
  };
  helpRoom.call(this);
  delete this.panel;

  const show = () => this.panel('How to play 🌙',
    'It is exam week. Your roommate Tara keeps disturbing you.\nEach day: 💬 Talk  →  📚 Study  →  🌙 Sleep\nJust click the big button at the bottom.\nYour words decide the ending. Can you speak up?',
    [['Got it, let us play!', () => {}]]);

  const ask = this.add.text(915, 22, ' ? ', { fontFamily: 'Georgia, serif', fontSize: '22px', color: '#3d3159',
    backgroundColor: '#fde6c8', padding: { x: 6, y: 3 } })
    .setOrigin(0.5).setDepth(13).setInteractive({ useHandCursor: true });
  const askFx = pressFeedback(this, [ask]);
  ask.on('pointerover', askFx.over);
  ask.on('pointerout', askFx.out);
  ask.on('pointerup', askFx.up);
  ask.on('pointerdown', () => { askFx.down(); if (!this.busy) show(); });

  show();
};
