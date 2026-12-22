// First-visit How to play, sleek floating top-right utility buttons (Sound, Help, Pause), and Pause menu
const helpRoom = RoomScene.prototype.create;

RoomScene.prototype.create = function () {
  this.panel = (title, body, buttons) => {
    if (!title.startsWith('Exam week')) RoomScene.prototype.panel.call(this, title, body, buttons);
  };
  helpRoom.call(this);
  delete this.panel;

  const showHelp = () => this.panel(
    'How to Play',
    'Five days of exam week. Your roommate Tara keeps interrupting your study and sleep.\n\nEach day:  Talk  →  Study  →  Sleep\nClick objects directly (kettle, clock, timetable, balcony, phone) or walk with WASD / Arrows and press E.\nInside dialogue: Up/Down + Enter (or 1–4). Hold Enter or click for Honest.',
    [['Got it', () => {}]]
  );

  const showPause = () => {
    if (this.busy) return;
    this.panel(
      'Paused',
      `Day ${this.state.day + 1} of 5  ·  Room 345`,
      [
        ['Resume', () => {}],
        ['How to Play', () => showHelp()],
        [window.gameMuted ? 'Unmute Sound' : 'Mute Sound', () => {
          toggleMute();
          updateMuteText();
          showPause();
        }],
        ['Title Menu', () => this.scene.start('Title')],
        ['New Game (clear save)', () => {
          try { localStorage.removeItem('room345'); } catch (e) {}
          this.scene.restart();
        }]
      ]
    );
  };

  // Sleek floating top-right utility pill cluster
  const mkBtn = (x, w, label, onClick) => {
    const bg = this.add.graphics({ x, y: 24 }).setDepth(12.5);
    drawPixelButton(bg, w, 28, 'idle');
    const t = this.add.text(x, 24, label, {
      fontFamily: THEME.fontBody, fontSize: '11px', fontStyle: 'bold', color: THEME.paperHex
    }).setOrigin(0.5).setDepth(13).setInteractive({ useHandCursor: true });
    const fx = pressFeedback(this, [bg, t], (on) => {
      drawPixelButton(bg, w, 28, on ? 'focus' : 'idle');
      t.setColor(on ? THEME.amberHex : THEME.paperHex);
    });
    t.on('pointerover', fx.over);
    t.on('pointerout', fx.out);
    t.on('pointerdown', () => { fx.down(); onClick(); });
    return t;
  };

  const muteBtn = mkBtn(804, 62, window.gameMuted ? 'Muted' : 'Sound', () => {
    toggleMute();
    updateMuteText();
  });
  const updateMuteText = () => muteBtn.setText(window.gameMuted ? 'Muted' : 'Sound');

  mkBtn(858, 34, '?', () => { if (!this.busy) showHelp(); });
  mkBtn(912, 62, 'Pause', () => showPause());

  this.events.on('update', () => {
    if (!this.keys || document.getElementById('own-words-modal')) return;
    if (Phaser.Input.Keyboard.JustDown(this.keys.M)) {
      toggleMute();
      updateMuteText();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC) && !this.busy) {
      showPause();
    }
  });

  let seen = false;
  try { seen = localStorage.getItem('room345seenHelp') === '1'; } catch (e) {}
  if (!seen) {
    try { localStorage.setItem('room345seenHelp', '1'); } catch (e) {}
    showHelp();
  }
};
