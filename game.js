const buildPlayer = RoomScene.prototype.create;
const movePlayer = RoomScene.prototype.update;
const limit = v => Math.max(0, Math.min(100, Math.round(v)));

const DAYS = [
  ['Reels at midnight', 'You open your book. Tara watches reels at full volume.',
    ['"Could you use earphones? I need to study."', 'Sigh loudly and look at your book.', 'Say nothing.', '"Can you EVER be quiet?"']],
  ['Just one thing', '"Listen, listen! You will not believe what happened in class!"',
    ['"I want to hear it after my study hour."', '"Hmm... mm-hmm..." while reading.', 'Listen to the whole story.', '"I do not care. Stop."']],
  ['Balcony at 2 AM', 'Tara is laughing on a call on the balcony. You cannot sleep.',
    ['"I need sleep. Could you talk softly?"', 'Turn over and cough loudly.', 'Cover your head with the pillow.', 'Slam the balcony door.']],
  ['The kettle', 'Your kettle is warm and empty. Again.',
    ['"Please ask me before using my kettle."', '"Wow, this kettle is busy these days."', 'Refill it quietly.', 'Take the kettle and hide it.']],
  ['Exam morning', 'Tara is awake. "Big day, huh? Are we... okay?"',
    ['"Some things were hard for me. Can we talk tonight?"', '"We will see."', '"Yes. All fine."', '"Just leave me alone."']]
];

const TYPES = ['honest', 'hint', 'silent', 'snap'];

const REPLIES = {
  Talkative: ['"Oh! Why did you not say? Okay, zipping it!"', '"Huh? Anyway, as I was saying..."', '"You are the BEST listener."', '"Whoa. I was only talking..."'],
  Careless: ['"Oh no, I did not notice. Sorry!"', '"Hm? Did you say something?"', 'Tara happily carries on.', '"Okay, okay! Chill!"'],
  Sensitive: ['"Sorry... thank you for telling me nicely."', '"Are you upset with me?"', '"You are very quiet today..."', 'Tara\'s eyes fill up. She turns away.'],
  Understanding: ['"Of course. Tell me any time."', '"I think you want to say something?"', '"You can tell me if I bother you."', '"That hurt. But I think you are stressed."'],
  Defensive: ['"Fine... I will try."', '"If you have a problem, say it."', 'Tara shrugs.', '"Excuse me? It is my room too!"']
};

