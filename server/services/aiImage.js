import { saveBufferImage } from './cardStore.js';
import { consumePaidOrder, verifyPaidOrder } from './payment.js';

export function getAiStatus() {
  const apiKey = (process.env.PLATFORM_IMAGE_API_KEY || '').trim();
  const baseUrl = (process.env.PLATFORM_IMAGE_BASE_URL || 'https://api.alice.fans/api/v1').trim();
  const model = (process.env.PLATFORM_IMAGE_MODEL || 'image-hd').trim();
  return {
    configured: Boolean(apiKey),
    baseUrlConfigured: Boolean(baseUrl),
    model,
  };
}

function buildFestivePrompt(rawPrompt, theme) {
  const themeFlavor =
    theme === 'newyear'
      ? 'festive New Year midnight aurora, champagne gold glow, hopeful winter atmosphere'
      : 'cozy Christmas winter magic, warm hearth candlelight, evergreen pine, golden stardust';
  return `${rawPrompt.trim()}. Vertical 5:7 greeting card cover illustration, ${themeFlavor}, painterly gouache and soft oil texture, clean composition, strictly no text, no words, no letters, no watermark.`;
}

async function requestImagesEndpoint({ endpoint, apiKey, body }) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

async function callOpenAiCompatibleImages({ baseUrl, apiKey, model, prompt, size }) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const endpoint = cleanBase.endsWith('/images/generations')
    ? cleanBase
    : `${cleanBase}/images/generations`;

  const payload = { model, prompt, n: 1 };
  if (size) payload.size = size;

  let { response, data } = await requestImagesEndpoint({ endpoint, apiKey, body: payload });

  // Some providers (e.g. doubao-seedream or custom gateways) reject non-standard size strings; retry without size
  if (!response.ok && size && response.status === 400) {
    const retryPayload = { model, prompt, n: 1 };
    const retry = await requestImagesEndpoint({ endpoint, apiKey, body: retryPayload });
    if (retry.response.ok) {
      response = retry.response;
      data = retry.data;
    }
  }

  if (!response.ok) {
    const errMsg = data?.error?.message || data?.message || `HTTP ${response.status}`;
    throw new Error(`生图接口返回错误：${errMsg}`);
  }

  const item = data?.data?.[0];
  if (!item) {
    throw new Error('生图接口未返回图片数据');
  }

  if (item.b64_json) {
    const buf = Buffer.from(item.b64_json, 'base64');
    return await saveBufferImage(buf, 'png', 'ai');
  }

  if (item.url) {
    const imgRes = await fetch(item.url);
    if (!imgRes.ok) {
      return item.url;
    }
    const arrayBuf = await imgRes.arrayBuffer();
    const contentType = imgRes.headers.get('content-type') || 'image/png';
    const ext = contentType.includes('jpeg') ? 'jpg' : contentType.includes('webp') ? 'webp' : 'png';
    return await saveBufferImage(Buffer.from(arrayBuf), ext, 'ai');
  }

  throw new Error('生图返回格式不受支持');
}

export async function generatePlatformImageDirect({ prompt, theme = 'christmas', size = '1024x1536' }) {
  if (!prompt || !String(prompt).trim()) {
    throw new Error('请提供封面画面描述（Prompt）');
  }
  const apiKey = (process.env.PLATFORM_IMAGE_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('平台生图服务未配置 PLATFORM_IMAGE_API_KEY');
  }
  const finalPrompt = buildFestivePrompt(prompt, theme);
  return callOpenAiCompatibleImages({
    baseUrl: process.env.PLATFORM_IMAGE_BASE_URL || 'https://api.alice.fans/api/v1',
    apiKey,
    model: process.env.PLATFORM_IMAGE_MODEL || 'image-hd',
    prompt: finalPrompt,
    size: process.env.PLATFORM_IMAGE_SIZE || size,
  });
}

export async function generateImage({ mode = 'byok', prompt, theme = 'christmas', size = '1024x1536', byok = {}, orderId }) {
  if (!prompt || !String(prompt).trim()) {
    return { ok: false, status: 400, code: 'PROMPT_REQUIRED', message: '请输入画面描述（Prompt）' };
  }

  const finalPrompt = buildFestivePrompt(prompt, theme);

  if (mode === 'byok') {
    const apiKey = (byok.apiKey || '').trim();
    const baseUrl = (byok.baseUrl || 'https://api.openai.com/v1').trim();
    const model = (byok.model || 'gpt-image-1').trim();

    if (!apiKey) {
      return { ok: false, status: 400, code: 'BYOK_KEY_REQUIRED', message: '请先填写你自己的 API Key' };
    }
    if (!/^https?:\/\//i.test(baseUrl)) {
      return { ok: false, status: 400, code: 'INVALID_BASE_URL', message: 'Base URL 需以 http:// 或 https:// 开头' };
    }

    try {
      const imageUrl = await callOpenAiCompatibleImages({ baseUrl, apiKey, model, prompt: finalPrompt, size });
      return { ok: true, imageUrl, mode: 'byok' };
    } catch (err) {
      return { ok: false, status: 502, code: 'UPSTREAM_ERROR', message: err.message || '生图失败' };
    }
  }

  // Platform paid generation mode (¥9.90 / image)
  const status = getAiStatus();
  if (!status.configured) {
    return {
      ok: false,
      status: 503,
      code: 'AI_SERVICE_NOT_CONFIGURED',
      message: '平台生图服务暂未配置 API Key，请稍后再试或切换为「自带 Key」模式免费使用。',
    };
  }

  const { paid, reason } = await verifyPaidOrder(orderId);
  if (!paid) {
    return {
      ok: false,
      status: 402,
      code: reason === 'ORDER_ALREADY_CONSUMED' ? 'ORDER_ALREADY_CONSUMED' : 'PAYMENT_REQUIRED',
      message:
        reason === 'ORDER_ALREADY_CONSUMED'
          ? '该订单已完成过一次生图，请重新下单支付 ¥9.90。'
          : '使用平台生图服务需先完成 ¥9.90 支付宝付款。',
    };
  }

  try {
    const imageUrl = await callOpenAiCompatibleImages({
      baseUrl: process.env.PLATFORM_IMAGE_BASE_URL || 'https://api.alice.fans/api/v1',
      apiKey: process.env.PLATFORM_IMAGE_API_KEY,
      model: process.env.PLATFORM_IMAGE_MODEL || 'image-hd',
      prompt: finalPrompt,
      size: process.env.PLATFORM_IMAGE_SIZE || size,
    });
    await consumePaidOrder(orderId);
    return { ok: true, imageUrl, mode: 'platform' };
  } catch (err) {
    return { ok: false, status: 502, code: 'UPSTREAM_ERROR', message: err.message || '平台生图失败' };
  }
}
