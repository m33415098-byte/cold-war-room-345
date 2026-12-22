const writtenChoose = RoomScene.prototype.choose;

RoomScene.prototype.choose = async function (i) {
  let fallback = '';
  this.panel = (title, body) => { fallback = body; };
  writtenChoose.call(this, i);
  delete this.panel;

  this.busy = true;
  if (this.cloudTimer) this.cloudTimer.remove();
  this.cloud.setText('Tara is thinking...').setVisible(true);
  const s = this.state;
  let line = '';
  try {
    const response = await fetch('/api/roommate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day: s.day, choice: i, nature: s.nature, bond: s.bond, history: s.history }),
      signal: AbortSignal.timeout(9000)
    });
    if (response.ok) line = (await response.json()).line;
  } catch (e) {}

  this.cloud.setVisible(false);
  this.panel(line ? 'Tara (AI)' : 'Tara', line || fallback, [['Continue', () => {}]]);
};
