// Client-side 1080x1920 vertical PNG quote card generator (Instagram Story / Pinterest).
// Runs locally on Canvas with zero external network calls.

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function renderQuoteCardCanvas(doc, { quote, credit = '', lang = 'tr', heading = '', color }) {
  const width = 1080;
  const height = 1920;
  const canvas = doc.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Deep obsidian-olive radial background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#24305C');
  bg.addColorStop(0.55, '#413776');
  bg.addColorStop(1, '#24305C');
  ctx.fillStyle = color || bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle warm gold ambient glow behind quote
  const glow = ctx.createRadialGradient(width * 0.5, height * 0.46, 40, width * 0.5, height * 0.46, 620);
  glow.addColorStop(0, 'rgba(216, 166, 87, 0.11)');
  glow.addColorStop(0.6, 'rgba(200, 180, 124, 0.04)');
  glow.addColorStop(1, 'rgba(14, 17, 14, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Fine gold double frame
  ctx.strokeStyle = 'rgba(216, 166, 87, 0.24)';
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 72, width - 144, height - 144);
  ctx.strokeStyle = 'rgba(216, 166, 87, 0.10)';
  ctx.lineWidth = 1;
  ctx.strokeRect(92, 92, width - 184, height - 184);

  // Top emblem + kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = color ? '#1A2244' : (doc.defaultView?.getComputedStyle(doc.documentElement).getPropertyValue('--night-gold').trim() || '#D8A657');
  ctx.font = '400 64px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(heading.includes('☕')?'☕':'✳', width / 2, 270);

  ctx.fillStyle = color ? '#1A2244' : 'rgba(216, 166, 87, 0.72)';
  ctx.font = '600 22px "Inter", -apple-system, sans-serif';
  const kicker = heading || (lang === 'en' ? 'QUOTE OF THE DAY  ·  SOFRA ART' : 'BU GECENİN SÖZÜ  ·  SOFRA ART');
  ctx.fillText(kicker, width / 2, 345);

  // Quote text
  const cleanQuote = `“${String(quote || '').trim().replace(/^[“”"]+|[“”"]+$/g, '')}”`;
  const fontSize = cleanQuote.length > 125 ? 54 : cleanQuote.length > 85 ? 62 : 70;
  const lineHeight = Math.round(fontSize * 1.42);
  ctx.font = `400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = color ? '#1A2244' : '#EDE5D4';
  const lines = wrapLines(ctx, cleanQuote, width - 260);
  const blockHeight = lines.length * lineHeight;
  let y = Math.round(height * 0.48 - blockHeight / 2 + fontSize * 0.4);
  for (const l of lines) {
    ctx.fillText(l, width / 2, y);
    y += lineHeight;
  }

  // Gold hairline divider + credit
  const dividerY = Math.min(height - 360, y + 64);
  ctx.strokeStyle = 'rgba(216, 166, 87, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 70, dividerY);
  ctx.lineTo(width / 2 + 70, dividerY);
  ctx.stroke();

  if (credit) {
    ctx.fillStyle = color ? '#1A2244' : 'rgba(205, 212, 188, 0.72)';
    ctx.font = '400 26px "Inter", -apple-system, sans-serif';
    ctx.fillText(String(credit).trim(), width / 2, dividerY + 64);
  }

  // Bottom brand + sofrart.tr signature
  ctx.fillStyle = color ? '#1A2244' : 'rgba(233, 231, 222, 0.55)';
  ctx.font = '400 24px "Inter", -apple-system, sans-serif';
  ctx.fillText(lang === 'en' ? 'Art. Music. A little room for yourself.' : 'Sanat. Müzik. Biraz da kendin.', width / 2, height - 230);

  ctx.fillStyle = color ? '#1A2244' : (doc.defaultView?.getComputedStyle(doc.documentElement).getPropertyValue('--night-gold').trim() || '#D8A657');
  ctx.font = '600 32px "Inter", -apple-system, sans-serif';
  ctx.fillText('sofrart.tr', width / 2, height - 165);

  return canvas;
}

export async function shareQuoteCard({ quote, credit, heading, color, lang = 'tr', doc = document, nav = navigator }) {
  try {
    await doc.fonts?.ready;
  } catch {}
  const canvas = renderQuoteCardCanvas(doc, { quote, credit, heading, color, lang });
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png', 1));
  if (!blob) throw new Error('CANVAS_BLOB_FAILED');
  const filename = lang === 'en' ? 'sofrart-quote-of-the-day.png' : 'sofrart-gunun-sozu.png';
  if (typeof File !== 'undefined' && nav?.share && nav?.canShare) {
    const file = new File([blob], filename, { type: 'image/png' });
    if (nav.canShare({ files: [file] })) {
      try {
        await nav.share({ files: [file], title: 'Sofra Art', text: `${quote} — https://sofrart.tr` });
        return 'shared';
      } catch (err) {
        if (err?.name === 'AbortError') return 'cancelled';
      }
    }
  }
  const url = URL.createObjectURL(blob);
  const link = doc.createElement('a');
  link.href = url;
  link.download = filename;
  doc.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
export function downloadNightCard(options) {
  return shareQuoteCard({...options,nav:null});
}
