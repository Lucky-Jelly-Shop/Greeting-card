import { useEffect, useState } from 'react';
import { RotateCcw, Sparkles, Share2, Wand2, Loader2 } from 'lucide-react';
import AmbientCanvas from '../components/AmbientCanvas';
import UnboxingStage from '../components/UnboxingStage';
import Card3DFrame from '../components/Card3DFrame';
import KeepsakeTray from '../components/KeepsakeTray';
import ShareModal from '../components/ShareModal';
import { soundEngine } from '../utils/soundEngine';
import { withBase } from '../utils/cardHtml';
import { DEMO_CARDS } from '../../server/data/presets.js';

function getStaticDemoCard(cardId) {
  const demo = DEMO_CARDS[cardId];
  if (!demo) return null;
  return {
    ...demo,
    image: withBase(demo.image),
    keepsakes: demo.keepsakes
      ? {
          ...demo.keepsakes,
          memoryPhoto: withBase(demo.keepsakes.memoryPhoto),
        }
      : undefined,
  };
}

export default function RecipientPage({ cardId, navigate }) {
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [opened, setOpened] = useState(false);
  const [unboxSeed, setUnboxSeed] = useState(1);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setOpened(false);

    fetch(`/api/cards/${encodeURIComponent(cardId)}`)
      .then((res) => {
        if (!res.ok) throw new Error('card fetch failed');
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        if (!data.ok || !data.card) {
          throw new Error(data.message || '找不到这张贺卡');
        }
        setCard(data.card);
      })
      .catch((err) => {
        if (cancelled) return;
        const staticDemo = getStaticDemoCard(cardId);
        if (staticDemo) {
          setCard(staticDemo);
        } else {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      soundEngine.stop();
    };
  }, [cardId]);

  const handleOpened = () => {
    setOpened(true);
    if (card?.keepsakes?.musicTrack && card.keepsakes.musicTrack !== 'none') {
      setMusicPlaying(soundEngine.playing);
    }
  };

  const handleToggleMusic = () => {
    const track = card?.keepsakes?.musicTrack;
    setMusicPlaying(soundEngine.toggle(track));
  };

  if (loading) {
    return (
      <div className="app-shell theme-christmas center-screen">
        <Loader2 size={28} className="spin" />
        <p>正在唤醒这份礼匣…</p>
      </div>
    );
  }

  if (error || !card) {
    return (
      <div className="app-shell theme-christmas center-screen">
        <h2>{error || '贺卡不存在'}</h2>
        <button type="button" className="btn-primary" onClick={() => navigate('/')}>
          回到岁笺集首页
        </button>
      </div>
    );
  }

  const theme = card.theme || 'christmas';

  return (
    <div className={`app-shell theme-${theme} recipient-shell`}>
      <AmbientCanvas theme={theme} />

      <header className="top-nav">
        <div className="brand-lockup" onClick={() => navigate('/')}>
          <span className="brand-mark">
            <Sparkles size={16} />
          </span>
          <div>
            <strong>岁 笺 集</strong>
            <small>{card.title || '3D 互动贺卡'}</small>
          </div>
        </div>

        <div className="nav-actions">
          {opened && (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                soundEngine.stop();
                setMusicPlaying(false);
                setOpened(false);
                setUnboxSeed((s) => s + 1);
              }}
            >
              <RotateCcw size={15} /> 重播拆封仪式
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={() => setShareOpen(true)}>
            <Share2 size={15} /> 导出封面图
          </button>
          <button type="button" className="btn-primary" onClick={() => navigate(`/studio?theme=${theme}`)}>
            <Wand2 size={15} /> 我也做一张
          </button>
        </div>
      </header>

      <main className="recipient-main">
        {!opened ? (
          <UnboxingStage key={`${card.id}-${unboxSeed}`} card={card} onOpened={handleOpened} />
        ) : (
          <div className="recipient-revealed">
            <div className="recipient-banner">
              <span>{card.recipientName ? `致 ${card.recipientName}` : '送给你的贺卡'}</span>
              {card.senderName && <small> · 来自 {card.senderName}</small>}
            </div>
            <Card3DFrame card={card} height="min(68vh, 620px)" />
            <KeepsakeTray card={card} musicPlaying={musicPlaying} onToggleMusic={handleToggleMusic} />
          </div>
        )}
      </main>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        card={card}
        sharePath={window.location.pathname}
        shareCode={card.code || (card.id && !card.id.startsWith('demo-') ? card.id : '')}
      />
    </div>
  );
}
