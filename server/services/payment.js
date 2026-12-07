import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AlipaySdk } from 'alipay-sdk';
import { nanoid } from 'nanoid';
import { DATA_DIR, ensureDataDirs } from './cardStore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const SANDBOX_FILE = path.join(ROOT_DIR, '.alipay-sandbox.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

const SANDBOX_GATEWAY = 'https://openapi-sandbox.dl.alipaydev.com/gateway.do';
const PROD_GATEWAY = 'https://openapi.alipay.com/gateway.do';

function getProvider() {
  return (process.env.PAYMENT_PROVIDER || 'alipay').trim().toLowerCase();
}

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
    // Sandbox strictly reads .alipay-sandbox.json; if absent, allow explicit sandbox env vars only when set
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

  // Production never falls back to .alipay-sandbox.json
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
  const sig = `${cfg.source}|${cfg.appId}|${cfg.gateway}|${cfg.privateKey.length}|${cfg.alipayPublicKey.length}`;
  if (!cachedClient || cachedClientSig !== sig) {
    cachedClient = new AlipaySdk({
      appId: cfg.appId,
      privateKey: cfg.privateKey,
      keyType: cfg.keyType,
      alipayPublicKey: cfg.alipayPublicKey,
      gateway: cfg.gateway,
      signType: 'RSA2',
      charset: 'utf-8',
      timeout: 10000,
    });
    cachedClientSig = sig;
  }
  return { sdk: cachedClient, cfg };
}

export function getPaymentStatus() {
  const provider = getProvider();
  const priceCents = Number(process.env.AI_IMAGE_PRICE_CENTS || 990);
  if (provider === 'alipay') {
    const ctx = getAlipayContext();
    return {
      provider: 'alipay',
      configured: Boolean(ctx),
      sandbox: isSandbox(),
      configSource: ctx?.cfg?.source || null,
      priceCents,
    };
  }
  if (provider === 'mock') {
    return {
      provider: 'mock',
      configured: true,
      sandbox: true,
      configSource: 'mock',
      priceCents,
    };
  }
  return {
    provider,
    configured: false,
    sandbox: false,
    configSource: null,
    priceCents,
  };
}

