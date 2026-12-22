const timedSituation = RoomScene.prototype.situation;

if (!document.getElementById('own-words-anim-style')) {
  document.head.insertAdjacentHTML('beforeend', `<style id="own-words-anim-style">
    #own-words-modal {
      position: fixed; inset: 0; display: flex; align-items: center; justify-content: center;
      background: rgba(15, 21, 35, 0.72); backdrop-filter: blur(4px); z-index: 9999;
      opacity: 0; transition: opacity 220ms var(--ease-out);
    }
    #own-words-modal[data-open="true"] { opacity: 1; }
    #own-words-modal .ow-card {
      width: min(92vw, 510px); padding: 26px 28px; border-radius: 14px;
      background: #161F31; border: 1.5px solid #526482;
      box-shadow: 0 20px 50px rgba(7, 10, 18, 0.65);
      color: #EFE7D6; text-align: left;
      transform-origin: center; opacity: 0; transform: scale(0.96);
      transition: opacity 220ms var(--ease-out), transform 220ms var(--ease-out);
    }
    #own-words-modal[data-open="true"] .ow-card { opacity: 1; transform: scale(1); }
    #own-words-modal[data-open="false"] { opacity: 0; transition-duration: 150ms; }
    #own-words-modal[data-open="false"] .ow-card { opacity: 0; transform: scale(0.96); transition-duration: 150ms; }
    #own-words-modal h2 {
      margin: 0 0 6px; font-family: "Fraunces", Georgia, serif; font-size: 22px; color: #F2B661; font-weight: 500;
    }
    #own-words-modal p {
      margin: 0 0 16px; font-family: "IBM Plex Sans", sans-serif; font-size: 13.5px; color: #A8B5C9;
    }
    #own-words-modal input {
      width: 100%; box-sizing: border-box; padding: 12px 14px; border-radius: 10px;
      background: #0F1523; color: #EFE7D6;
      border: 1.5px solid #526482; outline: none;
      font-family: "IBM Plex Sans", sans-serif; font-size: 15px;
      transition: border-color 140ms ease;
    }
    #own-words-modal input:focus { border-color: #F2B661; }
    #own-words-modal .ow-actions {
      margin-top: 16px; display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap;
    }
    #own-words-modal button {
      padding: 9px 18px; border-radius: 9px; border: 1.25px solid #526482; cursor: pointer;
      font-family: "IBM Plex Sans", sans-serif; font-size: 13px; font-weight: 600;
      transition: transform 140ms var(--ease-out), background-color 140ms ease, border-color 140ms ease;
    }
    #own-words-modal button[data-send] { background: #F2B661; color: #0F1523; border-color: #FFDEA6; }
    #own-words-modal button[data-delete] { background: #243047; color: #EFE7D6; }
    #own-words-modal button[data-cancel] { background: transparent; color: #A8B5C9; }
    #own-words-modal button:focus-visible { outline: 2px solid #F2B661; outline-offset: 2px; }
    #own-words-modal button:active { transform: scale(0.97); }
    @media (hover: hover) and (pointer: fine) {
      #own-words-modal button:hover { border-color: #F2B661; }
    }
    @media (prefers-reduced-motion: reduce) {
      #own-words-modal .ow-card { transform: none; transition: opacity 180ms var(--ease-out); }
      #own-words-modal[data-open="true"] .ow-card, #own-words-modal[data-open="false"] .ow-card { transform: none; }
      #own-words-modal button:active { transform: none; }
    }
  </style>`);
}

RoomScene.prototype.situation = function () {
  const before = this.children.list.length;
  timedSituation.call(this);
  const made = this.children.list.slice(before);
  const bar = made.find(o => o.type === 'Rectangle' && o.height === 7 && o.depth === 22);
  if (!bar) return;

  const still = reduceMotion();
  const meta = this._panelMeta;
  const ownX = meta ? meta.cardX - meta.cardW / 2 + 94 : 128;
  const ownY = meta ? meta.cardY - meta.cardH / 2 - 28 : 100;

  const ownBg = this.add.graphics({ x: ownX, y: ownY }).setDepth(22).setAlpha(0);
  drawPixelButton(ownBg, 188, 37, 'idle');
  const own = this.add.text(ownX, ownY, 'Write my own words', {
    fontFamily: THEME.fontBody, fontSize: '12px', fontStyle: 'bold', color: THEME.amberHex
  }).setOrigin(0.5).setDepth(23).setAlpha(0).setInteractive({ useHandCursor: true });

  this.tweens.add({ targets: [ownBg, own], alpha: 1, duration: 200, delay: still ? 0 : 80, ease: easeOutUI });
  bar.once('destroy', () => {
    if (own.active) own.destroy();
    if (ownBg.active) ownBg.destroy();
  });

  const ownFx = pressFeedback(this, [ownBg, own], (on) => {
    if (ownBg.scene) drawPixelButton(ownBg, 188, 37, on ? 'focus' : 'idle');
  });
  own.on('pointerover', ownFx.over);
  own.on('pointerout', ownFx.out);
  own.on('pointerdown', () => {
    ownFx.down();
    this.tweens.killTweensOf(bar);
    made.forEach(o => { if (o && o.scene) o.destroy(); });
    if (this._panelKeyHandler) {
      this.events.off('update', this._panelKeyHandler);
      this._panelKeyHandler = null;
    }
    this._panelMeta = null;
    this.busy = true;
    this.typeWords();
  });
};

