import crypto from 'node:crypto';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AlipaySdk } from 'alipay-sdk';
import { DATA_DIR, ensureDataDirs, saveCard } from './cardStore.js';
import { generatePlatformImageDirect } from './aiImage.js';
import { THEMES, PRESET_COVERS, GREETING_PRESETS } from '../data/presets.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const SANDBOX_FILE = path.join(ROOT_DIR, '.alipay-sandbox.json');
const A2M_ORDERS_FILE = path.join(DATA_DIR, 'a2m-orders.json');

const SANDBOX_GATEWAY = 'https://openapi-sandbox.dl.alipaydev.com/gateway.do';
const PROD_GATEWAY = 'https://openapi.alipay.com/gateway.do';
const RESOURCE_PATH = '/api/agent/create-card';
const GOODS_NAME = '岁笺集 3D 互动节日贺卡生成';

function normalizePem(raw) {
  return (raw || '').trim().replace(/\\n/g, '\n');
}

function isSandbox() {
  return (process.env.ALIPAY_SANDBOX || 'true').trim().toLowerCase() === 'true';
}

function loadSandboxConfig() {
  if (!fsSync.existsSync(SANDBOX_FILE)) return null;
  try {
    const data = JSON.parse(fsSync.readFileSync(SANDBOX_FILE, 'utf8'));
    const appId = (data?.appIds?.[0]?.appId || '').trim();
    const pkcs1 = normalizePem(data?.appPrivatePkcsKey || data?.appIds?.[0]?.appPrivatePkcsKey);
    const pkcs8 = normalizePem(data?.appPrivateKey || data?.appIds?.[0]?.appPrivateKey);
    const alipayPublicKey = normalizePem(data?.alipayPublicKey || data?.appIds?.[0]?.alipayPublicKey);
    const sellerId = (data?.sandboxAccounts?.partner?.userId || '').trim();
    const privateKey = pkcs1 || pkcs8;
    const keyType = pkcs1 ? 'PKCS1' : 'PKCS8';
    if (!appId || !privateKey || !alipayPublicKey) return null;
    return {
      appId,
      privateKey,
      keyType,
      alipayPublicKey,
      sellerId,
      gateway: SANDBOX_GATEWAY,
      source: 'sandbox-file',
    };
  } catch {
    return null;
  }
}

function loadAlipayConfig() {
  if (isSandbox()) {
    const fromFile = loadSandboxConfig();
    if (fromFile) return fromFile;
    const appId = (process.env.ALIPAY_APP_ID || '').trim();
    const privateKey = normalizePem(process.env.ALIPAY_PRIVATE_KEY);
    const alipayPublicKey = normalizePem(process.env.ALIPAY_PUBLIC_KEY);
    if (!appId || !privateKey || !alipayPublicKey) return null;
    return {
      appId,
      privateKey,
      keyType: privateKey.includes('BEGIN PRIVATE KEY') ? 'PKCS8' : 'PKCS1',
      alipayPublicKey,
      sellerId: (process.env.ALIPAY_SELLER_ID || '').trim(),
      gateway: (process.env.ALIPAY_GATEWAY || '').trim() || SANDBOX_GATEWAY,
      source: 'env-sandbox',
    };
  }

  const appId = (process.env.ALIPAY_APP_ID || '').trim();
  const privateKey = normalizePem(process.env.ALIPAY_PRIVATE_KEY);
  const alipayPublicKey = normalizePem(process.env.ALIPAY_PUBLIC_KEY);
  if (!appId || !privateKey || !alipayPublicKey) return null;
  return {
    appId,
    privateKey,
    keyType: privateKey.includes('BEGIN PRIVATE KEY') ? 'PKCS8' : 'PKCS1',
    alipayPublicKey,
    sellerId: (process.env.ALIPAY_SELLER_ID || '').trim(),
    gateway: (process.env.ALIPAY_GATEWAY || '').trim() || PROD_GATEWAY,
    source: 'env-prod',
  };
}

