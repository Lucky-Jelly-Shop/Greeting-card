import { useEffect, useRef, useState } from 'react';
import { Sparkles, Gift, Wand2, Layers, ImageDown, ArrowRight } from 'lucide-react';
import AmbientCanvas from '../components/AmbientCanvas';
import OpenCardModal from '../components/OpenCardModal';
import { withBase } from '../utils/cardHtml';

export default function LandingPage({ theme, onChangeTheme, navigate, presets }) {
  const [openCardModal, setOpenCardModal] = useState(false);
  const prevThemeRef = useRef(theme);
  const [isSwitching, setIsSwitching] = useState(false);
  const isNewYear = theme === 'newyear';

  useEffect(() => {
    if (prevThemeRef.current === theme) return undefined;
    prevThemeRef.current = theme;
    setIsSwitching(true);
    const timer = setTimeout(() => setIsSwitching(false), 780);
    return () => clearTimeout(timer);
  }, [theme]);

  const fallbackChristmas = {
    id: 'christmas-hearth',
    theme: 'christmas',
    title: '林间暖窗',
    url: withBase('/presets/christmas-hearth.png'),
  };
  const fallbackNewYear = {
    id: 'newyear-aurora',
    theme: 'newyear',
    title: '极光烟火',
    url: withBase('/presets/newyear-aurora.png'),
  };
  const covers = presets?.covers || [];
  const christmasRaw = covers.find((c) => c.theme === 'christmas') || fallbackChristmas;
  const newyearRaw = covers.find((c) => c.theme === 'newyear') || fallbackNewYear;
  const christmasCover = { ...christmasRaw, url: withBase(christmasRaw.url) };
  const newyearCover = { ...newyearRaw, url: withBase(newyearRaw.url) };
  const showcaseCards = [
    { ...christmasCover, theme: 'christmas', badge: '丝带礼匣 · 点击体验' },
    { ...newyearCover, theme: 'newyear', badge: '星幕启封 · 点击体验' },
  ];

  return (
    <div className={`app-shell theme-${theme}`}>
      <AmbientCanvas theme={theme} />

      <header className="top-nav">
        <div className="brand-lockup" onClick={() => navigate('/')}>
          <span className="brand-mark">
            <Sparkles size={16} />
          </span>
          <div>
            <strong>岁 笺 集</strong>
            <small>Letters Through Time</small>
          </div>
        </div>

        <div className="nav-actions">
          <div className="theme-switcher" role="group" aria-label="切换节日氛围">
            <button
              type="button"
              className={theme === 'christmas' ? 'is-active' : ''}
              onClick={() => onChangeTheme('christmas')}
            >
              圣诞暖夜
            </button>
            <button
              type="button"
              className={theme === 'newyear' ? 'is-active' : ''}
              onClick={() => onChangeTheme('newyear')}
            >
              元旦星幕
            </button>
          </div>
          <button type="button" className="btn-primary" onClick={() => navigate(`/studio?theme=${theme}`)}>
            制作贺卡 <ArrowRight size={15} />
          </button>
        </div>
      </header>

      <main className="hero-grid">
        <section className="hero-copy">
          <span className="hero-pill">
            {isNewYear ? '元旦 · 星幕启封版' : '圣诞 · 丝带礼匣版'}
          </span>
          <h1 className="hero-title">
            {isNewYear ? (
              <>
                把新年的第一束微光，
                <br />
                装进会发光的 3D 贺卡
              </>
            ) : (
              <>
                把冬夜的一点暖意，
                <br />
                叠进会发光的丝带礼匣
              </>
            )}
          </h1>
          <p className="hero-subtitle">
            告别千篇一律的信封模板。选一张油画或 AI 生成你的专属封面，在夹层里藏好八音盒旋律、心意兑换券与悄悄话，最后打包成一枚带二维码的贺卡封面图寄给 TA。
          </p>

          <div className="hero-cta-row">
            <button type="button" className="btn-primary btn-lg" onClick={() => navigate(`/studio?theme=${theme}`)}>
              <Wand2 size={18} /> 开始制作贺卡
            </button>
            <button
              type="button"
              className="btn-secondary btn-lg"
              onClick={() => setOpenCardModal(true)}
            >
              <Gift size={17} /> 拆开贺卡
            </button>
          </div>

          <div className="hero-highlights">
            <div className="highlight-item">
              <Layers size={16} />
              <div>
                <strong>真 3D 烫金与油画肌理</strong>
                <span>WebGL 实时反光、开合与翻面</span>
              </div>
            </div>
            <div className="highlight-item">
              <Gift size={16} />
              <div>
                <strong>可往里面塞心意彩蛋</strong>
                <span>八音盒 · 心意券 · 悄悄话 · 藏起来的瞬间</span>
              </div>
            </div>
            <div className="highlight-item">
              <ImageDown size={16} />
              <div>
                <strong>输出贺卡封面分享图</strong>
                <span>支持自带 Key 或平台 AI 生图，一键导出海报</span>
              </div>
            </div>
          </div>
        </section>

        <section className="hero-showcase" aria-label="贺卡预览展示">
          <div className="showcase-pedestal">
            {showcaseCards.map((card) => {
              const isFront = card.theme === theme;
              const className = [
                'showcase-card',
                isFront ? 'is-front' : 'is-back',
                isSwitching ? (isFront ? 'is-promoting' : 'is-demoting') : '',
              ]
                .filter(Boolean)
                .join(' ');
              const handleActivate = () => {
                if (isFront) {
                  navigate(`/demo/${card.theme}`);
                } else {
                  onChangeTheme(card.theme);
                }
              };

              return (
                <div
                  key={card.theme}
                  className={className}
                  onClick={handleActivate}
                  role="button"
                  tabIndex={0}
                  aria-label={isFront ? `体验 ${card.title} 3D 贺卡` : `切换到 ${card.title}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (e.key === ' ') e.preventDefault();
                      handleActivate();
                    }
                  }}
                  onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget && isFront && isSwitching) {
                      setIsSwitching(false);
                    }
                  }}
                >
                  <img src={card.url} alt={card.title} draggable="false" />
                  <div className="showcase-card-gloss" />
                  <div className="showcase-tag">
                    <span>{card.badge}</span>
                    <strong>{card.title}</strong>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <OpenCardModal
        open={openCardModal}
        onClose={() => setOpenCardModal(false)}
        navigate={navigate}
      />
    </div>
  );
}
