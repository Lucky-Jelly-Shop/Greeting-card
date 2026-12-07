import { useEffect, useRef, useState } from 'react';
import { X, Gift, Loader2, ArrowRight } from 'lucide-react';

export default function OpenCardModal({ open, onClose, navigate }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
    return () => clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const normalized = code.replace(/[^a-zA-Z0-9_-]/g, '').toUpperCase();
    if (!normalized) {
      setError('请输入贺卡拆封码');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/cards/${encodeURIComponent(normalized)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok || !data.card) {
        throw new Error(data.message || '未找到该口令对应的贺卡，请检查是否输入有误');
      }
      onClose();
      navigate(`/c/${data.card.id}`);
    } catch (err) {
      setError(err.message || '未找到该口令对应的贺卡，请检查是否输入有误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card open-card-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="关闭">
          <X size={18} />
        </button>

        <div className="modal-header">
          <span className="modal-kicker">
            <Gift size={14} /> 口令启封
          </span>
          <h3>输入口令，拆开贺卡</h3>
          <p className="share-desc">
            输入好友分享给你的 6 位数字与字母组合码，即可开启专属 3D 贺卡拆封仪式。
          </p>
        </div>

        <form className="open-card-form" onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="open-card-code-input">贺卡拆封码</label>
            <input
              id="open-card-code-input"
              ref={inputRef}
              type="text"
              className="code-input"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\s+/g, '').toUpperCase());
                if (error) setError('');
              }}
              placeholder="例如：A7K9M2"
              maxLength={12}
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          {error && <div className="inline-alert is-error">{error}</div>}

          <button type="submit" className="btn-primary btn-lg full-width" disabled={loading}>
            {loading ? <Loader2 size={17} className="spin" /> : <ArrowRight size={17} />}
            <span>{loading ? '正在查找贺卡…' : '立即拆开贺卡'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