let cachedClient = null;
let cachedClientSig = '';

function getAlipayContext() {
  const cfg = loadAlipayConfig();
  if (!cfg) return null;
  const sig = `${cfg.source}|${cfg.appId}|${cfg.gateway}|${cfg.sellerId}|${cfg.privateKey.length}|${cfg.alipayPublicKey.length}`;
  if (!cachedClient || cachedClientSig !== sig) {
    cachedClient = new AlipaySdk({
      appId: cfg.appId,
      privateKey: cfg.privateKey,
      keyType: cfg.keyType,
      alipayPublicKey: cfg.alipayPublicKey,
      gateway: cfg.gateway,
      signType: 'RSA2',
      charset: 'utf-8',
      timeout: 30000,
    });
    cachedClientSig = sig;
  }
  return { sdk: cachedClient, cfg };
}

function getServiceId() {
  const explicit = (process.env.ALIPAY_A2M_SERVICE_ID || '').trim();
  if (explicit) return explicit;
  return isSandbox() ? 'api_mock_service_id' : '';
}

function getPriceYuan() {
  const explicit = (process.env.A2M_PRICE_YUAN || '').trim();
  if (explicit) {
    const normalized = normalizeAmount(explicit);
    if (normalized) return normalized;
  }
  const cents = Number(process.env.AI_IMAGE_PRICE_CENTS || 990);
  return (cents / 100).toFixed(2);
}

function getAppPublicUrl(req) {
  const envUrl = (process.env.APP_PUBLIC_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && !envUrl.includes('localhost')) return envUrl;
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.get('host');
  if (host) return `${proto}://${host}`;
  return envUrl || 'https://timeletters.fun';
}

function base64UrlEncode(str) {
  return Buffer.from(str, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

function base64UrlDecode(str) {
  let padded = String(str || '').trim().replace(/-/g, '+').replace(/_/g, '/');
  while (padded.length % 4) {
    padded += '=';
  }
  return Buffer.from(padded, 'base64').toString('utf8');
}

function normalizeAmount(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value ?? '').trim());
  if (!match) return null;
  return `${BigInt(match[1]).toString()}.${(match[2] || '').padEnd(2, '0')}`;
}

function amountsEqual(left, right) {
  const l = normalizeAmount(left);
  const r = normalizeAmount(right);
  return l !== null && r !== null && l === r;
}

