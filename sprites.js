// Crisp hand-styled mini-game icons rendered onto canvas textures
window.registerPixelSprites = function (scene) {
  const mk = (key, size, draw) => makePixelTexture(scene, key, size, size, draw);

  mk('icon_note', 48, ctx => {
    ctx.translate(24, 24);
    ctx.fillStyle = 'rgba(242,182,97,0.22)';
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F2B661';
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.quadraticCurveTo(3, -3, 16, 0);
    ctx.quadraticCurveTo(3, 3, 0, 16); ctx.quadraticCurveTo(-3, 3, -16, 0);
    ctx.quadraticCurveTo(-3, -3, 0, -16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#EFE7D6';
    ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  });

  mk('icon_ears', 48, ctx => {
    ctx.strokeStyle = '#72A392'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(24, 25, 13, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#EFE7D6';
    ctx.beginPath(); ctx.roundRect(7, 22, 8, 15, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(33, 22, 8, 15, 4); ctx.fill();
    ctx.fillStyle = '#72A392';
    ctx.beginPath(); ctx.roundRect(9, 25, 5, 9, 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(34, 25, 5, 9, 2); ctx.fill();
  });

  mk('icon_chai', 48, ctx => {
    ctx.strokeStyle = 'rgba(239,231,214,0.6)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(18, 12); ctx.quadraticCurveTo(15, 8, 19, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(25, 11); ctx.quadraticCurveTo(28, 7, 24, 3); ctx.stroke();
    ctx.fillStyle = '#EFE7D6';
    ctx.beginPath(); ctx.roundRect(11, 16, 20, 20, [2, 2, 7, 7]); ctx.fill();
    ctx.fillStyle = '#B8813A';
    ctx.beginPath(); ctx.roundRect(13, 18, 16, 5, 2); ctx.fill();
    ctx.strokeStyle = '#EFE7D6'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(31, 26, 5.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.fillStyle = '#7A96BA';
    ctx.fillRect(8, 37, 28, 2.5);
  });

  mk('icon_phone', 48, ctx => {
    ctx.fillStyle = '#EFE7D6';
    ctx.beginPath(); ctx.roundRect(13, 7, 22, 34, 4.5); ctx.fill();
    ctx.fillStyle = '#C25951';
    ctx.beginPath(); ctx.roundRect(16, 11, 16, 23, 2); ctx.fill();
    ctx.fillStyle = '#F2B661';
    ctx.beginPath(); ctx.arc(24, 20, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#161F31';
    ctx.beginPath(); ctx.arc(24, 37.5, 1.8, 0, Math.PI * 2); ctx.fill();
  });

  mk('icon_chat', 48, ctx => {
    ctx.fillStyle = '#C25951';
    ctx.beginPath(); ctx.roundRect(8, 11, 32, 20, 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(15, 30); ctx.lineTo(12, 38); ctx.lineTo(23, 30); ctx.fill();
    ctx.fillStyle = '#EFE7D6';
    [17, 24, 31].forEach(cx => { ctx.beginPath(); ctx.arc(cx, 21, 2.6, 0, Math.PI * 2); ctx.fill(); });
  });

  mk('icon_music', 48, ctx => {
    ctx.fillStyle = '#C25951';
    ctx.beginPath(); ctx.roundRect(17, 10, 20, 5, 2); ctx.fill();
    ctx.fillRect(17, 12, 3.5, 22);
    ctx.fillRect(33.5, 12, 3.5, 19);
    ctx.fillStyle = '#EFE7D6';
    ctx.beginPath(); ctx.ellipse(15, 34, 6, 4.5, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(31.5, 31, 6, 4.5, -0.35, 0, Math.PI * 2); ctx.fill();
  });

  makePixelTexture(scene, 'icon_book', 56, 36, ctx => {
    ctx.fillStyle = '#243047';
    ctx.beginPath(); ctx.roundRect(4, 6, 48, 25, 4); ctx.fill();
    ctx.fillStyle = '#EFE7D6';
    ctx.beginPath(); ctx.roundRect(7, 4, 20, 24, [3, 1, 1, 3]); ctx.fill();
    ctx.beginPath(); ctx.roundRect(29, 4, 20, 24, [1, 3, 3, 1]); ctx.fill();
    ctx.fillStyle = '#F2B661';
    ctx.fillRect(26.5, 4, 3, 27);
    ctx.fillStyle = '#7A96BA';
    [10, 15, 20].forEach(ly => { ctx.fillRect(11, ly, 12, 1.8); ctx.fillRect(33, ly, 12, 1.8); });
  });
};
