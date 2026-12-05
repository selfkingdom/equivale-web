function dibujarTarjetaEquivale(canvas, { importe, unidad, resultado, referencia, detalle },
  idioma = 'es', familia = 'system-ui, sans-serif') {
  const traducir = (es, en) => idioma === 'en' ? en : es;
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f7f7f4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#e7efe8';
  ctx.beginPath();
  ctx.arc(1100, 100, 240, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d765d';
  ctx.globalAlpha = .85;
  ctx.beginPath();
  ctx.arc(-20, 620, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#174a3d';
  roundRect(ctx, 60, 62, 76, 76, 20, true);
  ctx.fillStyle = '#c9f178';
  roundRect(ctx, 84, 88, 30, 10, 5, true);
  roundRect(ctx, 84, 108, 30, 10, 5, true);
  drawCardText(ctx, 'equivale.', 158, 69, 470, 54, 700, '#192521');
  drawCardText(ctx, traducir('El coste de las cosas,', 'The cost of things,'), 60, 177, 530, 54, 800, '#192521');
  drawCardText(ctx, traducir('en perspectiva.', 'in perspective.'), 60, 245, 530, 54, 800, '#2d765d');
  drawCardText(ctx, traducir('Convierte cualquier cantidad en gasto público, inversiones, bienes y eventos.', 'Convert any amount into public spending, investments, goods and events.'), 60, 350, 530, 28, 400, '#64726b', 3);
  drawCardText(ctx, 'equivale.net/', 60, 554, 200, 18, 600, '#192521');

  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 630, 60, 510, 510, 34, true);
  const amountBottom = drawCardText(ctx, importe, 666, 85, 438, 62, 800, '#192521');
  drawCardText(ctx, unidad, 666, amountBottom + 6, 438, 24, 700, '#174a3d');

  ctx.fillStyle = '#174a3d';
  roundRect(ctx, 650, 214, 470, 336, 30, true);
  let y = drawCardText(ctx, traducir('Equivale aproximadamente a', 'Approximately equivalent to'), 674, 237, 422, 20, 600, '#d6eadf');
  y = drawCardText(ctx, resultado, 674, y + 8, 422, 66, 800, '#ffffff');
  y = drawCardText(ctx, referencia, 674, y + 5, 422, 25, 700, '#ffffff', 3);
  drawCardText(ctx, detalle, 674, y + 10, 422, 17, 600, '#d6eadf', 3);
  function roundRect(ctx,x,y,w,h,r,fill){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); if(fill) ctx.fill(); else ctx.stroke(); }
  function drawCardText(ctx, text, x, y, width, size, weight, color, maxLines = 1) {
    let lines;
    do {
      ctx.font = `${weight} ${size}px ${familia}`;
      lines = [text];
      if (maxLines > 1) {
        lines = [''];
        for (const word of text.split(/\s+/)) {
          const last = lines.length - 1;
          const candidate = lines[last] ? `${lines[last]} ${word}` : word;
          if (lines[last] && ctx.measureText(candidate).width > width) lines.push(word);
          else lines[last] = candidate;
        }
      }
      if (size === 1 || (lines.length <= maxLines && lines.every(line => ctx.measureText(line).width <= width))) break;
      size--;
    } while (true);

    ctx.fillStyle = color;
    ctx.textBaseline = 'top';
    const lineHeight = Math.ceil(size * 1.25);
    lines.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight, width));
    return y + lines.length * lineHeight;
  }
}

if (typeof module !== 'undefined') module.exports = dibujarTarjetaEquivale;
