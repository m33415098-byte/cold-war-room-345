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
  if (window.gameMuted) return;
  try {
    audio = audio || new AudioContext();
    audio.resume();
    const sound = audio.createOscillator(), volume = audio.createGain();
    sound.frequency.value = note;
    sound.type = 'triangle';
    volume.gain.setValueAtTime(0.06, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.5);
    sound.connect(volume).connect(audio.destination);
    sound.start();
    sound.stop(audio.currentTime + 0.5);
  } catch (e) {}
};

RoomScene.prototype.situation = function () {
  const before = this.children.list.length;
  calmSituation.call(this);
  const made = this.children.list.slice(before);
  const meta = this._panelMeta;
  const buttons = meta ? meta.buttons.map(b => b.txt) : made.filter(o => o.type === 'Text' && o.input);
  chime(440);

  // Subtle italic inner thought line inside bottom of dialogue box
  const thought = this.add.text(
    meta ? meta.cardX - meta.cardW / 2 + 134 : 480,
    meta ? meta.cardY + 28 : 228,
    `“${THOUGHTS[this.state.day]}”`,
    { fontFamily: THEME.fontBody, fontSize: '13px', fontStyle: 'italic', color: THEME.muted, wordWrap: { width: 690 } }
  ).setOrigin(0, 0).setDepth(21).setAlpha(0);

  // Sleek recessed timer track + warm amber countdown bar (shifts to muted crimson < 5s)
  const barW = 196, barH = 7;
  const barX = meta ? meta.cardX + meta.cardW / 2 - 28 - barW : 170;
  const barY = meta ? meta.cardY - meta.cardH / 2 + 28 : 468;
  const track = this.add.rectangle(barX, barY, barW, barH, THEME.night, 1)
    .setOrigin(0, 0.5).setDepth(21).setStrokeStyle(1, THEME.border, 0.75);
  const bar = this.add.rectangle(barX, barY, barW, barH, THEME.amber, 1)
    .setOrigin(0, 0.5).setDepth(22);

  this.tweens.add({ targets: [thought, track, bar], alpha: 1, duration: 200, ease: easeOutUI });
  let holding, grow;
  this._holdKeyMode = true;

  let cleaned = false;
  const cleanup = (fromDestroy) => {
    if (cleaned) return;
    cleaned = true;
    this._holdKeyMode = false;
    countdown.stop();
    if (holding) holding.remove();
    if (grow) grow.stop();
    if (track.active) track.destroy();
    if (!fromDestroy && bar.active) bar.destroy();
    if (thought.active) thought.destroy();
  };
  bar.once('destroy', () => cleanup(true));

  const countdown = this.tweens.add({
    targets: bar, scaleX: 0, duration: 15000,
    onUpdate: () => {
      if (bar.active && bar.scaleX < 0.34) bar.setFillStyle(THEME.stress);
    },
    onComplete: () => {
      cleanup();
      made.forEach(o => { if (o && o.scene) o.destroy(); });
      if (this._panelKeyHandler) {
        this.events.off('update', this._panelKeyHandler);
        this._panelKeyHandler = null;
      }
      this._panelMeta = null;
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
      chime(i === 0 ? 660 : i === 3 ? 196 : 392);
      pick();
    };
    if (i !== 0) return button.on('pointerdown', finish);

    const orig = button.text.replace(/^1\.\s+/, '');
    button.setText(`1.  [Hold] ${orig}`);
    const stop = () => {
      if (!holding || !button.active) return;
      holding.remove();
      holding = null;
      grow.stop();
      this.tweens.killTweensOf(button, 'scaleX,scaleY');
      this.tweens.add({ targets: button, scaleX: 1, scaleY: 1, duration: 140, ease: easeOutUI });
      countdown.resume();
      thought.setText('“The words got stuck... hold a little longer.”');
    };
    button.on('pointerdown', () => {
      if (holding) return;
      countdown.pause();
      thought.setText('“Hold on... say it...”');
      const duration = Math.max(550, 1800 - this.state.confidence * 12);
      this.tweens.killTweensOf(button, 'scaleX,scaleY');
      button.setScale(1);
      grow = this.tweens.add({ targets: button, scaleX: 1.025, scaleY: 1.025, duration, ease: 'Linear' });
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
    this.panel(title, `${body}\n\nEndings unlocked: ${found.length} of 4`, buttons);
  };
  calmEnding.call(this);
};
