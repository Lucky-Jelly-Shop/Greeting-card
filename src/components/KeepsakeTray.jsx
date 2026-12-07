import { useState } from 'react';
import { Volume2, VolumeX, Ticket, MessageSquareHeart, Image as ImageIcon, X, Sparkles, Check } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export default function KeepsakeTray({
  card,
  musicPlaying,
  onToggleMusic,
  mode = 'recipient',
  onUpdateKeepsake,
}) {
  const keepsakes = card.keepsakes || {};
  const [activeModal, setActiveModal] = useState(null); // 'coupon' | 'note' | 'photo' | null
  const [couponClaimed, setCouponClaimed] = useState(false);

  const isStudio = mode === 'studio';
  const hasMusic = keepsakes.musicTrack && keepsakes.musicTrack !== 'none';
  const hasCoupon = Boolean(keepsakes.coupon?.title);
  const hasNote = Boolean(keepsakes.secretNote?.trim());
  const hasPhoto = Boolean(keepsakes.memoryPhoto);

  if (!isStudio && !hasMusic && !hasCoupon && !hasNote && !hasPhoto) {
    return null;
  }

  const handleClaimCoupon = () => {
    setCouponClaimed(true);
    soundEngine.playSparkleBurst();
  };

  return (
    <>
      <div className="keepsake-tray" role="region" aria-label="贺卡里藏着的心意彩蛋">
        <span className="keepsake-tray-label">礼匣夹层彩蛋</span>
        <div className="keepsake-buttons">
          {hasMusic && (
            <button
              type="button"
              className={`keepsake-pill ${musicPlaying ? 'is-active' : ''}`}
              onClick={onToggleMusic}
            >
              {musicPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{musicPlaying ? '八音盒演奏中' : '播放八音盒'}</span>
            </button>
          )}
          {(isStudio || hasCoupon) && (
            <button type="button" className="keepsake-pill" onClick={() => setActiveModal('coupon')}>
              <Ticket size={15} />
              <span>{isStudio ? '写一张心意券' : couponClaimed ? '心意券已收下' : '拆一张心意券'}</span>
            </button>
          )}
          {(isStudio || hasNote) && (
            <button type="button" className="keepsake-pill" onClick={() => setActiveModal('note')}>
              <MessageSquareHeart size={15} />
              <span>{isStudio ? '做一颗悄悄话胶囊' : '悄悄话胶囊'}</span>
            </button>
          )}
          {hasPhoto && (
            <button type="button" className="keepsake-pill" onClick={() => setActiveModal('photo')}>
              <ImageIcon size={15} />
              <span>藏起来的瞬间</span>
            </button>
          )}
        </div>
      </div>

      {activeModal && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal-card keepsake-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setActiveModal(null)} aria-label="关闭">
              <X size={18} />
            </button>

            {activeModal === 'coupon' && isStudio && (
              <div className="keepsake-editor-form">
                <div className="modal-header">
                  <span className="modal-kicker">礼匣夹层彩蛋</span>
                  <h3>写一张心意券</h3>
                </div>
                <div className="field-group">
                  <label htmlFor="tray-coupon-title">券名（留空则不附带）</label>
                  <input
                    id="tray-coupon-title"
                    type="text"
                    value={keepsakes.coupon?.title || ''}
                    onChange={(e) =>
                      onUpdateKeepsake?.({
                        coupon: { ...keepsakes.coupon, title: e.target.value },
                      })
                    }
                    placeholder="例如：冬日热可可兑换券"
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="tray-coupon-badge">标签 / 有效期</label>
                  <input
                    id="tray-coupon-badge"
                    type="text"
                    value={keepsakes.coupon?.badge || ''}
                    onChange={(e) =>
                      onUpdateKeepsake?.({
                        coupon: { ...keepsakes.coupon, badge: e.target.value },
                      })
                    }
                    placeholder="例如：有效期：整个冬天"
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="tray-coupon-detail">兑换说明</label>
                  <textarea
                    id="tray-coupon-detail"
                    rows={3}
                    value={keepsakes.coupon?.detail || ''}
                    onChange={(e) =>
                      onUpdateKeepsake?.({
                        coupon: { ...keepsakes.coupon, detail: e.target.value },
                      })
                    }
                    placeholder="例如：随时有效，由我买单"
                  />
                </div>
                <div className="keepsake-editor-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      onUpdateKeepsake?.({
                        coupon: { title: '', detail: '', badge: '' },
                      });
                      setActiveModal(null);
                    }}
                  >
                    清空不附带
                  </button>
                  <button type="button" className="btn-primary" onClick={() => setActiveModal(null)}>
                    完成
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'coupon' && !isStudio && (
              <div className="coupon-showcase">
                <div className="coupon-badge">
                  <Sparkles size={14} /> {keepsakes.coupon.badge || '专属兑现券'}
                </div>
                <h3>{keepsakes.coupon.title}</h3>
                <p className="coupon-detail">{keepsakes.coupon.detail}</p>
                <div className="coupon-divider" />
                <div className="coupon-footer">
                  <span>赠予：{card.recipientName || '亲爱的你'}</span>
                  <span>签署：{card.senderName || '送卡人'}</span>
                </div>
                <button
                  type="button"
                  className={`btn-primary full-width ${couponClaimed ? 'is-claimed' : ''}`}
                  onClick={handleClaimCoupon}
                  disabled={couponClaimed}
                >
                  {couponClaimed ? (
                    <>
                      <Check size={16} /> 已收下这份心意，截图即可兑现
                    </>
                  ) : (
                    '收下这份心意'
                  )}
                </button>
              </div>
            )}

            {activeModal === 'note' && isStudio && (
              <div className="keepsake-editor-form">
                <div className="modal-header">
                  <span className="modal-kicker">礼匣夹层彩蛋</span>
                  <h3>做一颗悄悄话胶囊</h3>
                </div>
                <div className="field-group">
                  <label htmlFor="tray-secret-note">私密留言内容（留空则不附带）</label>
                  <textarea
                    id="tray-secret-note"
                    rows={4}
                    value={keepsakes.secretNote || ''}
                    onChange={(e) => onUpdateKeepsake?.({ secretNote: e.target.value })}
                    placeholder="藏在彩蛋按钮里，只有拆开后才会看到的一句私密留言"
                  />
                </div>
                <div className="keepsake-editor-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      onUpdateKeepsake?.({ secretNote: '' });
                      setActiveModal(null);
                    }}
                  >
                    清空
                  </button>
                  <button type="button" className="btn-primary" onClick={() => setActiveModal(null)}>
                    装入胶囊
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'note' && !isStudio && (
              <div className="secret-note-showcase">
                <span className="note-kicker">只写给你的悄悄话</span>
                <blockquote className="note-quote">{keepsakes.secretNote}</blockquote>
                <p className="note-sign">—— {card.senderName || '一个挂念你的人'}</p>
              </div>
            )}

            {activeModal === 'photo' && (
              <div className="memory-photo-showcase">
                <span className="note-kicker">夹在贺卡里的珍藏瞬间</span>
                <div className="memory-glass-frame">
                  <img src={keepsakes.memoryPhoto} alt="珍藏瞬间" />
                </div>
                {keepsakes.memoryCaption && <p className="memory-caption">{keepsakes.memoryCaption}</p>}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
