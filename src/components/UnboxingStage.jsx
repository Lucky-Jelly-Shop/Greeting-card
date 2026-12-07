import { useEffect, useRef, useState } from 'react';
import { Sparkles, Gift, Compass, Snowflake, ScrollText, Flame } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export const UNBOXING_STYLES = [
  {
    id: 'ribbon-box',
    name: '丝带礼匣',
    tag: '深松绿 · 绯红缎带',
    description: '拉动缎带结，揭开丝绒盒盖与金属吊牌',
  },
  {
    id: 'star-clasp',
    name: '星幕启封',
    tag: '午夜星蓝 · 鎏金星锁',
    description: '轻触或长按星锁蓄力，推开双扇光门',
  },
  {
    id: 'snow-globe',
    name: '琉璃雪境',
    tag: '冰晶琉璃 · 复古黄铜座',
    description: '轻摇晶莹雪球穹顶，唤醒飘雪与暖金微光',
  },
  {
    id: 'silk-scroll',
    name: '锦轴展卷',
    tag: '黛青织锦 · 鎏金卷轴',
    description: '解开玉金盘扣，向两侧展开烫金织锦卷轴',
  },
  {
    id: 'lantern-box',
    name: '暖灯纸盒',
    tag: '暖琥珀光 · 宣纸窗格',
    description: '轻拉垂穗灯绳，点亮冬夜镂空窗棂灯匣',
  },
];

export function getUnboxingStyleMeta(id) {
  return UNBOXING_STYLES.find((item) => item.id === id) || UNBOXING_STYLES[0];
}

