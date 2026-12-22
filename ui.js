// Subtle hover/press feedback for guide.js primary button
const uiRoom = RoomScene.prototype.create;

RoomScene.prototype.create = function () {
  uiRoom.call(this);
  this.cameras.main.setBackgroundColor(THEME.nightHex);

  const nextFx = pressFeedback(this, [this.nextBg, this.next], (on) => {
    if (this.nextBg && this.nextBg.scene) {
      drawPixelButton(this.nextBg, 232, 36, on ? 'focus' : 'primary');
      this.next.setColor(on ? THEME.amberHex : THEME.nightHex);
    }
  });
  this.next.on('pointerover', nextFx.over);
  this.next.on('pointerout', nextFx.out);
  this.next.on('pointerdown', nextFx.down);
  this.next.on('pointerup', nextFx.up);

  this.refresh();
};
