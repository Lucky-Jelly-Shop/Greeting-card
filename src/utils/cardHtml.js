function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function jsonSafe(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function scriptSafe(text) {
  return String(text).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
}

export const BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

export function withBase(url) {
  if (!url) return '';
  if (
    url.startsWith('data:') ||
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('blob:')
  ) {
    return url;
  }
  if (BASE_PATH && url.startsWith('/') && !url.startsWith(`${BASE_PATH}/`)) {
    return `${BASE_PATH}${url}`;
  }
  return url;
}

export function resolveAbsoluteUrl(url, origin = window.location.origin) {
  const normalized = withBase(url);
  if (!normalized) return '';
  if (
    normalized.startsWith('data:') ||
    normalized.startsWith('http://') ||
    normalized.startsWith('https://') ||
    normalized.startsWith('blob:')
  ) {
    return normalized;
  }
  return `${origin}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
}

export function normalizeCardForEngine(card, origin = window.location.origin) {
  const foilColour = card.foil?.colour || 'gold';
  const foilOn = card.foil?.on ?? (card.finish === 'foil' ? 'details' : 'none');

  const engineCard = {
    image: resolveAbsoluteUrl(card.image, origin),
    alt: card.alt || card.title || '节日互动贺卡',
    name: card.title || card.name || '岁笺集贺卡',
    shape: card.shape || 'portrait',
    finish: card.finish || 'paint',
    foil: {
      colour: foilColour,
      on: foilOn,
      amount: card.foil?.amount ?? (foilOn === 'details' ? 0.14 : 0.25),
      border: Boolean(card.foil?.border ?? true),
    },
    paper: card.paper || 'cream',
    message: card.message || '',
    messageAt: card.messageAt ?? 0.48,
    back: card.back || ['岁 笺 集 · Letters Through Time'],
    signature: card.signature || (card.senderName ? ['一份心意，来自', card.senderName] : undefined),
    effects: card.effects || {},
  };

  if (card.finish === 'paint') {
    engineCard.relief = card.relief ?? 3;
  }

  return engineCard;
}

export function buildCardHtml({ card, origin = window.location.origin, inlineScript = null, fontCss = '', hideHead = true }) {
  const engineCard = normalizeCardForEngine(card, origin);
  const title = card.title || '岁 笺 集 · Letters Through Time';
  const hint = '轻点贺卡打开内页 · 左右拖动翻看背面';
  const payload = {
    page: {
      heading: hideHead ? '' : title,
      hint: true,
      hintText: hint,
      turnOver: true,
    },
    cards: [engineCard],
  };

  const baseOrigin = `${origin}${BASE_PATH}`;
  const baseTag = inlineScript ? '' : `<base href="${escapeHtml(baseOrigin)}/">`;
  const fontRules =
    fontCss ||
    `
@font-face { font-family: 'Caveat'; font-style: normal; font-weight: 400 700; font-display: swap; src: url('${baseOrigin}/vendor/fonts/caveat-latin.woff2') format('woff2'); }
`;

  const scriptTag = inlineScript
    ? `<script>${scriptSafe(inlineScript)}</script>`
    : `<script src="${escapeHtml(baseOrigin)}/vendor/greeting-card.js"></script>`;

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${baseTag}
<title>${escapeHtml(title)}</title>
<style>
${fontRules}
:root {
  --ink: #17151a;
  --faint: rgba(23, 21, 26, 0.08);
  --sans: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
  color-scheme: light;
}
html, body { margin: 0; height: 100%; background: #ffffff; color: var(--ink); }
.gc {
  position: fixed; inset: 0; overflow: hidden; background: #ffffff;
  -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent;
  font-family: var(--sans);
}
.gc-canvas {
  position: absolute; inset: 0; width: 100%; height: 100%; display: block;
  touch-action: none; opacity: 0; transition: opacity 0.6s ease;
}
.gc[data-ready] .gc-canvas { opacity: 1; }
.gc-canvas[data-grabbing] { cursor: grabbing !important; }
.gc-loading {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
  margin: 0; font-size: 13px; color: rgba(23, 21, 26, 0.45); transition: opacity 0.4s ease;
}
.gc[data-ready] .gc-loading, .gc[data-failed] .gc-loading { opacity: 0; pointer-events: none; }
.gc-head {
  position: absolute; top: max(18px, env(safe-area-inset-top)); left: 0; right: 0;
  z-index: 2; text-align: center; padding: 0 16px; pointer-events: none;
  transition: opacity 0.8s ease 0.3s;
}
.gc:not([data-ready]) .gc-head { opacity: 0; }
.gc-heading {
  margin: 0; font-family: 'Noto Serif SC', 'Caveat', serif; font-weight: 600;
  font-size: clamp(22px, 3.6vw, 32px); line-height: 1.15;
}
.gc-sub { margin: 4px 0 0; font-size: 13px; color: rgba(23, 21, 26, 0.55); }
.gc-hint {
  position: absolute; left: 50%; bottom: calc(max(18px, env(safe-area-inset-bottom)) + 64px);
  transform: translateX(-50%); margin: 0; max-width: calc(100vw - 32px);
  font-size: 12px; text-align: center; color: rgba(23, 21, 26, 0.5);
  transition: opacity 0.6s ease; pointer-events: none; white-space: nowrap;
}
.gc:not([data-ready]) .gc-hint, .gc-hint[data-gone] { opacity: 0; }
.gc-dock {
  position: absolute; left: 50%; bottom: max(18px, env(safe-area-inset-bottom));
  transform: translateX(-50%); display: flex; align-items: center; gap: 6px;
  padding: 6px; border-radius: 20px; background: rgba(255, 255, 255, 0.82);
  border: 1px solid var(--faint); box-shadow: 0 10px 30px -12px rgba(23, 21, 26, 0.18);
  -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
  transition: opacity 0.8s ease 0.2s, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s;
}
.gc:not([data-ready]) .gc-dock { opacity: 0; transform: translate(-50%, 12px); }
.gc-rail[hidden], .gc-divider[hidden], .gc-tool[hidden] { display: none; }
.gc-tool {
  flex: none; display: grid; place-items: center; width: 42px; height: 42px;
  border: 0; border-radius: 50%; background: transparent; color: var(--ink);
  cursor: pointer; transition: background 0.25s ease, color 0.25s ease;
}
.gc-tool:hover { background: rgba(23, 21, 26, 0.06); }
.gc-tool[data-on] { background: var(--ink); color: #ffffff; }
.gc-sr {
  position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden;
  clip: rect(0 0 0 0); white-space: nowrap;
}
.gc-fallback {
  position: absolute; inset: 0; overflow: auto; display: flex; flex-wrap: wrap;
  align-items: center; justify-content: center; gap: 24px; padding: 32px 16px;
  box-sizing: border-box;
}
.gc-fallback[hidden] { display: none; }
.gc-fallback img { max-width: min(380px, 100%); max-height: 68vh; box-shadow: 0 18px 40px -18px rgba(23, 21, 26, 0.35); }
.gc-letter { max-width: 340px; margin: 0; white-space: pre-wrap; font-size: 20px; line-height: 1.5; }
.gc[data-failed] .gc-canvas, .gc[data-failed] .gc-dock, .gc[data-failed] .gc-hint { display: none; }
</style>
</head>
<body>
<main class="gc">
  <canvas class="gc-canvas" aria-label="3D 互动贺卡"></canvas>
  <p class="gc-loading">正在渲染 3D 光影贺卡…</p>
  <header class="gc-head" hidden>
    <h1 class="gc-heading"></h1>
    <p class="gc-sub"></p>
  </header>
  <p class="gc-hint">${escapeHtml(hint)}</p>
  <nav class="gc-dock" aria-label="贺卡操作">
    <div class="gc-rail" hidden></div>
    <span class="gc-divider" hidden></span>
    <button type="button" class="gc-tool" data-act="open" aria-label="打开贺卡" aria-pressed="false" title="打开/合上 (O)">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M9 4h11v16H9z"/><path d="M9 4 3.5 6.5v15.5L9 20"/></svg>
    </button>
    <button type="button" class="gc-tool" data-act="turn" aria-label="翻转贺卡" title="翻面 (T)">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7"/><path d="M20 4v4.7h-4.7"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.3"/><path d="M4 20v-4.7h4.7"/></svg>
    </button>
  </nav>
  <p class="gc-sr" aria-live="polite"></p>
  <div class="gc-fallback" hidden>
    <img alt="">
    <p class="gc-letter"></p>
  </div>
</main>
<script id="card-data" type="application/json">${jsonSafe(payload)}</script>
${scriptTag}
</body>
</html>`;
}

async function imageUrlToDataUrl(url) {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function exportStandaloneHtml(card) {
  const origin = window.location.origin;
  const rendererRes = await fetch(`${origin}${BASE_PATH}/vendor/greeting-card.js`);
  const rendererCode = await rendererRes.text();
  const absImg = resolveAbsoluteUrl(card.image, origin);
  const embeddedImg = absImg.startsWith('data:') ? absImg : await imageUrlToDataUrl(absImg);

  return buildCardHtml({
    card: { ...card, image: embeddedImg },
    origin,
    inlineScript: rendererCode,
    hideHead: false,
  });
}