RoomScene.prototype.create = function () {
  buildPlayer.call(this);

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('room345')); } catch (e) {}
  this.state = saved || {
    day: 0, phase: 'talk', focus: 60, energy: 70, sleep: 70, study: 0, confidence: 30, bond: 50,
    nature: Phaser.Utils.Array.GetRandom(Object.keys(REPLIES)), history: []
  };

  // Hand-illustrated full-body Tara sprite (tara.png / tara_hurt.png)
  const tShadow = this.add.ellipse(0, 0, 58, 16, 0x090d16, 0.45);
  this.taraSprite = this.add.sprite(0, 0, 'char_tara').setDisplaySize(66, 182).setOrigin(0.5, 0.97);
  this.taraBaseSX = this.taraSprite.scaleX;
  this.taraBaseSY = this.taraSprite.scaleY;
  this.tara = this.add.container(602, 468, [tShadow, this.taraSprite]).setDepth(4.8);
  this.taraBreath = 0;

  // Hidden logical bar string kept for compatibility
  this.bar = this.add.text(0, 0, '', { fontSize: '1px' }).setVisible(false);

  this.hint.removeAllListeners('pointerdown').on('pointerdown', () => this.think());

  this.say = text => {
    this.cloud.setText(text).setVisible(true);
    if (this.cloudTimer) this.cloudTimer.remove();
    this.cloudTimer = this.time.delayedCall(3400, () => this.cloud.setVisible(false));
  };

  this.floatNote = (text, x, y, color = THEME.amberHex) => {
    const t = this.add.text(x, y, text, {
      fontFamily: THEME.fontBody, fontSize: '12px', fontStyle: 'bold', color,
      backgroundColor: 'rgba(15,21,35,0.9)', padding: { x: 8, y: 4 }
    }).setOrigin(0.5).setDepth(16);
    this.tweens.add({
      targets: t, y: y - (reduceMotion() ? 10 : 32), alpha: 0,
      duration: reduceMotion() ? 700 : 1250, ease: easeOutUI,
      onComplete: () => t.destroy()
    });
  };

  const getClock = s => {
    if (s.day === 4) return s.phase === 'talk' ? ['06:45 AM', 202, 270] : ['08:30 AM', 255, 180];
    if (s.day === 2 && s.phase === 'talk') return ['02:04 AM', 60, 24];
    if (s.phase === 'talk') return ['11:15 PM', 338, 90];
    if (s.phase === 'study') return ['12:40 AM', 0, 240];
    return ['02:15 AM', 68, 90];
  };

  const saveState = () => {
    try { localStorage.setItem('room345', JSON.stringify(this.state)); } catch (e) {}
  };

  const showTimetable = () => {
    const s = this.state;
    const rows = DAYS.map((d, idx) => {
      const status = idx < s.day ? '✓' : idx === s.day ? '▸' : '·';
      return `${status}  Day ${idx + 1} — ${d[0]}`;
    }).join('\n');
    const ready = s.study >= 65 ? 'Exam prep: Ready' : `Exam prep: Study ${s.study}/65`;
    this.panel('Exam Timetable', `${rows}\n\n${ready}  ·  Sleep ${s.sleep}  ·  Courage ${s.confidence}`, [['Close', () => {}]]);
  };

  const ring = note => { if (typeof chime === 'function') chime(note); };

  this.think = () => {
    if (this.busy || !this.near) return;
    const idx = this.spots.indexOf(this.near);
    const s = this.state;
    s.did = s.did || {};

    // Core loop objects
    if (idx === 4) {
      if (s.phase === 'talk') return this.situation();
      return this.say(s.bond >= 60 ? 'She\'s keeping her volume down for me right now.' : s.bond < 40 ? 'We\'re barely looking at each other tonight.' : 'She\'s distracted on her phone.');
    }
    if (idx === 0) {
      if (s.phase === 'study') return this.study();
      if (s.phase === 'talk') return this.say(s.day === 4 ? 'Exam morning. I should talk to Tara before leaving.' : 'Hard to open my book before dealing with Tara.');
      return this.say('My eyes are burning. I should get some sleep.');
    }
    if (idx === 1) {
      if (s.phase === 'sleep') return this.rest();
      if (s.phase === 'talk') return this.say('Too tense to sleep before I talk to Tara.');
      return this.say('One more study session before I crash.');
    }

    // Wall clock -> real hostel time
    if (idx === 11) {
      const [label] = getClock(s);
      ring(520);
      this.floatNote(label, 309, 64, THEME.amberHex);
      const mood = s.day === 4 ? 'Exam starts soon.' : s.phase === 'sleep' ? 'Way past midnight.' : 'Quiet hours started long ago.';
      return this.say(`${label}. ${mood}`);
    }

    // Examination timetable -> live schedule modal
    if (idx === 6) {
      ring(460);
      return showTimetable();
    }

    // Electric kettle -> brew warm chai once per day (Day 4 talk opens kettle scene)
    if (idx === 2) {
      if (s.day === 3 && s.phase === 'talk') {
        ring(220);
        this.say('My kettle is warm and bone dry. Again. She didn\'t even ask.');
        return this.situation();
      }
      const key = `${s.day}_kettle`;
      if (!s.did[key]) {
        s.did[key] = true;
        s.energy = limit(s.energy + 5);
        s.focus = limit(s.focus + 4);
        saveState();
        this.refresh();
        ring(640);
        this.floatNote('+5 Energy  +4 Focus', 428, 224, THEME.sageHex);
        return this.say('Poured a quick cup of chai. Hands feel warmer already.');
      }
      return this.say('Already had a cup tonight. Kettle is still warm.');
    }

    // Balcony -> Day 3 opens dialogue directly, else fresh air boost once per day
    if (idx === 5) {
      if (s.day === 2 && s.phase === 'talk') return this.situation();
      const key = `${s.day}_balcony`;
      if (!s.did[key]) {
        s.did[key] = true;
        s.sleep = limit(s.sleep + 5);
        s.focus = limit(s.focus + 3);
        saveState();
        this.refresh();
        ring(490);
        this.floatNote('+5 Sleep  +3 Focus', 689, 128, THEME.paperHex);
        return this.say('Stepped out into the rain air. Chest feels a little lighter.');
      }
      return this.say('Cool drizzle on the railing. Streetlights humming below.');
    }

    // Window & stray cat -> calm focus boost once per day
    if (idx === 3) {
      const key = `${s.day}_window`;
      if (!s.did[key]) {
        s.did[key] = true;
        s.focus = limit(s.focus + 3);
        saveState();
        this.refresh();
        ring(580);
        this.floatNote('+3 Focus', 479, 160, THEME.amberHex);
        return this.say('The stray cat sleeps right through the rain. Somehow that helps.');
      }
      return this.say('Rain on the grille. Opposite hostel lights still on.');
    }

    // Mobile phone -> Day 1 opens Reels situation, else contextual status
    if (idx === 10) {
      if (s.day === 0 && s.phase === 'talk') return this.situation();
      ring(360);
      if (s.bond >= 60) return this.say('Earphones are plugged in tonight. She actually listened.');
      if (s.bond < 40) return this.say('Screen lit up in the dark. The silence feels heavier.');
      return this.say('Looping reels, tangled charger cord running to the wall.');
    }

    // Storytelling props
    if (idx === 8 && s.bond >= 60) return this.say('She actually put her earphones neatly beside her laptop.');
    if (idx === 9 && s.history.includes('snap')) return this.say('Three crumpled drafts of what I meant to say.');
    this.say(this.near[2]);
  };

  this.refresh();
  this.busy = false;
  if (!saved) this.panel('Exam week begins', 'Five days. One room. One roommate, Tara. Click objects to explore or walk with WASD.', [['Begin', () => {}]]);
};

