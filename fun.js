const calmSituation = RoomScene.prototype.situation;
const calmEnding = RoomScene.prototype.ending;
const THOUGHTS = [
  'Why is it SO loud? Do not look annoyed...',
  'I have read this same line six times.',
  'It is 2 AM. TWO. A. M.',
  'That is MY kettle. It even has my sticker.',
  'If I say nothing now, I never will.'
];

let audio;
const chime = note => {
  try {
    audio = audio || new AudioContext();
    audio.resume();
    const sound = audio.createOscillator(), volume = audio.createGain();
    sound.frequency.value = note;
    volume.gain.setValueAtTime(0.08, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.8);
    sound.connect(volume).connect(audio.destination);
    sound.start();
    sound.stop(audio.currentTime + 0.8);
  } catch (e) {}
};

RoomScene.prototype.situation = function () {
  const before = this.children.list.length;
  calmSituation.call(this);
  const made = this.children.list.slice(before);
  const buttons = made.filter(o => o.type === 'Text' && o.input);
  chime(523);

  const thought = this.add.text(480, 228, '💭 ' + THOUGHTS[this.state.day], {
    fontFamily: 'Georgia, serif', fontSize: '15px', fontStyle: 'italic', color: '#8a4f7d'
  }).setOrigin(0.5).setDepth(21).setAlpha(0);
  const bar = this.add.rectangle(170, 468, 620, 8, 0xb07cc6).setOrigin(0, 0.5).setDepth(21).setAlpha(0);
  this.tweens.add({ targets: [thought, bar], alpha: 1, duration: 220, delay: 40, ease: easeOutUI });
  let holding, grow;

  let cleaned = false;
  const cleanup = (fromDestroy) => {
    if (cleaned) return;
    cleaned = true;
    countdown.stop();
    if (holding) holding.remove();
    if (grow) grow.stop();
    if (!fromDestroy && bar.active) bar.destroy();
    if (thought.active) thought.destroy();
  };
  bar.once('destroy', () => cleanup(true));

  const countdown = this.tweens.add({
    targets: bar, scaleX: 0, duration: 15000,
    onComplete: () => {
      cleanup();
      made.forEach(o => o.destroy());
      this.busy = false;
      chime(220);
      this.choose(2);
    }
  });

  buttons.forEach((button, i) => {
    const pick = button.listeners('pointerdown')[0];
    button.removeAllListeners('pointerdown');
    const finish = () => {
      cleanup();
      chime(i === 0 ? 784 : i === 3 ? 196 : 392);
      pick();
    };
    if (i !== 0) return button.on('pointerdown', finish);

    button.setText('💗 Hold to say: ' + button.text);
    const stop = () => {
      if (!holding || !button.active) return;
      holding.remove();
      holding = null;
      grow.stop();
      this.tweens.killTweensOf(button, 'scaleX,scaleY');
      this.tweens.add({ targets: button, scaleX: 1, scaleY: 1, duration: 180, ease: easeOutUI });
      countdown.resume();
      thought.setText('💭 The words got stuck... hold a little longer.');
    };
    button.on('pointerdown', () => {
      countdown.pause();
      thought.setText('💭 Come on... say it...');
      const duration = 1800 - this.state.confidence * 12;
      this.tweens.killTweensOf(button, 'scaleX,scaleY');
      button.setScale(1);
      grow = this.tweens.add({ targets: button, scale: 1.06, duration, ease: 'Linear' });
      holding = this.time.delayedCall(duration, finish);
    });
    button.on('pointerup', stop);
    button.on('pointerout', stop);
  });
};

RoomScene.prototype.ending = function () {
  this.panel = (title, body, buttons) => {
    delete this.panel;
    let found = [];
    try { found = JSON.parse(localStorage.getItem('room345endings')) || []; } catch (e) {}
    if (!found.includes(title)) found.push(title);
    try { localStorage.setItem('room345endings', JSON.stringify(found)); } catch (e) {}
    this.panel(title, `${body}\n🏆 Endings found: ${found.length}/4`, buttons);
  };
  calmEnding.call(this);
};