function formatISO8601WithTimezone(date) {
  const pad = (n) => n.toString().padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const offset = -date.getTimezoneOffset();
  const offsetHours = pad(Math.floor(Math.abs(offset) / 60));
  const offsetMinutes = pad(Math.abs(offset) % 60);
  const sign = offset >= 0 ? '+' : '-';
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${sign}${offsetHours}:${offsetMinutes}`;
}

function createPrivateKeyObject(rawKey, keyType) {
  const trimmed = normalizePem(rawKey);
  if (trimmed.includes('-----BEGIN')) {
    return crypto.createPrivateKey(trimmed);
  }
  return crypto.createPrivateKey({
    key: Buffer.from(trimmed, 'base64'),
    format: 'der',
    type: keyType === 'PKCS8' ? 'pkcs8' : 'pkcs1',
  });
}

function generateSellerSignature(params, rawPrivateKey, keyType) {
  const keys = Object.keys(params).sort();
  const signContent = keys
    .filter((k) => params[k] !== null && params[k] !== undefined && params[k] !== '')
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  const keyObj = createPrivateKeyObject(rawPrivateKey, keyType);
  return crypto.createSign('RSA-SHA256').update(signContent, 'utf8').sign(keyObj, 'base64');
}

// ==================== Persistent File Order Repository ====================
let orderLock = Promise.resolve();

function withOrderLock(fn) {
  const next = orderLock.then(fn, fn);
  orderLock = next.catch(() => {});
  return next;
}

async function readOrdersMap() {
  await ensureDataDirs();
  try {
    const raw = await fs.readFile(A2M_ORDERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

async function writeOrdersMap(map) {
  await ensureDataDirs();
  await fs.writeFile(A2M_ORDERS_FILE, JSON.stringify(map, null, 2), 'utf8');
}

const orderRepository = {
  async createPending(order) {
    return withOrderLock(async () => {
      const map = await readOrdersMap();
      if (map[order.outTradeNo]) {
        throw new Error(`Duplicate outTradeNo: ${order.outTradeNo}`);
      }
      map[order.outTradeNo] = order;
      await writeOrdersMap(map);
      return order;
    });
  },

  async findByOutTradeNo(outTradeNo) {
    return withOrderLock(async () => {
      const map = await readOrdersMap();
      return map[outTradeNo] || null;
    });
  },

  async prepareFulfillment({ outTradeNo, tradeNo, expectedAmount, expectedResourceId, createResource }) {
    return withOrderLock(async () => {
      const map = await readOrdersMap();
      const order = map[outTradeNo];
      if (!order) return null;

      // Prevent tradeNo replay across different outTradeNo records
      const conflicting = Object.values(map).find(
        (item) => item.tradeNo && item.tradeNo === tradeNo && item.outTradeNo !== outTradeNo
      );
      if (conflicting) {
        return { state: 'REPLAY_CONFLICT', serviceResult: null };
      }

      if (!amountsEqual(order.amount, expectedAmount) || order.resourceId !== expectedResourceId) {
        return { state: 'MISMATCH', serviceResult: null };
      }

      if (order.fulfillStatus === 'FULFILLED' && order.serviceResult) {
        return { state: 'FULFILLED', serviceResult: order.serviceResult };
      }

      if (order.fulfillStatus === 'PENDING_CONFIRM' && order.serviceResult) {
        return { state: 'PENDING_CONFIRM', serviceResult: order.serviceResult };
      }

      const serviceResult = await createResource();
      order.orderStatus = 'PAID';
      order.fulfillStatus = 'PENDING_CONFIRM';
      order.tradeNo = tradeNo;
      order.paidAt = order.paidAt || new Date().toISOString();
      order.serviceResult = serviceResult;
      map[outTradeNo] = order;
      await writeOrdersMap(map);

      return { state: 'PENDING_CONFIRM', serviceResult };
    });
  },

  async markFulfilled(outTradeNo, tradeNo) {
    return withOrderLock(async () => {
      const map = await readOrdersMap();
      const order = map[outTradeNo];
      if (!order) return null;
      order.orderStatus = 'PAID';
      order.fulfillStatus = 'FULFILLED';
      order.tradeNo = tradeNo;
      order.fulfilledAt = new Date().toISOString();
      map[outTradeNo] = order;
      await writeOrdersMap(map);
      return order;
    });
  },
};

function isExactSandboxMode(cfg, serviceId) {
  return cfg.gateway === SANDBOX_GATEWAY && serviceId === 'api_mock_service_id';
}

async function generateGreetingCardResource(req) {
  const input = req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0 ? req.body : req.query || {};
  const theme = input.theme === 'newyear' ? 'newyear' : 'christmas';
  const themeMeta = THEMES[theme] || THEMES.christmas;
  const fallbackCover = PRESET_COVERS.find((c) => c.theme === theme) || PRESET_COVERS[0];
  const defaultGreeting = (GREETING_PRESETS[theme] || GREETING_PRESETS.christmas)[0];

  const prompt = typeof input.prompt === 'string' ? input.prompt.trim() : '';
  const recipientName = typeof input.recipientName === 'string' && input.recipientName.trim() ? input.recipientName.trim() : '远方的你';
  const senderName = typeof input.senderName === 'string' && input.senderName.trim() ? input.senderName.trim() : '你的朋友';
  const message = typeof input.message === 'string' && input.message.trim() ? input.message.trim() : defaultGreeting;
  const title =
    typeof input.title === 'string' && input.title.trim()
      ? input.title.trim()
      : `${fallbackCover.title} · ${theme === 'newyear' ? '元旦星幕' : '圣诞礼匣'}`;

  let coverImage = fallbackCover.url;
  let aiCoverUsed = false;
  if (prompt) {
    try {
      coverImage = await generatePlatformImageDirect({ prompt, theme });
      aiCoverUsed = true;
    } catch (err) {
      console.warn('A2M AI cover generation fell back to preset cover:', err.message);
    }
  }

  const cardPayload = {
    theme,
    packaging: themeMeta.defaultPackaging,
    recipientName,
    senderName,
    title,
    image: coverImage,
    alt: prompt || fallbackCover.alt,
    shape: 'portrait',
    finish: themeMeta.defaultFinish,
    foil: { colour: themeMeta.defaultFoil, on: theme === 'newyear' ? 'details' : 'none', amount: 0.14, border: true },
    paper: themeMeta.defaultPaper,
    message,
    signature: [`一份${theme === 'newyear' ? '新岁' : '冬夜'}微光，来自`, senderName],
    effects: themeMeta.defaultEffects,
    keepsakes: {
      musicTrack: themeMeta.defaultMusic,
      coupon:
        theme === 'newyear'
          ? {
              title: '新年第一顿大餐预约券',
              detail: '新的一年第一场相聚由我买单，地点随你挑，时间随你定。',
              badge: '2027 全年有效',
            }
          : {
              title: '冬日热可可兑换券',
              detail: '凭此券可随时找我兑现一杯热拿铁 / 热可可，外加一次不限时的散步聊天。',
              badge: '有效期：整个冬天',
            },
      secretNote: prompt ? `定制灵感：${prompt}` : '愿你打开这份礼匣时，刚好也被温柔包围。',
      memoryPhoto: '',
      memoryCaption: '',
    },
  };

  const saved = await saveCard(cardPayload);
  const publicUrl = getAppPublicUrl(req);
  const coverUrl = saved.image.startsWith('http') ? saved.image : `${publicUrl}${saved.image}`;

  return {
    cardId: saved.id,
    code: saved.code || saved.id,
    shareUrl: `${publicUrl}/c/${saved.id}`,
    coverUrl,
    title: saved.title,
    theme: saved.theme,
    aiCoverUsed,
    generatedAt: formatISO8601WithTimezone(new Date()),
  };
}

async function createPaymentRequiredResponse(req, res, ctx, serviceId) {
  const { cfg } = ctx;
  if (!cfg.sellerId) {
    return res.status(503).json({
      code: 'SELLER_ID_MISSING',
      message: '未配置 ALIPAY_SELLER_ID（商户 2088 ID）',
    });
  }
  if (!serviceId) {
    return res.status(503).json({
      code: 'SERVICE_ID_MISSING',
      message: '生产环境未配置 ALIPAY_A2M_SERVICE_ID',
    });
  }

  try {
    const outTradeNo = `A2M_${Date.now()}_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
    const amount = getPriceYuan();
    const currency = 'CNY';
    const resourceId = RESOURCE_PATH;
    const payBeforeStr = formatISO8601WithTimezone(new Date(Date.now() + 30 * 60 * 1000));
    const sellerName = (process.env.ALIPAY_SELLER_NAME || '岁笺集').trim();

    const sellerSignature = generateSellerSignature(
      {
        amount,
        currency,
        goods_name: GOODS_NAME,
        out_trade_no: outTradeNo,
        pay_before: payBeforeStr,
        resource_id: resourceId,
        seller_id: cfg.sellerId,
        service_id: serviceId,
      },
      cfg.privateKey,
      cfg.keyType
    );

    await orderRepository.createPending({
      outTradeNo,
      amount: normalizeAmount(amount),
      currency,
      resourceId,
      goodsName: GOODS_NAME,
      payBefore: payBeforeStr,
      orderStatus: 'PENDING_PAYMENT',
      fulfillStatus: 'UNFULFILLED',
      createdAt: new Date().toISOString(),
    });

    const paymentNeeded = {
      protocol: {
        out_trade_no: outTradeNo,
        amount,
        currency,
        resource_id: resourceId,
        pay_before: payBeforeStr,
        seller_signature: sellerSignature,
        seller_sign_type: 'RSA2',
        seller_unique_id: cfg.sellerId,
      },
      method: {
        seller_name: sellerName,
        seller_id: cfg.sellerId,
        seller_app_id: cfg.appId,
        goods_name: GOODS_NAME,
        seller_unique_id_key: 'seller_id',
        service_id: serviceId,
      },
    };

    const encoded = base64UrlEncode(JSON.stringify(paymentNeeded));
    res.set('Payment-Needed', encoded);
    return res.status(402).json({
      code: 'Payment-Needed',
      message: '请携带有效 Payment-Proof 支付凭证调用此接口生成 3D 互动贺卡',
      out_trade_no: outTradeNo,
      amount,
      currency,
      goods_name: GOODS_NAME,
      resource_id: resourceId,
    });
  } catch (err) {
    console.error('Failed to create A2M 402 response:', err);
    return res.status(500).json({
      code: 'CREATE_ORDER_ERROR',
      message: `创建按量付费订单失败：${err.message}`,
    });
  }
}

