import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureDataDirs, saveCard, getCard, UPLOADS_DIR } from './services/cardStore.js';
import { getAiStatus, generateImage } from './services/aiImage.js';
import {
  getPaymentStatus,
  createOrder,
  syncOrderStatus,
  markOrderPaid,
  refundOrder,
  queryRefund,
  closeOrder,
  handleWebhook,
} from './services/payment.js';
import { handleAgentCreateCard } from './services/machinePay.js';
import { THEMES, PRESET_COVERS, GREETING_PRESETS, DEMO_CARDS } from './data/presets.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: false }));

await ensureDataDirs();

app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/presets', express.static(path.join(PUBLIC_DIR, 'presets')));
app.use('/vendor', express.static(path.join(PUBLIC_DIR, 'vendor')));

app.get('/api/health', (_req, res) => {
  const ai = getAiStatus();
  const payment = getPaymentStatus();
  res.json({
    ok: true,
    aiConfigured: ai.configured,
    aiModel: ai.model,
    paymentConfigured: payment.configured,
    paymentProvider: payment.provider,
    paymentSandbox: payment.sandbox,
    paymentConfigSource: payment.configSource,
    priceCents: payment.priceCents,
  });
});

app.get('/api/presets', (_req, res) => {
  res.json({
    themes: THEMES,
    covers: PRESET_COVERS,
    greetings: GREETING_PRESETS,
    demos: DEMO_CARDS,
  });
});

app.post('/api/cards', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload || typeof payload !== 'object' || !payload.image) {
      return res.status(400).json({ ok: false, message: '贺卡缺少封面图片' });
    }
    const saved = await saveCard(payload);
    res.status(201).json({
      ok: true,
      id: saved.id,
      code: saved.code || saved.id,
      sharePath: `/c/${saved.id}`,
      card: saved,
    });
  } catch (err) {
    console.error('Failed to save card:', err);
    res.status(500).json({ ok: false, message: '保存贺卡失败' });
  }
});

app.get('/api/cards/:id', async (req, res) => {
  const { id } = req.params;
  if (DEMO_CARDS[id]) {
    return res.json({ ok: true, card: DEMO_CARDS[id] });
  }
  const card = await getCard(id);
  if (!card) {
    return res.status(404).json({ ok: false, message: '找不到这张贺卡，可能链接已失效。' });
  }
  res.json({ ok: true, card });
});

app.all('/api/agent/create-card', handleAgentCreateCard);

app.post('/api/ai/generate', async (req, res) => {
  const result = await generateImage(req.body || {});
  if (!result.ok) {
    return res.status(result.status || 400).json(result);
  }
  res.json(result);
});

app.post('/api/payment/create-order', async (req, res) => {
  const result = await createOrder(req.body || {});
  if (!result.ok) {
    return res.status(result.configured === false ? 503 : 400).json(result);
  }
  res.json(result);
});

app.get('/api/payment/order/:orderId', async (req, res) => {
  const order = await syncOrderStatus(req.params.orderId);
  if (!order) {
    return res.status(404).json({ ok: false, message: '订单不存在' });
  }
  res.json({ ok: true, order });
});

app.post('/api/payment/refund', async (req, res) => {
  const result = await refundOrder(req.body || {});
  if (!result.ok) {
    return res.status(result.status || 400).json(result);
  }
  res.json(result);
});

app.get('/api/payment/refund-query', async (req, res) => {
  const result = await queryRefund({
    orderId: req.query.orderId,
    outRequestNo: req.query.outRequestNo,
  });
  if (!result.ok) {
    return res.status(result.status || 400).json(result);
  }
  res.json(result);
});

app.post('/api/payment/close', async (req, res) => {
  const result = await closeOrder(req.body?.orderId);
  if (!result.ok) {
    return res.status(result.status || 400).json(result);
  }
  res.json(result);
});

app.get('/api/payment/mock-confirm', async (req, res) => {
  const payment = getPaymentStatus();
  if (payment.provider !== 'mock') {
    return res.status(403).json({ ok: false, message: 'Mock confirm is disabled outside mock mode.' });
  }
  const order = await markOrderPaid(req.query.orderId, { source: 'mock-confirm' });
  if (!order) return res.status(404).json({ ok: false, message: '订单不存在' });
  res.json({ ok: true, order });
});

app.post('/api/payment/webhook', async (req, res) => {
  const result = await handleWebhook(req);
  if (result.text) {
    return res.type('text/plain').status(200).send(result.text);
  }
  res.status(result.ok ? 200 : 400).json(result);
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next();
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Letters Through Time (岁笺集) server listening on http://localhost:${PORT}`);
});
