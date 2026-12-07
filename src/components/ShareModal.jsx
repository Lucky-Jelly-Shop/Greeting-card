import { useEffect, useState } from 'react';
import { X, Copy, Check, Download, QrCode, Image as ImageIcon, FileCode2, ExternalLink } from 'lucide-react';
import { renderCoverPoster } from '../utils/posterExport';
import { exportStandaloneHtml } from '../utils/cardHtml';

export default function ShareModal({ open, onClose, card, sharePath, shareCode }) {
  const [includeQr, setIncludeQr] = useState(true);
  const [posterUrl, setPosterUrl] = useState('');
  const [rendering, setRendering] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [downloadingHtml, setDownloadingHtml] = useState(false);

  const shareUrl = sharePath ? `${window.location.origin}${sharePath}` : '';
  const effectiveCode = shareCode || card?.code || '';

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setRendering(true);
    renderCoverPoster({ card, shareUrl, shareCode: effectiveCode, includeQr })
      .then((dataUrl) => {
        if (!cancelled) setPosterUrl(dataUrl);
      })
      .catch((err) => {
        console.error('Poster render failed:', err);
      })
      .finally(() => {
        if (!cancelled) setRendering(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, card, shareUrl, effectiveCode, includeQr]);

  if (!open) return null;

  const handleCopy = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = async () => {
    if (!effectiveCode) return;
    await navigator.clipboard.writeText(effectiveCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadPoster = () => {
    if (!posterUrl) return;
    const a = document.createElement('a');
    a.href = posterUrl;
    a.download = `${card.title || 'letters-through-time'}-cover.png`;
    a.click();
  };

  const handleDownloadHtml = async () => {
    setDownloadingHtml(true);
    try {
      const html = await exportStandaloneHtml(card);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${card.title || 'letters-through-time'}.html`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingHtml(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card share-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="关闭">
          <X size={18} />
        </button>

        <div className="share-grid">
          <div className="share-poster-col">
            <div className="poster-preview-frame">
              {rendering && <div className="poster-loading">正在合成封面分享图…</div>}
              {posterUrl && <img src={posterUrl} alt="贺卡封面分享图预览" />}
            </div>
            <div className="poster-mode-toggle">
              <button
                type="button"
                className={includeQr ? 'is-active' : ''}
                onClick={() => setIncludeQr(true)}
              >
                <QrCode size={14} /> 带扫码海报图
              </button>
              <button
                type="button"
                className={!includeQr ? 'is-active' : ''}
                onClick={() => setIncludeQr(false)}
              >
                <ImageIcon size={14} /> 纯净封面图
              </button>
            </div>
          </div>

          <div className="share-actions-col">
            <span className="modal-kicker">礼匣已封存</span>
            <h3>把这份光影心意寄出去</h3>
            <p className="share-desc">
              好友可以在首页点击「拆开贺卡」输入专属口令，也可以扫描海报二维码、直接打开链接或离线 HTML 进入沉浸式拆封仪式。
            </p>

            {effectiveCode && (
              <div className="share-code-box">
                <span className="share-code-label">拆封口令 · 首页点击「拆开贺卡」输入即可开启</span>
                <div className="share-code-row">
                  <strong className="share-code-value">{effectiveCode}</strong>
                  <button type="button" className="btn-secondary" onClick={handleCopyCode}>
                    {copiedCode ? <Check size={15} /> : <Copy size={15} />}
                    <span>{copiedCode ? '已复制' : '复制口令'}</span>
                  </button>
                </div>
              </div>
            )}

            {shareUrl && (
              <div className="share-link-box">
                <input type="text" readOnly value={shareUrl} />
                <button type="button" className="btn-secondary" onClick={handleCopy}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? '已复制' : '复制链接'}</span>
                </button>
              </div>
            )}

            <div className="share-btn-stack">
              <button type="button" className="btn-primary full-width" onClick={handleDownloadPoster} disabled={!posterUrl}>
                <Download size={16} /> 下载贺卡封面图片（PNG）
              </button>

              {sharePath && (
                <a className="btn-secondary full-width" href={sharePath} target="_blank" rel="noreferrer">
                  <ExternalLink size={16} /> 在新窗口体验收件人拆封
                </a>
              )}

              <button
                type="button"
                className="btn-ghost full-width"
                onClick={handleDownloadHtml}
                disabled={downloadingHtml}
              >
                <FileCode2 size={16} />
                <span>{downloadingHtml ? '正在打包离线 3D 文件…' : '下载单文件离线 3D 贺卡 (.html)'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