async function readOrders() {
  await ensureDataDirs();
  try {
    const raw = await fs.readFile(ORDERS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function writeOrders(orders) {
  await ensureDataDirs();
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf8');
}

function isPublicCallbackUrl(url) {
  if (!url) return false;
  try {
    const u = new URL(url);
    return (
      (u.protocol === 'http:' || u.protocol === 'https:') &&
      u.hostname !== 'localhost' &&
      u.hostname !== '127.0.0.1'
    );
  } catch {
    return false;
  }
}

export async function createOrder({ amountCents, product = 'ai-cover', meta = {} }) {
  const status = getPaymentStatus();
  const finalAmountCents = Number(amountCents) || status.priceCents;

  if (!status.configured) {
    return {
      ok: false,
      configured: false,
      code: 'PAYMENT_NOT_CONFIGURED',
      message:
        status.provider === 'alipay'
          ? '支付宝沙箱或正式密钥未配置，请先准备 .alipay-sandbox.json 或在 .env 中填写支付宝密钥。'
          : '支付接口暂未接入，请在 .env 中配置支付参数，或切换「自带 Key」模式生图。',
    };
  }

  const orders = await readOrders();
  const orderId = `lumibox_${Date.now()}_${nanoid(6)}`;
  const order = {
    orderId,
    provider: status.provider,
    product,
    amountCents: finalAmountCents,
    refundedCents: 0,
    refunds: [],
    status: 'pending',
    consumed: false,
    meta,
    createdAt: new Date().toISOString(),
    paidAt: null,
  };

  if (status.provider === 'alipay') {
    const { sdk } = getAlipayContext();
    const publicBase = (process.env.APP_PUBLIC_URL || `http://localhost:${process.env.PORT || 3000}`).replace(
      /\/+$/,
      ''
    );
    const returnUrl = (process.env.ALIPAY_RETURN_URL || `${publicBase}/payment/return`).trim();
    const explicitNotify = (process.env.ALIPAY_NOTIFY_URL || '').trim();
    const candidateNotify = explicitNotify || (isPublicCallbackUrl(publicBase) ? `${publicBase}/api/payment/webhook` : '');

    const pageParams = {
      return_url: returnUrl,
      bizContent: {
        out_trade_no: orderId,
        product_code: 'FAST_INSTANT_TRADE_PAY',
        total_amount: (finalAmountCents / 100).toFixed(2),
        subject: '岁笺集 AI 定制贺卡封面',
      },
    };
    if (candidateNotify) {
      pageParams.notify_url = candidateNotify;
    }

    order.payUrl = sdk.pageExec('alipay.trade.page.pay', 'GET', pageParams);
  } else if (status.provider === 'mock') {
    order.payUrl = `/api/payment/mock-confirm?orderId=${orderId}`;
  }

  orders[orderId] = order;
  await writeOrders(orders);

  return {
    ok: true,
    configured: true,
    order,
  };
}

export async function getOrder(orderId) {
  if (!orderId) return null;
  const orders = await readOrders();
  return orders[orderId] || null;
}

export async function markOrderPaid(orderId, extra = {}) {
  const orders = await readOrders();
  const order = orders[orderId];
  if (!order) return null;
  if (order.status !== 'paid') {
    order.status = 'paid';
    order.paidAt = new Date().toISOString();
  }
  order.gatewayMeta = { ...(order.gatewayMeta || {}), ...extra };
  await writeOrders(orders);
  return order;
}

export async function consumePaidOrder(orderId) {
  const orders = await readOrders();
  const order = orders[orderId];
  if (!order) return null;
  order.consumed = true;
  order.consumedAt = new Date().toISOString();
  await writeOrders(orders);
  return order;
}

export async function syncOrderStatus(orderId) {
  const order = await getOrder(orderId);
  if (!order) return null;
  if (order.status === 'paid' || order.status === 'closed' || order.provider !== 'alipay') {
    return order;
  }

  const ctx = getAlipayContext();
  if (!ctx) return order;

  try {
    const res = await ctx.sdk.exec('alipay.trade.query', {
      bizContent: { out_trade_no: orderId },
    });
    const tradeStatus = res?.tradeStatus || res?.trade_status;
    const totalAmount = res?.totalAmount ?? res?.total_amount;
    const paidCents = Math.round(Number(totalAmount || 0) * 100);

    if ((tradeStatus === 'TRADE_SUCCESS' || tradeStatus === 'TRADE_FINISHED') && paidCents === order.amountCents) {
      return await markOrderPaid(orderId, {
        source: 'alipay.trade.query',
        tradeNo: res?.tradeNo || res?.trade_no,
        tradeStatus,
      });
    }
    if (tradeStatus === 'TRADE_CLOSED') {
      const orders = await readOrders();
      if (orders[orderId]) {
        orders[orderId].status = 'closed';
        orders[orderId].closedAt = new Date().toISOString();
        await writeOrders(orders);
        return orders[orderId];
      }
    }
  } catch (err) {
    // Wait-buyer-pay or trade not yet created on Alipay side: keep pending without throwing 500
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`alipay.trade.query (${orderId}):`, err.message);
    }
  }
  return order;
}

export async function verifyPaidOrder(orderId) {
  if (!orderId) return { paid: false, order: null, reason: 'MISSING_ORDER_ID' };
  const order = await syncOrderStatus(orderId);
  if (!order) return { paid: false, order: null, reason: 'ORDER_NOT_FOUND' };
  if (order.consumed) return { paid: false, order, reason: 'ORDER_ALREADY_CONSUMED' };
  return { paid: order.status === 'paid', order, reason: order.status === 'paid' ? null : 'UNPAID' };
}

export async function refundOrder({ orderId, refundAmount, outRequestNo, refundReason = '用户申请退款' }) {
  const order = await syncOrderStatus(orderId);
  if (!order) {
    return { ok: false, status: 404, code: 'ORDER_NOT_FOUND', message: '订单不存在' };
  }
  if (order.status !== 'paid') {
    return { ok: false, status: 400, code: 'ORDER_NOT_PAID', message: '仅已支付订单支持退款' };
  }

  const refundCents = refundAmount ? Math.round(Number(refundAmount) * 100) : order.amountCents - (order.refundedCents || 0);
  if (!Number.isFinite(refundCents) || refundCents <= 0) {
    return { ok: false, status: 400, code: 'INVALID_REFUND_AMOUNT', message: '退款金额无效' };
  }

  const reqNo = outRequestNo || `ref_${nanoid(10)}`;
  const existing = (order.refunds || []).find((r) => r.outRequestNo === reqNo);
  if (!existing && (order.refundedCents || 0) + refundCents > order.amountCents) {
    return { ok: false, status: 400, code: 'EXCEEDS_PAID_AMOUNT', message: '累计退款金额不能超过订单实付金额' };
  }

  if (order.provider === 'mock') {
    const orders = await readOrders();
    const target = orders[orderId];
    if (!existing) {
      target.refundedCents = (target.refundedCents || 0) + refundCents;
      target.refunds = [...(target.refunds || []), { outRequestNo: reqNo, refundCents, status: 'REFUND_SUCCESS' }];
      await writeOrders(orders);
    }
    return { ok: true, outRequestNo: reqNo, fundChange: 'Y', order: target };
  }

  const ctx = getAlipayContext();
  if (!ctx) {
    return { ok: false, status: 503, code: 'PAYMENT_NOT_CONFIGURED', message: '支付宝未配置' };
  }

  try {
    const res = await ctx.sdk.exec('alipay.trade.refund', {
      bizContent: {
        out_trade_no: orderId,
        refund_amount: (refundCents / 100).toFixed(2),
        out_request_no: reqNo,
        refund_reason: refundReason,
      },
    });
    const fundChange = res?.fundChange || res?.fund_change;
    if (res?.code !== '10000') {
      return { ok: false, status: 502, code: res?.subCode || 'REFUND_FAILED', message: res?.subMsg || res?.msg || '退款失败' };
    }

    const orders = await readOrders();
    const target = orders[orderId];
    if (!existing) {
      target.refundedCents = (target.refundedCents || 0) + refundCents;
      target.refunds = [
        ...(target.refunds || []),
        {
          outRequestNo: reqNo,
          refundCents,
          fundChange,
          status: fundChange === 'Y' ? 'REFUND_SUCCESS' : 'REFUND_PENDING',
          createdAt: new Date().toISOString(),
        },
      ];
      await writeOrders(orders);
    }
    return { ok: true, outRequestNo: reqNo, fundChange, order: target };
  } catch (err) {
    return { ok: false, status: 502, code: 'REFUND_ERROR', message: err.message || '退款请求异常' };
  }
}

export async function queryRefund({ orderId, outRequestNo }) {
  if (!orderId || !outRequestNo) {
    return { ok: false, status: 400, code: 'PARAMS_REQUIRED', message: '需要 orderId 与 outRequestNo' };
  }
  const ctx = getAlipayContext();
  if (!ctx) {
    return { ok: false, status: 503, code: 'PAYMENT_NOT_CONFIGURED', message: '支付宝未配置' };
  }

  try {
    const res = await ctx.sdk.exec('alipay.trade.fastpay.refund.query', {
      bizContent: {
        out_trade_no: orderId,
        out_request_no: outRequestNo,
      },
    });
    const refundStatus = res?.refundStatus || res?.refund_status;
    return {
      ok: true,
      refundStatus,
      refunded: refundStatus === 'REFUND_SUCCESS',
      raw: res,
    };
  } catch (err) {
    return { ok: false, status: 502, code: 'REFUND_QUERY_ERROR', message: err.message };
  }
}

export async function closeOrder(orderId) {
  const order = await getOrder(orderId);
  if (!order) {
    return { ok: false, status: 404, code: 'ORDER_NOT_FOUND', message: '订单不存在' };
  }
  if (order.status === 'paid') {
    return { ok: false, status: 400, code: 'ALREADY_PAID', message: '已支付订单无法关闭，请使用退款接口' };
  }
  if (order.status === 'closed') {
    return { ok: true, order };
  }

  if (order.provider === 'alipay') {
    const ctx = getAlipayContext();
    if (!ctx) {
      return { ok: false, status: 503, code: 'PAYMENT_NOT_CONFIGURED', message: '支付宝未配置' };
    }
    try {
      await ctx.sdk.exec('alipay.trade.close', {
        bizContent: { out_trade_no: orderId },
      });
    } catch (err) {
      return { ok: false, status: 502, code: 'CLOSE_ERROR', message: err.message };
    }
  }

  const orders = await readOrders();
  orders[orderId].status = 'closed';
  orders[orderId].closedAt = new Date().toISOString();
  await writeOrders(orders);
  return { ok: true, order: orders[orderId] };
}

export async function handleWebhook(req) {
  const provider = getProvider();

  if (provider === 'alipay') {
    const ctx = getAlipayContext();
    if (!ctx) {
      return { ok: false, text: 'fail', code: 'PAYMENT_NOT_CONFIGURED' };
    }
    const params = req.body || {};
    const verified = ctx.sdk.checkNotifySign(params);
    if (!verified) {
      return { ok: false, text: 'fail', code: 'INVALID_SIGNATURE' };
    }

    if (!params.app_id || params.app_id !== ctx.cfg.appId) {
      return { ok: false, text: 'fail', code: 'APP_ID_MISMATCH' };
    }
    if (ctx.cfg.sellerId && params.seller_id && params.seller_id !== ctx.cfg.sellerId) {
      return { ok: false, text: 'fail', code: 'SELLER_ID_MISMATCH' };
    }

    const orderId = params.out_trade_no;
    const order = await getOrder(orderId);
    if (!order) {
      return { ok: false, text: 'fail', code: 'ORDER_NOT_FOUND' };
    }

    const paidCents = Math.round(Number(params.total_amount || 0) * 100);
    if (paidCents !== order.amountCents) {
      return { ok: false, text: 'fail', code: 'AMOUNT_MISMATCH' };
    }

    // Exclude refund / close / non-payment events before marking paid
    const isRefundOrOtherEvent = Boolean(params.out_biz_no || params.gmt_refund || params.refund_fee);
    if (
      !isRefundOrOtherEvent &&
      (params.trade_status === 'TRADE_SUCCESS' || params.trade_status === 'TRADE_FINISHED')
    ) {
      await markOrderPaid(orderId, {
        source: 'alipay.notify',
        tradeNo: params.trade_no,
        notifyId: params.notify_id,
      });
    }
    return { ok: true, text: 'success' };
  }

  if (provider === 'mock') {
    const { orderId, event } = req.body || {};
    if (orderId && event === 'payment.succeeded') {
      const order = await markOrderPaid(orderId, { source: 'mock-webhook' });
      return { ok: Boolean(order), order };
    }
    return { ok: false, code: 'UNHANDLED_MOCK_WEBHOOK' };
  }

  return {
    ok: false,
    code: 'PAYMENT_NOT_CONFIGURED',
    message: 'Payment webhook received while payment provider is not configured.',
  };
}
