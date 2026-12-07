import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, AlertCircle, ArrowLeft, Sparkles, RefreshCw } from 'lucide-react';
import AmbientCanvas from '../components/AmbientCanvas';

export default function PaymentReturnPage({ search, navigate }) {
  const orderId = search.get('out_trade_no') || search.get('orderId') || '';
  const [loading, setLoading] = useState(Boolean(orderId));
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const fetchVerifiedStatus = async () => {
    if (!orderId) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/payment/order/${encodeURIComponent(orderId)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || '未能查询到该订单');
      }
      setOrder(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchVerifiedStatus();
    }
  }, [orderId]);

  const isPaid = order?.status === 'paid';

  return (
    <div className="app-shell theme-christmas center-screen">
      <AmbientCanvas theme="christmas" />

      <div className="modal-card" style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
        <div className="modal-kicker">
          <Sparkles size={14} /> 支付宝支付结果核验
        </div>

        {!orderId ? (
          <>
            <div style={{ margin: '18px auto 10px', color: 'var(--accent)' }}>
              <Clock size={36} />
            </div>
            <h2 style={{ margin: '0 0 10px', fontFamily: 'var(--font-serif)' }}>暂未检测到订单号</h2>
            <p className="share-desc">
              请通过制作工作台发起支付宝付款；付款完成后系统会通过服务端主动查单核验最终结果。
            </p>
            <div className="share-btn-stack">
              <button type="button" className="btn-primary full-width" onClick={() => navigate('/studio')}>
                前往贺卡制作工作台
              </button>
              <button type="button" className="btn-ghost full-width" onClick={() => navigate('/')}>
                <ArrowLeft size={15} /> 返回首页
              </button>
            </div>
          </>
        ) : loading ? (
          <>
            <h2 style={{ margin: '12px 0 8px', fontFamily: 'var(--font-serif)' }}>正在向支付宝核实交易状态…</h2>
            <p className="share-desc">订单号：{orderId}</p>
          </>
        ) : error ? (
          <>
            <div style={{ margin: '14px auto 10px', color: '#ff9d9d' }}>
              <AlertCircle size={36} />
            </div>
            <h2 style={{ margin: '0 0 10px', fontFamily: 'var(--font-serif)' }}>订单核验遇到问题</h2>
            <p className="share-desc">{error}</p>
            <div className="share-btn-stack">
              <button type="button" className="btn-secondary full-width" onClick={fetchVerifiedStatus}>
                <RefreshCw size={15} /> 重新查询
              </button>
              <button type="button" className="btn-ghost full-width" onClick={() => navigate('/studio')}>
                返回工作台
              </button>
            </div>
          </>
        ) : isPaid ? (
          <>
            <div style={{ margin: '14px auto 10px', color: '#7ee2a8' }}>
              <CheckCircle2 size={40} />
            </div>
            <h2 style={{ margin: '0 0 8px', fontFamily: 'var(--font-serif)' }}>支付成功（已通过服务端核验）</h2>
            <p className="share-desc">
              订单号：{order.orderId} · 实付 ¥{(order.amountCents / 100).toFixed(2)}
              {order.consumed ? '（该订单已完成过一次 AI 生图）' : '，现在可以回到工作台生成你的 AI 封面画作。'}
            </p>
            <div className="share-btn-stack">
              <button
                type="button"
                className="btn-primary full-width"
                onClick={() => navigate(`/studio?alipayOrder=${encodeURIComponent(order.orderId)}`)}
              >
                回到工作台生成 AI 封面
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ margin: '14px auto 10px', color: 'var(--accent)' }}>
              <Clock size={36} />
            </div>
            <h2 style={{ margin: '0 0 8px', fontFamily: 'var(--font-serif)' }}>
              {order?.status === 'closed' ? '交易已关闭' : '订单尚未确认支付'}
            </h2>
            <p className="share-desc">
              订单号：{orderId} · 当前状态：{order?.status || 'pending'}。若刚完成付款，请稍候点击下方刷新查单。
            </p>
            <div className="share-btn-stack">
              <button type="button" className="btn-primary full-width" onClick={fetchVerifiedStatus}>
                <RefreshCw size={15} /> 刷新核验支付状态
              </button>
              <button type="button" className="btn-ghost full-width" onClick={() => navigate('/studio')}>
                返回工作台
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
