import { domToCanvas } from 'modern-screenshot';
import { getPtuLogoDataUrl } from '../components/PtuLogo';
import { RecordExportSettings } from '../types/workspace';

export interface CapturedOutputResult {
  canvas: HTMLCanvasElement;
  dataUrl: string;
  width: number;
  height: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Waits for all images in the iframe document to load before screenshot capture.
 */
async function waitForIframeImages(doc: Document): Promise<void> {
  const imgs = Array.from(doc.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          setTimeout(done, 2500);
        })
    )
  );
}

/**
 * Captures the live rendered webpage inside `iframeEl` as a high-resolution Canvas,
 * optionally framing it as a Browser Preview or PTU Lab Record Output Sheet.
 */
export async function captureOutputCanvas(
  iframeEl: HTMLIFrameElement,
  filePath: string,
  settings: RecordExportSettings
): Promise<CapturedOutputResult> {
  const doc = iframeEl.contentDocument;
  if (!doc || !doc.documentElement || !doc.body) {
    throw new Error('Preview document is not ready yet.');
  }

  await waitForIframeImages(doc);

  const docEl = doc.documentElement;
  const body = doc.body;
  const scale = settings.scale || 2;

  const viewportWidth = Math.max(iframeEl.clientWidth || 640, 320);
  const viewportHeight = Math.max(iframeEl.clientHeight || 480, 260);

  const contentHeight = Math.max(
    body.scrollHeight,
    docEl.scrollHeight,
    body.offsetHeight,
    viewportHeight
  );

  const captureWidth = viewportWidth;
  const captureHeight =
    settings.captureArea === 'full'
      ? Math.min(Math.max(contentHeight, 320), 4200)
      : viewportHeight;

  // Detect computed background color so body background isn't lost
  const win = doc.defaultView;
  const bodyBg = win ? win.getComputedStyle(body).backgroundColor : '';
  const htmlBg = win ? win.getComputedStyle(docEl).backgroundColor : '';
  const isTransparent = (c: string) =>
    !c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)';
  const bgColor = !isTransparent(bodyBg)
    ? bodyBg
    : !isTransparent(htmlBg)
    ? htmlBg
    : '#ffffff';

  const rawCanvas = await domToCanvas(docEl, {
    width: captureWidth,
    height: captureHeight,
    scale,
    backgroundColor: bgColor,
    font: false,
    fetch: {
      placeholderImage:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=',
    },
  });

  if (settings.style === 'output') {
    return {
      canvas: rawCanvas,
      dataUrl: rawCanvas.toDataURL('image/png'),
      width: rawCanvas.width,
      height: rawCanvas.height,
    };
  }

  if (settings.style === 'browser') {
    const pad = 20 * scale;
    const chromeHeight = 38 * scale;
    const radius = 10 * scale;
    const outW = rawCanvas.width + pad * 2;
    const outH = rawCanvas.height + chromeHeight + pad * 2;

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d')!;

    // Clean light canvas background (print-friendly for lab records)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, outW, outH);

    // Subtle window shadow + rounded card
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
    ctx.shadowBlur = 18 * scale;
    ctx.shadowOffsetY = 6 * scale;
    drawRoundedRect(ctx, pad, pad, rawCanvas.width, rawCanvas.height + chromeHeight, radius);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    // Clip to rounded window
    ctx.save();
    drawRoundedRect(ctx, pad, pad, rawCanvas.width, rawCanvas.height + chromeHeight, radius);
    ctx.clip();

    // Browser title bar
    ctx.fillStyle = '#eef2f6';
    ctx.fillRect(pad, pad, rawCanvas.width, chromeHeight);
    ctx.fillStyle = '#d8e0e8';
    ctx.fillRect(pad, pad + chromeHeight - scale, rawCanvas.width, scale);

    // Traffic light dots
    const dotY = pad + chromeHeight / 2;
    const dots = ['#ef4444', '#f59e0b', '#22c55e'];
    dots.forEach((color, i) => {
      ctx.beginPath();
      ctx.arc(pad + (18 + i * 16) * scale, dotY, 4.5 * scale, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });

    // URL pill
    const pillX = pad + 72 * scale;
    const pillW = Math.max(rawCanvas.width - 92 * scale, 120 * scale);
    const pillH = 22 * scale;
    const pillY = pad + (chromeHeight - pillH) / 2;
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 5 * scale);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = scale;
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = `${11 * scale}px 'JetBrains Mono', Consolas, monospace`;
    ctx.textBaseline = 'middle';
    ctx.fillText(`ptu-code-lab / ${filePath}`, pillX + 10 * scale, dotY + 0.5 * scale);

    // Draw rendered webpage output
    ctx.drawImage(rawCanvas, pad, pad + chromeHeight);
    ctx.restore();

    // Crisp outer border
    drawRoundedRect(ctx, pad, pad, rawCanvas.width, rawCanvas.height + chromeHeight, radius);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = scale;
    ctx.stroke();

    return {
      canvas,
      dataUrl: canvas.toDataURL('image/png'),
      width: canvas.width,
      height: canvas.height,
    };
  }

  // 'record-sheet': Print-ready Lab Record Output Sheet with PTU Header
  const pad = 28 * scale;
  const hasStudentMeta = Boolean(
    settings.studentName.trim() || settings.registerNo.trim() || settings.date.trim()
  );
  const headerHeight = (hasStudentMeta ? 116 : 86) * scale;
  const footerHeight = 32 * scale;
  const outW = Math.max(rawCanvas.width + pad * 2, 620 * scale);
  const outH = headerHeight + rawCanvas.height + footerHeight + pad * 2;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;

  // Pure white sheet background for clean printing
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outW, outH);

  // Subtle sheet frame border
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = scale;
  ctx.strokeRect(8 * scale, 8 * scale, outW - 16 * scale, outH - 16 * scale);

  // Top university accent strip
  ctx.fillStyle = '#0b3b68';
  ctx.fillRect(8 * scale, 8 * scale, outW - 16 * scale, 5 * scale);

  // Draw PTU Logo Crest
  try {
    const logoImg = await loadImage(getPtuLogoDataUrl());
    ctx.drawImage(logoImg, pad, pad - 2 * scale, 42 * scale, 50 * scale);
  } catch {
    // Fallback if SVG image fails
  }

  const textStartX = pad + 54 * scale;

  // University Heading
  ctx.fillStyle = '#0b3b68';
  ctx.font = `700 ${14 * scale}px 'Inter', 'Segoe UI', sans-serif`;
  ctx.textBaseline = 'top';
  ctx.fillText('PUDUCHERRY TECHNOLOGICAL UNIVERSITY', textStartX, pad);

  // Experiment Title Line
  const exptPrefix = settings.experimentNo.trim() ? `${settings.experimentNo.trim()} — ` : '';
  const titleText =
    settings.experimentTitle.trim() || filePath.replace(/\//g, ' / ');
  ctx.fillStyle = '#0f172a';
  ctx.font = `600 ${13 * scale}px 'Inter', 'Segoe UI', sans-serif`;
  ctx.fillText(`OUTPUT: ${exptPrefix}${titleText}`, textStartX, pad + 21 * scale);

  // File path tag
  ctx.fillStyle = '#64748b';
  ctx.font = `500 ${10.5 * scale}px 'JetBrains Mono', Consolas, monospace`;
  ctx.fillText(`Program Path: ${filePath}`, textStartX, pad + 40 * scale);

  // Optional Student Record Metadata row
  if (hasStudentMeta) {
    const metaY = pad + 64 * scale;
    ctx.fillStyle = '#f8fafc';
    drawRoundedRect(ctx, pad, metaY, outW - pad * 2, 30 * scale, 5 * scale);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = scale;
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = `500 ${11 * scale}px 'Inter', 'Segoe UI', sans-serif`;
    ctx.textBaseline = 'middle';
    const metaParts: string[] = [];
    if (settings.studentName.trim()) metaParts.push(`Name: ${settings.studentName.trim()}`);
    if (settings.registerNo.trim()) metaParts.push(`Reg. No: ${settings.registerNo.trim()}`);
    if (settings.date.trim()) metaParts.push(`Date: ${settings.date.trim()}`);
    ctx.fillText(metaParts.join('    |    '), pad + 12 * scale, metaY + 15 * scale);
  }

  // Divider line above output frame
  const outputTopY = pad + headerHeight - 8 * scale;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = scale;
  ctx.beginPath();
  ctx.moveTo(pad, outputTopY - 8 * scale);
  ctx.lineTo(outW - pad, outputTopY - 8 * scale);
  ctx.stroke();

  // Center raw output cleanly inside frame
  const outputX = Math.round((outW - rawCanvas.width) / 2);
  ctx.drawImage(rawCanvas, outputX, outputTopY);

  // Crisp output boundary box
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = scale;
  ctx.strokeRect(outputX, outputTopY, rawCanvas.width, rawCanvas.height);

  // Clean Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = `500 ${10 * scale}px 'Inter', 'Segoe UI', sans-serif`;
  ctx.textBaseline = 'middle';
  const footerY = outputTopY + rawCanvas.height + footerHeight / 2 + 4 * scale;
  ctx.fillText(`PTU Code Lab · Output Screenshot`, pad, footerY);

  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(captureWidth)} × ${Math.round(captureHeight)} px`, outW - pad, footerY);
  ctx.textAlign = 'left';

  return {
    canvas,
    dataUrl: canvas.toDataURL('image/png'),
    width: canvas.width,
    height: canvas.height,
  };
}

export function buildOutputFileName(filePath: string, suffix = 'output'): string {
  const safe = filePath
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${safe || 'webpage'}_${suffix}.png`;
}

export function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename: string): void {
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function copyCanvasToClipboard(canvas: HTMLCanvasElement): Promise<void> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    throw new Error('Clipboard image copy is not supported in this browser.');
  }
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) throw new Error('Could not encode PNG blob.');
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}