export default function UnboxingStage({ card, onOpened }) {
  const mode = card.packaging || (card.theme === 'newyear' ? 'star-clasp' : 'ribbon-box');
  const [stage, setStage] = useState('sealed'); // 'sealed' | 'opening' | 'opened'
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef(null);
  const musicTimerRef = useRef(null);
  const openTimerRef = useRef(null);

  useEffect(() => {
    setStage('sealed');
    setHoldProgress(0);
    return () => {
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
      if (musicTimerRef.current) clearTimeout(musicTimerRef.current);
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
    };
  }, [card.id, mode]);

  const triggerOpen = () => {
    if (stage !== 'sealed') return;
    setStage('opening');
    soundEngine.playSparkleBurst();
    if (card.keepsakes?.musicTrack && card.keepsakes.musicTrack !== 'none') {
      musicTimerRef.current = setTimeout(() => {
        soundEngine.start(card.keepsakes.musicTrack);
      }, 450);
    }
    openTimerRef.current = setTimeout(() => {
      setStage('opened');
      onOpened?.();
    }, 980);
  };

  const startHold = () => {
    if (stage !== 'sealed') return;
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    const started = Date.now();
    holdTimerRef.current = setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - started) / 680) * 100));
      setHoldProgress(pct);
      if (pct >= 100) {
        clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
        triggerOpen();
      }
    }, 24);
  };

  const stopHold = () => {
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (stage === 'sealed') {
      setHoldProgress(0);
    }
  };

  const recipientLabel = card.recipientName ? `致 ${card.recipientName}` : '一份等待拆封的微光';
  const senderLabel = card.senderName ? `来自 ${card.senderName}` : '岁 笺 集 · Letters Through Time';

  if (mode === 'star-clasp') {
    return (
      <div className={`unbox-stage unbox-star ${stage}`}>
        <div className="star-box-frame">
          <div className="star-door star-door-left">
            <div className="door-filigree" />
          </div>
          <div className="star-door star-door-right">
            <div className="door-filigree" />
          </div>

          <div className="star-center-content">
            <span className="unbox-kicker">
              <Compass size={14} /> 星幕启封 · NEW YEAR
            </span>
            <h2 className="unbox-recipient">{recipientLabel}</h2>
            <p className="unbox-sender">{senderLabel}</p>

            <button
              type="button"
              className="star-clasp-btn"
              onMouseDown={startHold}
              onMouseUp={stopHold}
              onMouseLeave={stopHold}
              onTouchStart={startHold}
              onTouchEnd={stopHold}
              onClick={triggerOpen}
              aria-label="点击或长按星锁启封贺卡"
            >
              <svg className="star-progress-ring" viewBox="0 0 120 120">
                <circle className="ring-track" cx="60" cy="60" r="54" />
                <circle
                  className="ring-fill"
                  cx="60"
                  cy="60"
                  r="54"
                  style={{
                    strokeDasharray: 339.29,
                    strokeDashoffset: 339.29 * (1 - holdProgress / 100),
                  }}
                />
              </svg>
              <span className="star-medallion">
                <Sparkles size={26} />
              </span>
            </button>
            <p className="unbox-hint">轻触或长按星锁，点亮并开启这份新年星幕</p>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'snow-globe') {
    return (
      <div className={`unbox-stage unbox-globe ${stage}`}>
        <div className="snow-globe-wrap">
          <div
            className="globe-dome"
            onClick={triggerOpen}
            role="button"
            tabIndex={0}
            aria-label="轻摇琉璃雪球并唤醒礼匣"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                if (e.key === ' ') e.preventDefault();
                triggerOpen();
              }
            }}
          >
            <div className="globe-glass-highlight" />
            <div className="globe-core-glow" />
            <div className="globe-snow-field" aria-hidden="true">
              <span className="globe-flake flake-1" />
              <span className="globe-flake flake-2" />
              <span className="globe-flake flake-3" />
              <span className="globe-flake flake-4" />
              <span className="globe-flake flake-5" />
              <span className="globe-flake flake-6" />
            </div>
            <div className="globe-silhouette">
              <Snowflake size={38} strokeWidth={1.5} />
            </div>
          </div>

          <div className="globe-base">
            <span className="unbox-kicker">
              <Snowflake size={13} /> 琉璃雪境 · SNOW GLOBE
            </span>
            <h2 className="unbox-recipient">{recipientLabel}</h2>
            <p className="unbox-sender">{senderLabel}</p>
            <button type="button" className="globe-shake-btn" onClick={triggerOpen}>
              轻摇琉璃 · 唤醒礼匣
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'silk-scroll') {
    return (
      <div className={`unbox-stage unbox-scroll ${stage}`}>
        <div className="silk-scroll-wrap">
          <div className="scroll-roller scroll-roller-top">
            <span className="roller-cap roller-cap-left" />
            <span className="roller-rod" />
            <span className="roller-cap roller-cap-right" />
          </div>

          <div className="scroll-body">
            <div className="scroll-border-frame">
              <span className="unbox-kicker">
                <ScrollText size={13} /> 锦轴展卷 · SILK SCROLL
              </span>
              <h2 className="unbox-recipient">{recipientLabel}</h2>
              <p className="unbox-sender">{senderLabel}</p>

              <button type="button" className="scroll-clasp-btn" onClick={triggerOpen}>
                <span className="scroll-knot-emblem">
                  <Sparkles size={16} />
                </span>
                <span>解扣展卷 · 展开岁笺</span>
              </button>
              <p className="unbox-hint">轻触玉金盘扣，舒展卷轴内的祝福</p>
            </div>
          </div>

          <div className="scroll-roller scroll-roller-bottom">
            <span className="roller-cap roller-cap-left" />
            <span className="roller-rod" />
            <span className="roller-cap roller-cap-right" />
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'lantern-box') {
    return (
      <div className={`unbox-stage unbox-lantern ${stage}`}>
        <div className="lantern-box-wrap">
          <div className="lantern-cap lantern-cap-top" />
          <div className="lantern-body">
            <div className="lantern-lattice" aria-hidden="true" />
            <div className="lantern-core-glow" aria-hidden="true" />
            <div className="lantern-content">
              <span className="unbox-kicker">
                <Flame size={13} /> 暖灯纸盒 · LANTERN BOX
              </span>
              <h2 className="unbox-recipient">{recipientLabel}</h2>
              <p className="unbox-sender">{senderLabel}</p>
            </div>
          </div>
          <div className="lantern-cap lantern-cap-bottom" />

          <button type="button" className="lantern-pull-cord" onClick={triggerOpen}>
            <span className="cord-line" aria-hidden="true" />
            <span className="cord-bead" aria-hidden="true" />
            <span className="cord-tassel">轻拉灯绳 · 点亮礼匣</span>
          </button>
        </div>
      </div>
    );
  }

  // Default: ribbon-box (丝带礼匣)
  return (
    <div className={`unbox-stage unbox-ribbon ${stage}`}>
      <div className="ribbon-gift-box">
        <div className="ribbon-lid">
          <div className="ribbon-band-v" />
          <div className="ribbon-band-h" />
          <div className="ribbon-bow">
            <span className="bow-loop bow-left" />
            <span className="bow-loop bow-right" />
            <span className="bow-knot" />
          </div>
        </div>

        <div className="ribbon-box-body">
          <div className="metallic-hangtag">
            <span className="tag-hole" />
            <span className="tag-kicker">
              <Gift size={13} /> 丝带礼匣
            </span>
            <h2 className="unbox-recipient">{recipientLabel}</h2>
            <p className="unbox-sender">{senderLabel}</p>
          </div>

          <button type="button" className="ribbon-pull-btn" onClick={triggerOpen}>
            <span>拉动丝带 · 解开礼匣</span>
          </button>
        </div>
      </div>
    </div>
  );
}
