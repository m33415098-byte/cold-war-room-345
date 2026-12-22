const timedSituation = RoomScene.prototype.situation;

if (!document.getElementById('own-words-anim-style')) {
  document.head.insertAdjacentHTML('beforeend', `<style id="own-words-anim-style">
    :root { --ease-out: cubic-bezier(0.23, 1, 0.32, 1); }
    #own-words-modal {
      position: fixed; inset: 0; display: flex; align-items: center; justify-content: center;
      background: rgba(43, 37, 69, 0.45); z-index: 9999;
      opacity: 0; transition: opacity 240ms var(--ease-out);
    }
    #own-words-modal[data-open="true"] { opacity: 1; }
    #own-words-modal .ow-card {
      width: min(90vw, 480px); padding: 24px; border-radius: 28px;
      background: rgba(255, 255, 255, 0.25); border: 1px solid rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(14px); box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
      font-family: Georgia, serif; color: #fff; text-align: center;
      transform-origin: center; opacity: 0; transform: scale(0.96);
      transition: opacity 250ms var(--ease-out), transform 250ms var(--ease-out);
    }
    #own-words-modal[data-open="true"] .ow-card { opacity: 1; transform: scale(1); }
    #own-words-modal[data-open="false"] { opacity: 0; transition-duration: 160ms; }
    #own-words-modal[data-open="false"] .ow-card { opacity: 0; transform: scale(0.96); transition-duration: 160ms; }
    #own-words-modal button {
      padding: 10px 18px; border: 0; border-radius: 14px; color: #3d3159; cursor: pointer;
      font-family: Georgia, serif; font-size: 15px;
      transition: transform 160ms var(--ease-out), filter 160ms ease;
    }
    #own-words-modal button:active { transform: scale(0.97); }
    @media (hover: hover) and (pointer: fine) {
      #own-words-modal button:hover { transform: scale(1.03); filter: brightness(1.04); }
      #own-words-modal button:active { transform: scale(0.97); }
    }
    @media (prefers-reduced-motion: reduce) {
      #own-words-modal .ow-card { transform: none; transition: opacity 200ms var(--ease-out); }
      #own-words-modal[data-open="true"] .ow-card { transform: none; }
      #own-words-modal[data-open="false"] .ow-card { transform: none; }
      #own-words-modal button { transition: filter 160ms ease; }
      #own-words-modal button:active { transform: none; }
    }
  </style>`);
}

RoomScene.prototype.situation = function () {
  const before = this.children.list.length;
  timedSituation.call(this);
  const made = this.children.list.slice(before);
  const bar = made.find(o => o.type === 'Rectangle' && o.height === 8);
  if (!bar) return;

  const still = reduceMotion();
  const own = this.add.text(735, 100, '✍️ My own words', { fontFamily: 'Georgia, serif', fontSize: '16px',
    color: '#3d3159', backgroundColor: '#fde6c8', padding: { x: 10, y: 7 } })
    .setOrigin(0.5).setDepth(22).setAlpha(0).setScale(still ? 1 : 0.96)
    .setInteractive({ useHandCursor: true });
  this.tweens.add({ targets: own, alpha: 1, scaleX: 1, scaleY: 1, duration: 220, delay: still ? 0 : 80, ease: easeOutUI });
  bar.once('destroy', () => { if (own.active) own.destroy(); });

  const ownFx = pressFeedback(this, [own]);
  own.on('pointerover', ownFx.over);
  own.on('pointerout', ownFx.out);
  own.on('pointerdown', () => {
    ownFx.down();
    this.tweens.killTweensOf(bar);
    made.forEach(o => { if (o && o.scene) o.destroy(); });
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
  veil.innerHTML = `<div class="ow-card">
    <h2 style="margin:0 0 12px">What do you want to say?</h2>
    <input maxlength="90" placeholder="Type it here..." style="width:100%;box-sizing:border-box;padding:12px;border:0;border-radius:14px;font-size:16px">
    <div style="margin-top:14px;display:flex;gap:10px;justify-content:center">
      <button data-send style="background:#fde6c8">💗 Say it</button>
      <button data-delete style="background:#e4dcf5">🤐 Delete it</button>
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
    setTimeout(done, 170);
  };

  const submitText = async (text) => {
    this.busy = true;
    if (this.cloudTimer) this.cloudTimer.remove();
    this.cloud.setText('💭 Tara is thinking...').setVisible(true);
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
          ['↻ Retry', () => submitText(text)],
          ['✍️ Edit my words', () => { this.busy = true; this.typeWords(text); }],
          ['Pick a preset reply', () => this.situation()]
        ]
      );
    }

    this.panel = () => {};
    writtenChoose.call(this, TYPES.indexOf(reply.tone));
    delete this.panel;
    this.panel('Tara ✨', `You: "${text}"\nTara: ${reply.line}`, [['Continue', () => {}]]);
  };

  const send = () => {
    const text = input.value.trim();
    if (!text) return input.focus();
    close(() => submitText(text));
  };

  veil.querySelector('[data-send]').onclick = send;
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
  veil.querySelector('[data-delete]').onclick = () => {
    close(() => this.choose(2));
  };
};