async function sendFulfillmentConfirm(sdk, tradeNo) {
  if (!tradeNo) return false;
  try {
    const response = await sdk.exec('alipay.aipay.agent.fulfillment.confirm', {
      bizContent: { trade_no: tradeNo },
    });
    const responseData = response.alipay_aipay_agent_fulfillment_confirm_response || response;
    return responseData.code === '10000' || responseData.code === 10000;
  } catch (err) {
    console.error('A2M fulfillment confirm error:', err.message);
    return false;
  }
}

function sendSuccessfulResource(res, tradeNo, outTradeNo, resourceId, serviceResult, alreadyFulfilled) {
  res.set(
    'Payment-Validation',
    base64UrlEncode(
      JSON.stringify({
        trade_no: tradeNo,
        out_trade_no: outTradeNo,
        validated: true,
        resource_id: resourceId,
      })
    )
  );
  return res.status(200).json({
    resource_id: resourceId,
    content: serviceResult,
    trade_no: tradeNo,
    out_trade_no: outTradeNo,
    already_fulfilled: alreadyFulfilled,
    fulfillment_confirmed: true,
  });
}

export async function handleAgentCreateCard(req, res) {
  const ctx = getAlipayContext();
  if (!ctx) {
    return res.status(503).json({
      code: 'ALIPAY_NOT_CONFIGURED',
      message: '支付宝凭据未配置，无法启用按量付费接口',
    });
  }
  const serviceId = getServiceId();
  const paymentProof = req.headers['payment-proof'];

  if (!paymentProof || typeof paymentProof !== 'string' || paymentProof.trim() === '') {
    return createPaymentRequiredResponse(req, res, ctx, serviceId);
  }

  let paymentProofValue = '';
  let tradeNo = '';
  let clientSession = '';

  try {
    const proofJson = JSON.parse(base64UrlDecode(paymentProof));
    paymentProofValue = proofJson?.protocol?.payment_proof || '';
    tradeNo = proofJson?.protocol?.trade_no || '';
    clientSession = proofJson?.method?.client_session || '';
    if (!paymentProofValue.trim() || !tradeNo.trim()) {
      return createPaymentRequiredResponse(req, res, ctx, serviceId);
    }
  } catch {
    return createPaymentRequiredResponse(req, res, ctx, serviceId);
  }

  try {
    const verifyBizContent = {
      payment_proof: paymentProofValue,
      trade_no: tradeNo,
    };
    if (clientSession) {
      verifyBizContent.client_session = clientSession;
    }

    const verifyResponse = await ctx.sdk.exec('alipay.aipay.agent.payment.verify', {
      bizContent: verifyBizContent,
    });
    const responseData = verifyResponse.alipay_aipay_agent_payment_verify_response || verifyResponse;

    if (responseData.code !== '10000' && responseData.code !== 10000) {
      return createPaymentRequiredResponse(req, res, ctx, serviceId);
    }

    const sandboxMode = isExactSandboxMode(ctx.cfg, serviceId);
    const returnedTradeNo = responseData.trade_no || responseData.tradeNo || '';
    const verifyOutTradeNo = responseData.out_trade_no || responseData.outTradeNo || '';
    const returnedAmount = responseData.amount;
    const returnedResourceId = responseData.resource_id || responseData.resourceId || '';
    const active = responseData.active;

    const order = verifyOutTradeNo ? await orderRepository.findByOutTradeNo(verifyOutTradeNo) : null;
    const verifyTradeNo = returnedTradeNo || (sandboxMode ? tradeNo : '');
    const amountMissing = returnedAmount === undefined || returnedAmount === null || returnedAmount === '';
    const verifyAmount = amountMissing && sandboxMode && order ? order.amount : returnedAmount;
    const resourceIdVerified = returnedResourceId || (sandboxMode && order ? order.resourceId : '');

    if (
      active !== true ||
      !verifyTradeNo ||
      verifyTradeNo !== tradeNo ||
      !verifyOutTradeNo ||
      !resourceIdVerified
    ) {
      return createPaymentRequiredResponse(req, res, ctx, serviceId);
    }

    const amountMatches = order && amountsEqual(order.amount, verifyAmount);
    const resourceMatches =
      order && order.resourceId === resourceIdVerified && resourceIdVerified === RESOURCE_PATH;
    const fulfillmentInProgress = order && ['PENDING_CONFIRM', 'FULFILLED'].includes(order.fulfillStatus);
    const orderUsable =
      order &&
      order.currency === 'CNY' &&
      ['PENDING_PAYMENT', 'PAID'].includes(order.orderStatus) &&
      ['UNFULFILLED', 'PENDING_CONFIRM', 'FULFILLED'].includes(order.fulfillStatus) &&
      (fulfillmentInProgress || Date.parse(order.payBefore) > Date.now());

    if (!amountMatches || !resourceMatches || !orderUsable) {
      return createPaymentRequiredResponse(req, res, ctx, serviceId);
    }

    const fulfillment = await orderRepository.prepareFulfillment({
      outTradeNo: verifyOutTradeNo,
      tradeNo: verifyTradeNo,
      expectedAmount: normalizeAmount(verifyAmount),
      expectedResourceId: resourceIdVerified,
      createResource: () => generateGreetingCardResource(req),
    });

    if (!fulfillment || !['PENDING_CONFIRM', 'FULFILLED'].includes(fulfillment.state) || !fulfillment.serviceResult) {
      return createPaymentRequiredResponse(req, res, ctx, serviceId);
    }

    if (fulfillment.state === 'FULFILLED') {
      return sendSuccessfulResource(
        res,
        verifyTradeNo,
        verifyOutTradeNo,
        resourceIdVerified,
        fulfillment.serviceResult,
        true
      );
    }

    const confirmed = await sendFulfillmentConfirm(ctx.sdk, verifyTradeNo);
    if (!confirmed) {
      return res.status(502).json({
        code: 'FULFILLMENT_CONFIRM_FAILED',
        message: '贺卡已生成但履约确认失败，请使用同一 Payment-Proof 重试',
      });
    }

    await orderRepository.markFulfilled(verifyOutTradeNo, verifyTradeNo);
    return sendSuccessfulResource(
      res,
      verifyTradeNo,
      verifyOutTradeNo,
      resourceIdVerified,
      fulfillment.serviceResult,
      false
    );
  } catch (err) {
    console.error('A2M verify/fulfill failed:', err);
    return res.status(500).json({
      code: 'VERIFY_FAILED',
      message: `支付凭证验证失败：${err.message}`,
    });
  }
}
