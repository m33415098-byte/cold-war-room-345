const buildPlayer = RoomScene.prototype.create;
const movePlayer = RoomScene.prototype.update;
const limit = v => Math.max(0, Math.min(100, Math.round(v)));

const DAYS = [
  ['📱 Reels', 'You open your book. Tara watches reels at full volume.',
    ['"Could you use earphones? I need to study."', 'Sigh loudly and look at your book.', 'Say nothing.', '"Can you EVER be quiet?"']],
  ['💬 Just one thing', '"Listen, listen! You will not believe what happened in class!"',
    ['"I want to hear it after my study hour."', '"Hmm... mm-hmm..." while reading.', 'Listen to the whole story.', '"I do not care. Stop."']],
  ['🌙 Balcony at 2 AM', 'Tara is laughing on a call on the balcony. You cannot sleep.',
    ['"I need sleep. Could you talk softly?"', 'Turn over and cough loudly.', 'Cover your head with the pillow.', 'Slam the balcony door.']],
  ['🫖 The kettle', 'Your kettle is warm and empty. Again.',
    ['"Please ask me before using my kettle."', '"Wow, this kettle is busy these days."', 'Refill it quietly.', 'Take the kettle and hide it.']],
  ['📝 Exam morning', 'Tara is awake. "Big day, huh? Are we... okay?"',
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

  // Tara
  const hair = this.add.circle(0, -42, 18, 0x2f2440);
  const bun = this.add.circle(12, -56, 9, 0x2f2440);
  const face = this.add.circle(0, -38, 13, 0xe8b594);
  const eyes = [-5, 5].map(x => this.add.circle(x, -41, 2, 0x3d3159));
  const body = this.add.ellipse(0, -14, 30, 32, 0xd98ca6);
  this.mouth = this.add.graphics();
  const tara = this.add.container(735, 380, [body, hair, bun, face, ...eyes, this.mouth]).setDepth(4);
  this.tweens.add({ targets: tara, y: 376, yoyo: true, repeat: -1, duration: 1200 });
  for (let i = 0; i < 3; i++) {
    const bubble = this.add.circle(800, 390, 5, 0xbfe3ef, 0.8);
    this.tweens.add({ targets: bubble, x: 780 + i * 20, y: 300, alpha: 0, repeat: -1, duration: 2200, delay: i * 700 });
  }
  this.spots[4] = [735, 380, 'Tara is on her phone.'];

  this.add.rectangle(480, 525, 960, 30, 0x2b2545).setDepth(8);
  this.bar = this.add.text(480, 525, '', { fontFamily: 'Georgia, serif', fontSize: '14px', color: '#fff4e0' })
    .setOrigin(0.5).setDepth(9);

  this.hint.removeAllListeners('pointerdown').on('pointerdown', () => this.think());

  this.say = text => {
    this.cloud.setText('💭 ' + text).setVisible(true);
    if (this.cloudTimer) this.cloudTimer.remove();
    this.cloudTimer = this.time.delayedCall(3500, () => this.cloud.setVisible(false));
  };

  this.think = () => {
    if (this.busy || !this.near) return;
    const x = this.near[0], s = this.state;
    if (x === 735 && s.phase === 'talk') this.situation();
    else if (x === 270 && s.phase === 'study') this.study();
    else if (x === 208 && s.phase === 'sleep') this.rest();
    else this.say(this.near[2]);
  };

  this.refresh();
  this.busy = false;
  if (!saved) this.panel('Exam week begins ✨', 'Five days. One room. One roommate, Tara. Walk close to her and press E.', [['Begin', () => {}]]);
};

RoomScene.prototype.refresh = function () {
  const s = this.state;
  const goal = { talk: 'Go to Tara', study: s.day === 4 ? 'Write your exam at the desk' : 'Study at your desk', sleep: 'Go to bed' }[s.phase];
  this.bar.setText(`Day ${s.day + 1}: ${goal}   |   Focus ${s.focus}  Energy ${s.energy}  Sleep ${s.sleep}  Study ${s.study}  Courage ${s.confidence}`);
  this.mouth.clear().lineStyle(2, 0x3d3159).beginPath();
  if (s.bond >= 60) this.mouth.arc(0, -36, 5, 0.3, 2.84);
  else if (s.bond >= 40) this.mouth.moveTo(-4, -32).lineTo(4, -32);
  else this.mouth.arc(0, -28, 5, 3.5, 5.9);
  this.mouth.strokePath();
};

RoomScene.prototype.panel = function (title, body, buttons) {
  this.busy = true;
  this.target = null;
  const items = [this.add.rectangle(480, 270, 960, 540, 0x2b2545, 0.45).setInteractive()];
  const glass = this.add.graphics();
  glass.fillStyle(0xf6efff, 0.82).fillRoundedRect(130, 55, 700, 430, 28);
  glass.lineStyle(2, 0xffffff, 0.9).strokeRoundedRect(130, 55, 700, 430, 28);
  items.push(glass);
  const style = { fontFamily: 'Georgia, serif', color: '#3d3159', align: 'center', wordWrap: { width: 620 } };
  items.push(this.add.text(480, 100, title, { ...style, fontSize: '28px' }).setOrigin(0.5));
  items.push(this.add.text(480, 180, body, { ...style, fontSize: '19px' }).setOrigin(0.5));
  buttons.forEach(([label, action], i) => {
    const b = this.add.text(480, 265 + i * 55, label, { ...style, fontSize: '17px',
      backgroundColor: '#ffffff', fixedWidth: 620, padding: { y: 11 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    b.on('pointerover', () => b.setBackgroundColor('#fde6c8'));
    b.on('pointerout', () => b.setBackgroundColor('#ffffff'));
    b.on('pointerdown', () => {
      items.forEach(o => o.destroy());
      this.busy = false;
      action();
    });
    items.push(b);
  });
  items.forEach(o => o.setDepth(20));
};

RoomScene.prototype.situation = function () {
  const s = this.state, [title, text, choices] = DAYS[s.day];
  const last = s.history[s.history.length - 1];
  const memory = { honest: 'Tara remembers what you told her.\n', silent: 'You stayed quiet last time, so nothing changed.\n', snap: 'The air still feels cold.\n', hint: 'Tara still seems unsure what you meant.\n' }[last] || '';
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

RoomScene.prototype.study = function () {
  const s = this.state;
  if (s.day === 4) return this.ending();
  const gain = Math.round(8 + s.focus / 8 + s.energy / 20);
  s.study = limit(s.study + gain);
  s.energy = limit(s.energy - 20);
  s.phase = 'sleep';
  this.refresh();
  this.panel('📚 Study time', `You studied. Study progress +${gain}.`, [['Close the book', () => {}]]);
};

RoomScene.prototype.rest = function () {
  const s = this.state;
  s.day += 1;
  s.phase = 'talk';
  s.energy = limit(30 + s.sleep * 0.6);
  s.focus = limit(30 + s.energy / 2);
  s.sleep = limit(s.sleep + 10);
  try { localStorage.setItem('room345', JSON.stringify(s)); } catch (e) {}
  this.cameras.main.fadeIn(1500, 20, 16, 45);
  this.refresh();
  this.say(`Day ${s.day + 1}. A new morning.`);
};

RoomScene.prototype.ending = function () {
  const s = this.state;
  const count = type => s.history.filter(t => t === type).length;
  let end = ['🤝 Unspoken Agreement', 'Nothing was fully said. Still, you both learned each other\'s little rules.'];
  if (count('snap') >= 2 || s.bond < 25) end = ['⚡ Breaking Point', 'Everything you held inside came out sharp. The room is very quiet now.'];
  else if (count('honest') >= 3 && s.bond >= 55) end = ['🌸 Peaceful Room', 'You said it gently, and Tara listened. Room 345 feels like yours, both of yours.'];
  else if (count('silent') >= 3 || s.bond < 45) end = ['🌫️ Silent Distance', 'No fights. No talks. Two people, one room, far apart.'];
  try { localStorage.removeItem('room345'); } catch (e) {}
  const exam = s.study >= 65 ? 'Your exam went well.' : 'Your exam was hard.';
  this.panel(end[0], `${end[1]}\n${exam}\nTara was: ${s.nature}`, [['Play again', () => this.scene.restart()]]);
};

RoomScene.prototype.update = function (time, delta) {
  if (this.busy) {
    Phaser.Input.Keyboard.JustDown(this.keys.E);
    return;
  }
  movePlayer.call(this, time, delta);
};