RoomScene.prototype.refresh = function () {
  const s = this.state;
  const goal = { talk: 'Talk to Tara', study: s.day === 4 ? 'Take exam at desk' : 'Study at desk', sleep: 'Go to bed' }[s.phase];
  this.bar.setText(`Day ${s.day + 1}: ${goal}   |   Focus ${s.focus}  Energy ${s.energy}  Sleep ${s.sleep}  Study ${s.study}  Courage ${s.confidence}`);

  if (this.clockHour && this.clockMin) {
    let hAngle = 338, mAngle = 90;
    if (s.day === 4) { hAngle = s.phase === 'talk' ? 202 : 255; mAngle = s.phase === 'talk' ? 270 : 180; }
    else if (s.day === 2 && s.phase === 'talk') { hAngle = 60; mAngle = 24; }
    else if (s.phase === 'study') { hAngle = 0; mAngle = 240; }
    else if (s.phase === 'sleep') { hAngle = 68; mAngle = 90; }
    this.clockHour.setAngle(hAngle);
    this.clockMin.setAngle(mAngle);
  }

  // Update Tara's illustrated posture & visibility
  if (this.taraSprite) {
    const onBalcony = s.day === 2 && s.phase === 'talk';
    this.tara.setVisible(!onBalcony);
    const hurt = s.bond < 40;
    const key = hurt ? 'char_tara_hurt' : 'char_tara';
    if (this.taraSprite.texture.key !== key) {
      this.taraSprite.setTexture(key);
      this.taraSprite.setDisplaySize(hurt ? 54 : 66, 182);
      this.taraBaseSX = this.taraSprite.scaleX;
      this.taraBaseSY = this.taraSprite.scaleY;
    }
    this.taraSprite.setFlipX(hurt ? true : false);
  }

  if (typeof this.updateDisturbances === 'function') {
    this.updateDisturbances(s);
  }
};