RoomScene.prototype.typeWords = function (initialText = '') {
  const keyboard = this.input.keyboard;
  keyboard.enabled = false;
  keyboard.disableGlobalCapture();
  this.input.enabled = false;

  const veil = document.createElement('div');
  veil.id = 'own-words-modal';
  veil.innerHTML = `<div class="ow-card" role="dialog" aria-modal="true" aria-labelledby="ow-title">
    <h2 id="ow-title">Say it in your own words</h2>
    <p>Up to 90 characters. Press Esc to go back to the choices.</p>
    <input maxlength="90" placeholder="Type what you want to say to Tara...">
    <div class="ow-actions">
      <button data-cancel type="button">Back</button>
      <button data-delete type="button">Stay silent</button>
      <button data-send type="button">Say it</button>
    </div></div>`;
  document.body.appendChild(veil);
  ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'keydown', 'keyup']
    .forEach(type => veil.addEventListener(type, e => e.stopPropagation()));

  requestAnimationFrame(() => {
    requestAnimationFrame(() => { veil.dataset.open = 'true'; });
  });

  const input = veil.querySelector('input');
  input.value = initialText;
  input.focus();

  let closing = false;
  const close = (after) => {
    if (closing) return;
    closing = true;
    veil.dataset.open = 'false';
    const done = () => {
      veil.remove();
      keyboard.enabled = true;
      keyboard.enableGlobalCapture();
      keyboard.resetKeys();
      this.input.enabled = true;
      if (after) after();
    };
    setTimeout(done, 160);
  };

  const submitText = async (text) => {
    this.busy = true;
    if (this.cloudTimer) this.cloudTimer.remove();
    this.cloud.setText('Tara is thinking...').setVisible(true);
    const s = this.state;
    let reply = null;
    let reason = 'Could not reach Tara right now.';
    try {
      const response = await fetch('/api/say', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ day: s.day, text, nature: s.nature, bond: s.bond }),
        signal: AbortSignal.timeout(9000)
      });
      if (response.ok) {
        const data = await response.json();
        if (data && TYPES.includes(data.tone) && data.line) reply = data;
      } else {
        const err = await response.json().catch(() => ({}));
        if (err.error === 'no key') reason = 'AI key is not set up on the server.';
        else if (response.status === 404) reason = 'The /api/say route is not running here.';
      }
    } catch (e) {
      reason = e && e.name === 'TimeoutError' ? 'Tara took too long to reply.' : 'Could not reach Tara right now.';
    }

    this.cloud.setVisible(false);
    if (!reply) {
      return this.panel(
        'Tara didn\'t hear you',
        `${reason}\nYour turn wasn't counted.`,
        [
          ['Retry', () => submitText(text)],
          ['Edit my words', () => { this.busy = true; this.typeWords(text); }],
          ['Pick a preset reply', () => this.situation()]
        ]
      );
    }

    this.panel = () => {};
    writtenChoose.call(this, TYPES.indexOf(reply.tone));
    delete this.panel;
    this.panel('Tara (AI)', `You: "${text}"\nTara: ${reply.line}`, [['Continue', () => {}]]);
  };

  const send = () => {
    const text = input.value.trim();
    if (!text) return input.focus();
    close(() => submitText(text));
  };

  veil.querySelector('[data-send]').onclick = send;
  veil.querySelector('[data-cancel]').onclick = () => close(() => this.situation());
  veil.querySelector('[data-delete]').onclick = () => close(() => this.choose(2));
  veil.addEventListener('keydown', e => {
    if (e.key === 'Escape') close(() => this.situation());
    else if (e.key === 'Enter' && document.activeElement === input) send();
  });
};
