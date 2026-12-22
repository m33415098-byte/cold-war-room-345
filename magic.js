// Custom editorial indie dialogue box, hand-painted portraits, choices & keyboard navigation
RoomScene.prototype.panel = function (title, body, buttons) {
  this.busy = true;
  this.target = null;
  const still = reduceMotion();

  if (this._panelKeyHandler) {
    this.events.off('update', this._panelKeyHandler);
    this._panelKeyHandler = null;
  }

  const isSituation = typeof DAYS !== 'undefined' && DAYS.some(d => d[0] === title);
  const isTara = title.startsWith('Tara') || isSituation;
  const isEnding = ['Unspoken Agreement', 'Breaking Point', 'Peaceful Room', 'Silent Distance'].some(e => title.includes(e));

  // Select hand-painted 256x256 portrait
  let portraitKey = null;
  if (isTara && this.state) {
    if (this.state.bond < 40) portraitKey = 'port_tara_hurt';
    else if (isSituation && (this.state.day === 0 || this.state.day === 1)) portraitKey = 'port_tara_talk';
    else portraitKey = 'port_tara_warm';
  } else if (this.state && (title.includes('Exam') || title.includes('Study') || title.includes('Chai') || title.includes('quiet') || title.includes('Noisy') || isEnding)) {
    const stressed = isEnding ? title.includes('Breaking') || title.includes('Silent') : (this.state.sleep < 45 || this.state.focus < 40);
    portraitKey = stressed ? 'port_player_stressed' : 'port_player';
  }

  // Hide HUD CTA & target marker while any dialogue/modal is open
  [this.next, this.nextBg, this.arrow].forEach(obj => {
    if (obj && obj.scene) obj.setVisible(false);
  });

  const backdrop = this.add.rectangle(480, 270, 960, 540, THEME.night, isSituation || isTara ? 0.44 : 0.72)
    .setInteractive().setAlpha(0);

  const items = [backdrop];
  const btnCount = buttons.length;
  const useBottomDock = isSituation || isTara;

  const cardW = useBottomDock ? 892 : 640;
  const cardX = 480;
  const baseCardH = useBottomDock ? (isSituation ? 136 : 126) : 200;

  const card = this.add.graphics({ x: cardX, y: useBottomDock ? 452 : 270 }).setAlpha(0).setScale(still ? 1 : 0.98);
  items.push(card);

  let textLeft = cardX - cardW / 2 + 32;
  let textWrapW = cardW - 64;
  const animTargets = [card];
  let port = null;
  let portFrame = null;

  if (portraitKey && this.textures.exists(portraitKey)) {
    const pSize = useBottomDock ? 92 : 84;
    const px = cardX - cardW / 2 + 64;
    portFrame = this.add.graphics().setAlpha(0);
    port = this.add.image(px, 0, portraitKey).setDisplaySize(pSize, pSize).setAlpha(0);
    items.push(portFrame, port);
    textLeft = px + pSize / 2 + 24;
    textWrapW = (cardX + cardW / 2) - textLeft - 30;
  }

  const cleanTitle = title.replace(/[✨🌙📝📚🫖🤫☕🏆⚡🌸🌫️🤝🎉]/g, '').trim();
  const titleText = this.add.text(useBottomDock || portraitKey ? textLeft : cardX, 0, cleanTitle, {
    fontFamily: THEME.fontDisplay, fontSize: useBottomDock ? '19px' : '24px', fontStyle: 'normal',
    color: isEnding && title.includes('Breaking') ? THEME.stressHex : THEME.amberHex
  }).setOrigin(useBottomDock || portraitKey ? 0 : 0.5, 0.5).setAlpha(0);
  items.push(titleText);
  animTargets.push(titleText);

  const bodyText = this.add.text(useBottomDock || portraitKey ? textLeft : cardX, 0, body, {
    fontFamily: THEME.fontBody, fontSize: '15px',
    color: THEME.paperHex, align: useBottomDock || portraitKey ? 'left' : 'center',
    lineSpacing: 6, wordWrap: { width: textWrapW }
  }).setOrigin(useBottomDock || portraitKey ? 0 : 0.5, 0).setAlpha(0);
  items.push(bodyText);
  animTargets.push(bodyText);

  const bodyH = Math.ceil(bodyText.height);
  const btnGap = 44;
  const btnStackH = btnCount * btnGap;
  const cardH = useBottomDock
    ? Math.max(baseCardH, 74 + bodyH + (isSituation ? 24 : 18))
    : Math.max(220, 102 + bodyH + 26 + btnStackH + 16);
  const cardY = useBottomDock ? 452 : 270;

  card.setPosition(cardX, cardY);
  drawPixelPanel(card, 0, 0, cardW, cardH, {
    fill: THEME.shadow, alpha: 0.94, border: isEnding ? THEME.amber : THEME.border, radius: 14
  });

  const titleY = useBottomDock ? cardY - cardH / 2 + 28 : cardY - cardH / 2 + 36;
  const bodyY = useBottomDock ? titleY + 26 : titleY + 34;
  titleText.setY(titleY);
  bodyText.setY(bodyY);

  if (port && portFrame) {
    const pSize = useBottomDock ? 92 : 84;
    const py = useBottomDock ? cardY : cardY - cardH / 2 + 70;
    port.setPosition(port.x, py);
    portFrame.clear();
    portFrame.fillStyle(0x0b101d, 0.9).fillRoundedRect(port.x - pSize / 2 - 4, py - pSize / 2 - 4, pSize + 8, pSize + 8, 10);
    portFrame.lineStyle(1.5, THEME.amber, 0.72).strokeRoundedRect(port.x - pSize / 2 - 4, py - pSize / 2 - 4, pSize + 8, pSize + 8, 10);
    this.tweens.add({ targets: [portFrame, port], alpha: 1, duration: 220, ease: easeOutUI });
  }

  let closing = false;
  const closeAndRun = (action) => {
    if (closing) return;
    closing = true;
    if (this._panelKeyHandler) {
      this.events.off('update', this._panelKeyHandler);
      this._panelKeyHandler = null;
    }
    const finish = () => {
      items.forEach(o => { if (o && o.scene) o.destroy(); });
      this._panelMeta = null;
      this.busy = false;
      [this.next, this.nextBg, this.arrow].forEach(obj => {
        if (obj && obj.scene) obj.setVisible(true);
      });
      action();
    };
    this.tweens.add({ targets: backdrop, alpha: 0, duration: still ? 80 : 140, ease: easeOutUI });
    this.tweens.add({
      targets: items.filter(o => o !== backdrop),
      alpha: 0, duration: still ? 80 : 140, ease: easeOutUI, onComplete: finish
    });
  };

  const btnEntries = [];
  const choiceStartY = useBottomDock
    ? (cardY - cardH / 2 - 28 - (btnCount - 1) * btnGap)
    : (cardY + cardH / 2 - 30 - (btnCount - 1) * btnGap);
  const btnW = useBottomDock ? (isSituation ? 560 : 196) : 380;
  const btnX = useBottomDock ? (isSituation ? 646 : (cardX + cardW / 2 - 120)) : cardX;

  let focusIndex = 0;

  buttons.forEach(([label, action], i) => {
    const by = useBottomDock && !isSituation ? cardY + 28 : choiceStartY + i * btnGap;
    const bh = 37;
    const bg = this.add.graphics({ x: btnX, y: by }).setAlpha(0).setScale(still ? 1 : 0.98);
    drawPixelButton(bg, btnW, bh, i === 0 ? 'focus' : 'idle');

    const numPrefix = btnCount > 1 && isSituation ? `${i + 1}.  ` : '';
    const txt = this.add.text(
      useBottomDock && isSituation ? btnX - btnW / 2 + 18 : btnX,
      by,
      numPrefix + label,
      {
        fontFamily: THEME.fontBody, fontSize: '14px',
        fontStyle: !isSituation && btnCount === 1 ? 'bold' : 'normal',
        color: THEME.paperHex, wordWrap: { width: btnW - 34 }
      }
    ).setOrigin(useBottomDock && isSituation ? 0 : 0.5, 0.5).setAlpha(0);

    const hit = this.add.zone(btnX, by, btnW, bh).setInteractive({ useHandCursor: true });
    txt.setInteractive({ useHandCursor: true });

    const fx = pressFeedback(this, [bg, txt]);
    const pick = () => closeAndRun(action);

    txt.on('pointerover', () => { if (closing) return; focusIndex = i; renderFocus(); fx.over(); });
    txt.on('pointerout', fx.out);
    txt.on('pointerdown', () => { fx.down(); pick(); });

    hit.on('pointerover', () => { if (closing) return; focusIndex = i; renderFocus(); fx.over(); });
    hit.on('pointerout', () => { fx.out(); txt.emit('pointerout'); });
    hit.on('pointerup', () => txt.emit('pointerup'));
    hit.on('pointerdown', () => { fx.down(); txt.emit('pointerdown'); });

    const delay = still ? 0 : 28 + i * 24;
    this.tweens.add({ targets: [bg, txt], alpha: 1, scaleX: 1, scaleY: 1, duration: 190, delay, ease: easeOutUI });

    items.push(bg, txt, hit);
    btnEntries.push({ bg, txt, hit, bw: btnW, bh, label, pick, action, numPrefix });
  });

  const renderFocus = () => {
    btnEntries.forEach((entry, i) => {
      if (!entry.bg.scene) return;
      const focused = i === focusIndex;
      const isPrimary = btnCount === 1 && focused;
      drawPixelButton(entry.bg, entry.bw, entry.bh, isPrimary ? 'primary' : focused ? 'focus' : 'idle');
      entry.txt.setColor(isPrimary ? THEME.nightHex : focused ? THEME.amberHex : THEME.paperHex);
    });
  };
  renderFocus();

  this.tweens.add({ targets: backdrop, alpha: 1, duration: 200, ease: easeOutUI });
  this.tweens.add({ targets: animTargets, alpha: 1, scaleX: 1, scaleY: 1, duration: 210, ease: easeOutUI });
  items.forEach(o => o.setDepth(20));

  const k = this.keys;
  if (k) {
    [k.ENTER, k.SPACE, k.E, k.UP, k.DOWN, k.W, k.S].forEach(key => Phaser.Input.Keyboard.JustDown(key));
    const onKeyTick = () => {
      if (closing || !this.busy || document.getElementById('own-words-modal')) return;
      if (btnEntries.length > 1) {
        if (Phaser.Input.Keyboard.JustDown(k.UP) || Phaser.Input.Keyboard.JustDown(k.W)) {
          focusIndex = (focusIndex - 1 + btnEntries.length) % btnEntries.length;
          renderFocus();
        } else if (Phaser.Input.Keyboard.JustDown(k.DOWN) || Phaser.Input.Keyboard.JustDown(k.S)) {
          focusIndex = (focusIndex + 1) % btnEntries.length;
          renderFocus();
        }
      }
      [k.ONE, k.TWO, k.THREE, k.FOUR].forEach((numKey, idx) => {
        if (numKey && idx < btnEntries.length && Phaser.Input.Keyboard.JustDown(numKey)) {
          focusIndex = idx;
          renderFocus();
          if (!(this._holdKeyMode && idx === 0)) btnEntries[idx].txt.emit('pointerdown');
        }
      });
      if (Phaser.Input.Keyboard.JustDown(k.ENTER) || Phaser.Input.Keyboard.JustDown(k.SPACE)) {
        btnEntries[focusIndex].txt.emit('pointerdown');
      }
      if (this._holdKeyMode && focusIndex === 0 && (Phaser.Input.Keyboard.JustUp(k.ENTER) || Phaser.Input.Keyboard.JustUp(k.SPACE))) {
        btnEntries[0].txt.emit('pointerup');
      }
    };
    this._panelKeyHandler = onKeyTick;
    this.events.on('update', onKeyTick);
  }

  this._panelMeta = {
    cardX, cardY, cardW, cardH, useBottomDock, isSituation, items,
    buttons: btnEntries, closeAndRun,
    getFocus: () => focusIndex,
    setFocus: (i) => { focusIndex = i; renderFocus(); }
  };
};