RoomScene.prototype.situation = function () {
  const s = this.state, [title, text, choices] = DAYS[s.day];
  const last = s.history[s.history.length - 1];
  const memory = {
    honest: 'Tara remembers what you told her.\n',
    silent: 'You stayed quiet last time, so nothing changed.\n',
    snap: 'The air still feels cold.\n',
    hint: 'Tara still seems unsure what you meant.\n'
  }[last] || '';
  this.panel(title, memory + text, choices.map((label, i) => [label, () => this.choose(i)]));
};

RoomScene.prototype.choose = function (i) {
  const s = this.state, type = TYPES[i];
  let bond = [8, 0, -3, -18][i];
  if (s.nature === 'Sensitive' && type === 'snap') bond -= 8;
  if (s.nature === 'Understanding' && type === 'honest') bond += 6;
  if (s.nature === 'Defensive' && type === 'honest') bond -= 6;
  s.bond = limit(s.bond + bond);
  s.confidence = limit(s.confidence + [15, 3, -8, 5][i]);
  s.focus = limit(s.focus + [10, 0, -15, -5][i]);
  if (s.day === 2) s.sleep = limit(s.sleep + [10, -10, -30, -15][i]);
  s.history.push(type);
  s.phase = 'study';
  this.refresh();
  this.panel('Tara', REPLIES[s.nature][i], [['Continue', () => {}]]);
};

RoomScene.prototype.rest = function () {
  const s = this.state;
  s.day += 1;
  s.phase = 'talk';
  s.energy = limit(30 + s.sleep * 0.6);
  s.focus = limit(30 + s.energy / 2);
  s.sleep = limit(s.sleep + 10);
  try { localStorage.setItem('room345', JSON.stringify(s)); } catch (e) {}
  this.cameras.main.fadeIn(reduceMotion() ? 200 : 900, 15, 21, 35);
  this.refresh();
  this.say(`Day ${s.day + 1}. A new morning.`);
};

RoomScene.prototype.ending = function () {
  const s = this.state;
  const count = type => s.history.filter(t => t === type).length;
  let end = ['Unspoken Agreement', 'Nothing was fully said. Still, you both learned each other\'s little rules.'];
  if (count('snap') >= 2 || s.bond < 25) end = ['Breaking Point', 'Everything you held inside came out sharp. The room is very quiet now.'];
  else if (count('honest') >= 3 && s.bond >= 55) end = ['Peaceful Room', 'You said it gently, and Tara listened. Room 345 feels like yours, both of yours.'];
  else if (count('silent') >= 3 || s.bond < 45) end = ['Silent Distance', 'No fights. No talks. Two people, one room, far apart.'];
  try { localStorage.removeItem('room345'); } catch (e) {}
  const exam = s.study >= 65 ? 'Your exam went well.' : 'Your exam was hard.';
  this.panel(end[0], `${end[1]}\n${exam}\nTara was: ${s.nature}`, [['Play again', () => this.scene.restart()]]);
};

RoomScene.prototype.update = function (time, delta) {
  if (this.taraSprite && this.tara.visible && !reduceMotion()) {
    const hurt = this.state && this.state.bond < 40;
    const rate = hurt ? 0.0018 : (this.state && this.state.phase === 'talk' ? 0.0036 : 0.0024);
    this.taraBreath += delta * rate;
    const b = Math.sin(this.taraBreath) * (hurt ? 0.008 : 0.015);
    this.taraSprite.setScale(this.taraBaseSX * (1 - b * 0.35), this.taraBaseSY * (1 + b));
    this.taraSprite.setAngle(hurt ? 0 : Math.sin(this.taraBreath * 0.8) * 1.1);
  }
  if (this.busy) {
    Phaser.Input.Keyboard.JustDown(this.keys.E);
    return;
  }
  movePlayer.call(this, time, delta);
};
