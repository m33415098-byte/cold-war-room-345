const timedSituation = RoomScene.prototype.situation;

RoomScene.prototype.situation = function () {
  const before = this.children.list.length;
  timedSituation.call(this);
  const made = this.children.list.slice(before);
  const bar = made.find(o => o.type === 'Rectangle' && o.height === 8);
  if (!bar) return;

  const own = this.add.text(735, 100, '✍️ My own words', { fontFamily: 'Georgia, serif', fontSize: '16px',
    color: '#3d3159', backgroundColor: '#fde6c8', padding: { x: 10, y: 7 } })
    .setOrigin(0.5).setDepth(22).setInteractive({ useHandCursor: true });
  bar.once('destroy', () => own.destroy());

  own.on('pointerdown', () => {
    this.tweens.killTweensOf(bar);
    made.forEach(o => o.destroy());
    this.busy = true;
    this.typeWords();
  });
};

RoomScene.prototype.typeWords = function () {
  const keyboard = this.input.keyboard;
  keyboard.enabled = false;
  keyboard.disableGlobalCapture();
  this.input.enabled = false;

  const veil = document.createElement('div');
  veil.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(43,37,69,.45);z-index:10';
  veil.innerHTML = `<div style="width:min(90vw,480px);padding:24px;border-radius:28px;background:rgba(255,255,255,.25);border:1px solid rgba(255,255,255,.7);backdrop-filter:blur(14px);box-shadow:0 12px 40px rgba(0,0,0,.3);font-family:Georgia,serif;color:#fff;text-align:center">
    <h2 style="margin:0 0 12px">What do you want to say?</h2>
    <input maxlength="90" placeholder="Type it here..." style="width:100%;box-sizing:border-box;padding:12px;border:0;border-radius:14px;font-size:16px">
    <div style="margin-top:14px;display:flex;gap:10px;justify-content:center">
      <button data-send style="padding:10px 18px;border:0;border-radius:14px;background:#fde6c8;cursor:pointer">💗 Say it</button>
      <button data-delete style="padding:10px 18px;border:0;border-radius:14px;background:#e4dcf5;cursor:pointer">🤐 Delete it</button>
    </div></div>`;
  document.body.appendChild(veil);
  ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'keydown', 'keyup']
    .forEach(type => veil.addEventListener(type, e => e.stopPropagation()));

  const input = veil.querySelector('input');
  input.focus();

  const close = () => {
    veil.remove();
    keyboard.enabled = true;
    keyboard.enableGlobalCapture();
    keyboard.resetKeys();
    this.input.enabled = true;
  };

  const send = async () => {
    const text = input.value.trim();
    if (!text) return input.focus();
    close();
    this.say('Tara is thinking...');
    const s = this.state;
    let reply = null;
    try {
      const response = await fetch('/api/say', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ day: s.day, text, nature: s.nature, bond: s.bond }),
        signal: AbortSignal.timeout(9000)
      });
      if (response.ok) reply = await response.json();
    } catch (e) {}

    let fallback = '';
    this.panel = (title, body) => { fallback = body; };
    writtenChoose.call(this, reply ? TYPES.indexOf(reply.tone) : 1);
    delete this.panel;
    this.cloud.setVisible(false);
    this.panel(reply ? 'Tara ✨' : 'Tara', `You: "${text}"\nTara: ${reply ? reply.line : fallback}`, [['Continue', () => {}]]);
  };

  veil.querySelector('[data-send]').onclick = send;
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
  veil.querySelector('[data-delete]').onclick = () => {
    close();
    this.choose(2);
  };
};
