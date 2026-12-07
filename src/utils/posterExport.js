import QRCode from 'qrcode';
import { resolveAbsoluteUrl } from './cardHtml';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('无法加载封面图片'));
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderCoverPoster({ card, shareUrl, shareCode = '', includeQr = true }) {
  const W = 1080;
  const H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const isNewYear = card.theme === 'newyear';

  // 1. Atmospheric gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  if (isNewYear) {
    bgGrad.addColorStop(0, '#090e1f');
    bgGrad.addColorStop(0.5, '#111b3b');
    bgGrad.addColorStop(1, '#080c18');
  } else {
    bgGrad.addColorStop(0, '#0a1813');
    bgGrad.addColorStop(0.5, '#122b22');
    bgGrad.addColorStop(1, '#08120e');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Soft ambient glow behind the card
  const radial = ctx.createRadialGradient(W / 2, H * 0.44, 60, W / 2, H * 0.44, 520);
  radial.addColorStop(0, isNewYear ? 'rgba(240, 207, 133, 0.22)' : 'rgba(226, 184, 107, 0.22)');
  radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, W, H);

  // Subtle stardust particles
  ctx.fillStyle = 'rgba(255, 244, 214, 0.38)';
  for (let i = 0; i < 64; i++) {
    const px = ((i * 197) % 1040) + 20;
    const py = ((i * 313) % 1380) + 30;
    const radius = (i % 3) + 0.8;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer editorial hairline frame
  ctx.strokeStyle = 'rgba(235, 203, 139, 0.25)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 28);
  ctx.stroke();

  // 2. Header text
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8c882';
  ctx.font = '600 26px "Noto Serif SC", "PingFang SC", serif';
  ctx.fillText(isNewYear ? 'NEW YEAR EDITION · 岁 笺 集' : 'CHRISTMAS EDITION · 岁 笺 集', W / 2, 106);

  ctx.fillStyle = '#faf6ee';
  ctx.font = '700 44px "Noto Serif SC", "PingFang SC", serif';
  const recipientLine = card.recipientName ? `致 ${card.recipientName}` : card.title || '送给你的节日贺卡';
  ctx.fillText(recipientLine, W / 2, 168);

  // 3. Cover artwork card with 3D bevel shadow & metallic frame
  const cardW = 660;
  const cardH = 924;
  const cardX = (W - cardW) / 2;
  const cardY = includeQr ? 216 : 244;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
  ctx.shadowBlur = 54;
  ctx.shadowOffsetY = 26;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.fillStyle = '#14191e';
  ctx.fill();
  ctx.restore();

  const imgSrc = resolveAbsoluteUrl(card.image);
  const coverImg = await loadImage(imgSrc);

  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.clip();

  // Object-fit cover crop
  const imgRatio = coverImg.width / coverImg.height;
  const boxRatio = cardW / cardH;
  let sx = 0;
  let sy = 0;
  let sw = coverImg.width;
  let sh = coverImg.height;
  if (imgRatio > boxRatio) {
    sw = coverImg.height * boxRatio;
    sx = (coverImg.width - sw) / 2;
  } else {
    sh = coverImg.width / boxRatio;
    sy = (coverImg.height - sh) / 2;
  }
  ctx.drawImage(coverImg, sx, sy, sw, sh, cardX, cardY, cardW, cardH);

  // Subtle folded-card spine highlight on the left edge
  const spineGrad = ctx.createLinearGradient(cardX, cardY, cardX + 26, cardY);
  spineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
  spineGrad.addColorStop(0.35, 'rgba(0, 0, 0, 0.14)');
  spineGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(cardX, cardY, 26, cardH);
  ctx.restore();

  // Metallic gold double border on card
  ctx.strokeStyle = 'rgba(240, 207, 133, 0.72)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(240, 207, 133, 0.3)';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, cardX + 14, cardY + 14, cardW - 28, cardH - 28, 16);
  ctx.stroke();

  // 4. Footer strip (with QR or pure cover dedication)
  if (includeQr && shareUrl) {
    const stripY = 1192;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.strokeStyle = 'rgba(235, 203, 139, 0.25)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, 110, stripY, W - 220, 176, 22);
    ctx.fill();
    ctx.stroke();

    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, shareUrl, {
      width: 132,
      margin: 1,
      color: {
        dark: '#0f1715',
        light: '#faf6ee',
      },
    });
    drawRoundedRect(ctx, 138, stripY + 22, 132, 132, 12);
    ctx.save();
    ctx.clip();
    ctx.drawImage(qrCanvas, 138, stripY + 22, 132, 132);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#faf6ee';
    ctx.font = '600 30px "Noto Serif SC", "PingFang SC", serif';
    ctx.fillText('扫码拆开会发光的 3D 贺卡', 302, stripY + 72);

    ctx.fillStyle = 'rgba(250, 246, 238, 0.72)';
    ctx.font = '400 22px "PingFang SC", system-ui, sans-serif';
    const senderText = card.senderName ? `来自 ${card.senderName} 的独家心意` : '含 3D 光影交互、音乐盒与悄悄话彩蛋';
    ctx.fillText(senderText, 302, stripY + 116);

    ctx.fillStyle = '#e8c882';
    ctx.font = '500 18px "PingFang SC", system-ui, sans-serif';
    ctx.fillText(
      shareCode ? `拆封口令：${shareCode}  ·  岁笺集` : '岁 笺 集 · Letters Through Time',
      302,
      stripY + 150,
    );
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(250, 246, 238, 0.85)';
    ctx.font = '500 30px "Noto Serif SC", "PingFang SC", serif';
    const signLine = card.senderName ? `${card.senderName} 敬赠` : card.title || '岁 笺 集 · Letters Through Time';
    ctx.fillText(signLine, W / 2, 1265);

    ctx.fillStyle = 'rgba(232, 200, 130, 0.75)';
    ctx.font = '400 22px "PingFang SC", system-ui, sans-serif';
    ctx.fillText('愿这一束微光，照亮你的冬天与新岁', W / 2, 1318);
  }

  return canvas.toDataURL('image/png');
}
