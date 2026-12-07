import { useEffect, useState } from 'react';
import {
  Sparkles,
  KeyRound,
  CreditCard,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';

const STORAGE_KEY = 'lumibox_byok_config';

const PROMPT_IDEAS = {
  christmas: [
    '雪夜里亮着暖黄灯光的北欧森林木屋，门前有堆满礼物的雪橇与松树，油画厚涂质感',
    '壁炉旁挂着针织袜与松枝花环，桌上一杯冒热气的热可可与金色星灯，温馨水粉插画',
    '月光洒在银装素裹的教堂尖顶与冬青树上，金色星尘环绕，静谧浪漫艺术插画',
  ],
  newyear: [
    '午夜雪山之巅绽放香槟金色烟花与浅翡翠极光，远方有温暖小镇灯火，诗意油画质感',
    '冬日破晓湖面升起暖橙与金色的祈愿天灯，倒映雪松剪影，温柔治愈水粉画',
    '深邃靛蓝夜空中漂浮着金色星辰轨迹与新年钟楼剪影，轻奢极简艺术插画',
  ],
};

export default function AiImageModal({
  open,
  onClose,
  theme = 'christmas',
  health,
  initialOrderId = '',
  onGenerated,
}) {
  const [mode, setMode] = useState(initialOrderId ? 'platform' : 'byok'); // 'byok' | 'platform'
  const [prompt, setPrompt] = useState('');
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gpt-image-1');
  const [loading, setLoading] = useState(false);
  const [checkingOrder, setCheckingOrder] = useState(false);
  const [error, setError] = useState('');
  const [orderInfo, setOrderInfo] = useState(null);

  useEffect(() => {
    if (!initialOrderId) return;
    setMode('platform');
    fetch(`/api/payment/order/${encodeURIComponent(initialOrderId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.ok && data.order) {
          setOrderInfo(data.order);
        }
      })
      .catch(() => {});
  }, [initialOrderId]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (saved.baseUrl) setBaseUrl(saved.baseUrl);
      if (saved.apiKey) setApiKey(saved.apiKey);
      if (saved.model) setModel(saved.model);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Poll Alipay order status while modal is open and order is pending
  useEffect(() => {
    if (!open || mode !== 'platform' || !orderInfo?.orderId || orderInfo.status !== 'pending') {
      return;
    }
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/payment/order/${encodeURIComponent(orderInfo.orderId)}`);
        const data = await res.json();
        if (res.ok && data.ok && data.order) {
          setOrderInfo(data.order);
        }
      } catch {
        // ignore transient polling error
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [open, mode, orderInfo?.orderId, orderInfo?.status]);

  if (!open) return null;

  const persistByok = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ baseUrl, apiKey, model }));
    } catch {
      // ignore
    }
  };

  const handleByokGenerate = async (e) => {
    e.preventDefault();
    setError('');
    if (!prompt.trim()) {
      setError('请先描述你想生成的贺卡封面画面');
      return;
    }
    if (!apiKey.trim()) {
      setError('请填写你的 API Key');
      return;
    }
    persistByok();
    setLoading(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'byok',
          prompt,
          theme,
          byok: { baseUrl, apiKey, model },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || '生图失败，请检查 Key 与 Base URL');
      }
      onGenerated(data.imageUrl);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshOrder = async () => {
    if (!orderInfo?.orderId) return;
    setCheckingOrder(true);
    setError('');
    try {
      const res = await fetch(`/api/payment/order/${encodeURIComponent(orderInfo.orderId)}`);
      const data = await res.json();
      if (res.ok && data.ok && data.order) {
        setOrderInfo(data.order);
      }
    } catch {
      setError('查询订单状态失败，请稍后重试');
    } finally {
      setCheckingOrder(false);
    }
  };

  const handlePlatformOrderAndGenerate = async () => {
    setError('');
    if (!prompt.trim()) {
      setError('请先描述你想生成的贺卡封面画面');
      return;
    }
    setLoading(true);
    try {
      let currentOrder = orderInfo;
      if (!currentOrder || currentOrder.consumed) {
        const orderRes = await fetch('/api/payment/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product: 'ai-cover', meta: { theme } }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok || !orderData.ok) {
          throw new Error(orderData.message || '支付接口暂未接入，请先使用「自带 Key」模式生图。');
        }
        currentOrder = orderData.order;
        setOrderInfo(currentOrder);

        if (currentOrder.status !== 'paid') {
          if (currentOrder.provider === 'alipay' && currentOrder.payUrl) {
            window.open(currentOrder.payUrl, '_blank', 'noopener');
          }
          setLoading(false);
          return;
        }
      }

      if (currentOrder.status !== 'paid') {
        if (currentOrder.provider === 'alipay' && currentOrder.payUrl) {
          window.open(currentOrder.payUrl, '_blank', 'noopener');
        }
        setLoading(false);
        return;
      }

      const genRes = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'platform',
          prompt,
          theme,
          orderId: currentOrder.orderId,
        }),
      });
      const genData = await genRes.json();
      if (!genRes.ok || !genData.ok) {
        throw new Error(genData.message || '平台生图失败');
      }
      setOrderInfo(null);
      onGenerated(genData.imageUrl);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMockPay = async () => {
    if (!orderInfo?.orderId) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/payment/mock-confirm?orderId=${encodeURIComponent(orderInfo.orderId)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || '确认支付失败');
      setOrderInfo(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const ideas = PROMPT_IDEAS[theme] || PROMPT_IDEAS.christmas;
  const priceYuan = ((health?.priceCents || 990) / 100).toFixed(2);

  const paymentLabel = health?.paymentConfigured
    ? health.paymentProvider === 'alipay'
      ? health.paymentSandbox
        ? '已接入支付宝 (沙箱)'
        : '已接入支付宝'
      : `已就绪 (${health.paymentProvider})`
    : health?.paymentProvider === 'alipay'
      ? '待填写支付宝密钥'
      : '待接入支付接口';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card ai-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="关闭">
          <X size={18} />
        </button>

        <div className="modal-header">
          <span className="modal-kicker">
            <Sparkles size={14} /> AI 定制贺卡封面
          </span>
          <h3>绘制独一无二的节日封面画作</h3>
        </div>

        <div className="segmented-tabs">
          <button
            type="button"
            className={mode === 'byok' ? 'is-active' : ''}
            onClick={() => {
              setMode('byok');
              setError('');
            }}
          >
            <KeyRound size={15} /> 自带 Key / Base URL
          </button>
          <button
            type="button"
            className={mode === 'platform' ? 'is-active' : ''}
            onClick={() => {
              setMode('platform');
              setError('');
            }}
          >
            <CreditCard size={15} /> 平台代绘（¥{priceYuan}/张）
          </button>
        </div>

        <div className="field-group">
          <label>封面画面描述（Prompt）</label>
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="例如：雪夜林间亮着烛光的玻璃温室，门前飘落金色星尘与雪花，温暖油画风格…"
          />
          <div className="prompt-chips">
            {ideas.map((idea, idx) => (
              <button key={idx} type="button" className="prompt-chip" onClick={() => setPrompt(idea)}>
                灵感 {idx + 1}
              </button>
            ))}
          </div>
        </div>

        {mode === 'byok' ? (
          <form onSubmit={handleByokGenerate} className="byok-form">
            <div className="field-row">
              <div className="field-group">
                <label>Base URL（兼容 OpenAI /images/generations）</label>
                <input
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                />
              </div>
              <div className="field-group">
                <label>模型名称（Model）</label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="gpt-image-1"
                />
              </div>
            </div>
            <div className="field-group">
              <label>API Key（仅保存在本地浏览器，不上传持久化）</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
              />
            </div>

            {error && (
              <div className="inline-alert is-error">
                <AlertCircle size={15} /> <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn-primary full-width" disabled={loading}>
              {loading ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
              <span>{loading ? '正在绘制封面插画…' : '使用我的 Key 生成封面'}</span>
            </button>
          </form>
        ) : (
          <div className="platform-pane">
            <div className="status-grid">
              <div className="status-item">
                <span className="status-label">平台生图服务</span>
                <span className={`status-badge ${health?.aiConfigured ? 'ok' : 'pending'}`}>
                  {health?.aiConfigured ? `已就绪 (${health.aiModel || 'Seedream'})` : '待配置 (.env)'}
                </span>
              </div>
              <div className="status-item">
                <span className="status-label">支付宝收款状态</span>
                <span className={`status-badge ${health?.paymentConfigured ? 'ok' : 'pending'}`}>
                  {paymentLabel}
                </span>
              </div>
            </div>

            {orderInfo && (
              <div className={`inline-alert ${orderInfo.status === 'paid' ? 'is-success' : 'is-info'}`}>
                {orderInfo.status === 'paid' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>
                  订单 {orderInfo.orderId} · {orderInfo.status === 'paid' ? '支付成功，点击下方立即生成封面' : '待完成支付宝付款'}
                </span>
                {orderInfo.status !== 'paid' && orderInfo.provider === 'alipay' && orderInfo.payUrl && (
                  <>
                    <a
                      href={orderInfo.payUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mini-action-btn"
                      style={{ textDecoration: 'none' }}
                    >
                      <ExternalLink size={12} /> 收银台
                    </a>
                    <button
                      type="button"
                      className="mini-action-btn"
                      onClick={handleRefreshOrder}
                      disabled={checkingOrder}
                    >
                      <RefreshCw size={12} className={checkingOrder ? 'spin' : ''} /> 查单
                    </button>
                  </>
                )}
                {orderInfo.status !== 'paid' && health?.paymentProvider === 'mock' && (
                  <button type="button" className="mini-action-btn" onClick={handleMockPay}>
                    模拟完成支付
                  </button>
                )}
              </div>
            )}

            {error && (
              <div className="inline-alert is-error">
                <AlertCircle size={15} /> <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              className="btn-primary full-width"
              onClick={handlePlatformOrderAndGenerate}
              disabled={loading}
            >
              {loading ? <Loader2 size={16} className="spin" /> : <CreditCard size={16} />}
              <span>
                {loading
                  ? '正在生成封面插画…'
                  : orderInfo?.status === 'paid'
                    ? '已支付，立即生成专属封面'
                    : orderInfo?.status === 'pending' && orderInfo.provider === 'alipay'
                      ? '重新打开支付宝收银台'
                      : `支付宝付款 ¥${priceYuan} 并生成封面`}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
