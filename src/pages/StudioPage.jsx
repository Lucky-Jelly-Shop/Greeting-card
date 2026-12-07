import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Image as ImageIcon,
  Palette,
  Gift,
  Send,
  Upload,
  Wand2,
  Play,
  Square,
  RotateCcw,
  Eye,
  Loader2,
  PackageOpen,
} from 'lucide-react';
import AmbientCanvas from '../components/AmbientCanvas';
import Card3DFrame from '../components/Card3DFrame';
import UnboxingStage, { UNBOXING_STYLES, getUnboxingStyleMeta } from '../components/UnboxingStage';
import KeepsakeTray from '../components/KeepsakeTray';
import AiImageModal from '../components/AiImageModal';
import ShareModal from '../components/ShareModal';
import { MUSIC_TRACK_LIST, soundEngine } from '../utils/soundEngine';
import { withBase } from '../utils/cardHtml';

const DEFAULT_CARDS = {
  christmas: {
    theme: 'christmas',
    packaging: 'ribbon-box',
    recipientName: '远方的你',
    senderName: '你的朋友',
    title: '冬夜暖光 · 圣诞礼匣',
    image: withBase('/presets/christmas-hearth.png'),
    alt: '雪夜林间木屋温暖的烛光窗景插画',
    shape: 'portrait',
    finish: 'paint',
    foil: { colour: 'gold', on: 'none', amount: 0.14, border: true },
    paper: 'cream',
    message: 'Merry Christmas!\n愿窗外的雪落得安静，\n而你身边的灯火长明。\n圣诞快乐，永远被温柔接住。',
    signature: ['一份冬夜微光，来自', '你的朋友'],
    effects: { snow: true, sparkle: true },
    keepsakes: {
      musicTrack: 'christmas-carol',
      coupon: {
        title: '冬日热可可兑换券',
        detail: '凭此券可随时找我兑现一杯热拿铁 / 热可可，外加一次不限时的散步聊天。',
        badge: '有效期：整个冬天',
      },
      secretNote: '其实每年十二月听到风铃声，我第一个想到的人依然是你。',
      memoryPhoto: '',
      memoryCaption: '',
    },
  },
  newyear: {
    theme: 'newyear',
    packaging: 'star-clasp',
    recipientName: '亲爱的你',
    senderName: '你的朋友',
    title: '极光烟火 · 元旦星幕',
    image: withBase('/presets/newyear-aurora.png'),
    alt: '午夜雪山极光与金色烟火插画',
    shape: 'portrait',
    finish: 'foil',
    foil: { colour: 'gold', on: 'details', amount: 0.14, border: true },
    paper: 'midnight',
    message: '新年快乐！\n去岁千般皆如愿，\n今年万事定称心。\n愿你在新的日历里，自由且闪闪发光。',
    signature: ['新岁第一束微光，来自', '你的朋友'],
    effects: { shootingStars: true, sparkle: true },
    keepsakes: {
      musicTrack: 'newyear-prelude',
      coupon: {
        title: '新年第一顿大餐预约券',
        detail: '新的一年第一场相聚由我买单，地点随你挑，时间随你定。',
        badge: '2027 全年有效',
      },
      secretNote: '悄悄许一个愿：愿我们今年都能把喜欢的事做成，把想见的人见到。',
      memoryPhoto: '',
      memoryCaption: '',
    },
  },
};

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function StudioPage({
  initialTheme = 'christmas',
  initialAlipayOrder = '',
  navigate,
  presets,
  health,
  onThemeChange,
}) {
  const [card, setCard] = useState(() => structuredClone(DEFAULT_CARDS[initialTheme] || DEFAULT_CARDS.christmas));
  const [activeTab, setActiveTab] = useState('cover'); // 'cover' | 'material' | 'keepsakes' | 'package'
  const [previewMode, setPreviewMode] = useState('card'); // 'card' | 'unbox'
  const [unboxOpened, setUnboxOpened] = useState(false);
  const [unboxSeed, setUnboxSeed] = useState(1);
  const [aiModalOpen, setAiModalOpen] = useState(Boolean(initialAlipayOrder));
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [savedSharePath, setSavedSharePath] = useState('');
  const [savedShareCode, setSavedShareCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [musicPlaying, setMusicPlaying] = useState(false);

  useEffect(() => {
    onThemeChange?.(card.theme);
  }, [card.theme, onThemeChange]);

  useEffect(() => {
    return () => soundEngine.stop();
  }, []);

  const updateCard = (patch) => {
    setCard((prev) => ({ ...prev, ...patch }));
    setSavedSharePath('');
    setSavedShareCode('');
  };

  const updateFoil = (patch) => {
    setCard((prev) => ({ ...prev, foil: { ...prev.foil, ...patch } }));
    setSavedSharePath('');
    setSavedShareCode('');
  };

  const updateEffects = (key) => {
    setCard((prev) => ({
      ...prev,
      effects: { ...prev.effects, [key]: !prev.effects?.[key] },
    }));
    setSavedSharePath('');
    setSavedShareCode('');
  };

  const updateKeepsake = (patch) => {
    setCard((prev) => ({
      ...prev,
      keepsakes: { ...prev.keepsakes, ...patch },
    }));
    setSavedSharePath('');
    setSavedShareCode('');
  };

  const handleSwitchTheme = (nextTheme) => {
    const template = DEFAULT_CARDS[nextTheme];
    setCard((prev) => {
      const prevDefaultPackaging = DEFAULT_CARDS[prev.theme]?.packaging;
      const keepCustomPackaging = prev.packaging && prev.packaging !== prevDefaultPackaging;
      return {
        ...prev,
        theme: nextTheme,
        packaging: keepCustomPackaging ? prev.packaging : template.packaging,
        image: template.image,
        finish: template.finish,
        foil: { ...template.foil },
        paper: template.paper,
        effects: { ...template.effects },
        keepsakes: {
          ...prev.keepsakes,
          musicTrack: template.keepsakes.musicTrack,
        },
      };
    });
    setSavedSharePath('');
    setSavedShareCode('');
  };

  const handleSenderChange = (senderName) => {
    setCard((prev) => ({
      ...prev,
      senderName,
      signature: senderName ? ['一份心意，来自', senderName] : undefined,
    }));
    setSavedSharePath('');
    setSavedShareCode('');
  };

  const handleUploadCover = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    updateCard({ image: dataUrl, alt: file.name });
  };

  const handleUploadMemoryPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    updateKeepsake({ memoryPhoto: dataUrl });
  };

  const handleToggleMusic = () => {
    const track = card.keepsakes?.musicTrack;
    const playing = soundEngine.toggle(track);
    setMusicPlaying(playing);
  };

  const handleSaveAndShare = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const res = await fetch('/api/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(card),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || '保存失败');
      }
      setSavedSharePath(data.sharePath);
      setSavedShareCode(data.code || data.id || '');
      setShareModalOpen(true);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const covers = (presets?.covers || []).map((c) => ({ ...c, url: withBase(c.url) }));
  const greetings = presets?.greetings?.[card.theme] || [];
  const unboxingMeta = getUnboxingStyleMeta(card.packaging);

  return (
    <div className={`app-shell theme-${card.theme} studio-shell`}>
      <AmbientCanvas theme={card.theme} />

      <header className="top-nav studio-nav">
        <button type="button" className="btn-ghost" onClick={() => navigate('/')}>
          <ArrowLeft size={16} /> 返回首页
        </button>

        <div className="studio-title-badge">
          <Sparkles size={15} />
          <span>岁 笺 集 · 工作台 · {card.theme === 'newyear' ? '元旦星幕' : '圣诞礼匣'}</span>
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setPreviewMode(previewMode === 'card' ? 'unbox' : 'card');
              setUnboxOpened(false);
              setUnboxSeed((s) => s + 1);
            }}
          >
            <Eye size={15} />
            <span>{previewMode === 'card' ? '预览拆封仪式' : '回到 3D 贺卡'}</span>
          </button>
          <button type="button" className="btn-primary" onClick={handleSaveAndShare} disabled={saving}>
            {saving ? <Loader2 size={15} className="spin" /> : <Send size={15} />}
            <span>{saving ? '封存中…' : '封存并分享'}</span>
          </button>
        </div>
      </header>

      <main className="studio-layout">
        {/* Left: Live 3D Stage / Unboxing Preview */}
        <section className="studio-stage">
          <div className="stage-header-bar">
            <div className="segmented-tabs compact">
              <button
                type="button"
                className={previewMode === 'card' ? 'is-active' : ''}
                onClick={() => setPreviewMode('card')}
              >
                3D 贺卡实时质感
              </button>
              <button
                type="button"
                className={previewMode === 'unbox' ? 'is-active' : ''}
                onClick={() => {
                  setPreviewMode('unbox');
                  setUnboxOpened(false);
                  setUnboxSeed((s) => s + 1);
                }}
              >
                收件人拆封仪式
              </button>
            </div>
            {previewMode === 'unbox' && unboxOpened && (
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => {
                  setUnboxOpened(false);
                  setUnboxSeed((s) => s + 1);
                }}
              >
                <RotateCcw size={14} /> 重播拆封
              </button>
            )}
          </div>

          <div className="stage-viewport">
            {previewMode === 'card' || unboxOpened ? (
              <>
                <Card3DFrame card={card} height="560px" />
                <KeepsakeTray
                  card={card}
                  musicPlaying={musicPlaying}
                  onToggleMusic={handleToggleMusic}
                  mode={previewMode === 'card' ? 'studio' : 'recipient'}
                  onUpdateKeepsake={updateKeepsake}
                />
              </>
            ) : (
              <UnboxingStage
                key={`${card.packaging}-${unboxSeed}`}
                card={card}
                onOpened={() => {
                  setUnboxOpened(false);
                  setPreviewMode('card');
                  if (card.keepsakes?.musicTrack && card.keepsakes.musicTrack !== 'none') {
                    setMusicPlaying(soundEngine.playing);
                  }
                }}
              />
            )}
          </div>
        </section>

        {/* Right: Context-Separated Editor Panel */}
        <aside className="studio-panel">
          {previewMode === 'unbox' ? (
            <>
              <div className="unbox-panel-header">
                <div className="unbox-panel-title">
                  <PackageOpen size={17} />
                  <strong>拆封仪式配置</strong>
                </div>
                <p>独立于 3D 贺卡材质，定制收件人打开瞬间的仪式感</p>
              </div>

              <div className="editor-scroll">
                <div className="tab-pane">
                  <div className="field-group">
                    <label>拆封样式选择（无信封原创设计 · 点击左侧即时预览）</label>
                    <div className="unbox-style-grid">
                      {UNBOXING_STYLES.map((style) => {
                        const isSelected = card.packaging === style.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            className={`unbox-style-card ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => {
                              updateCard({ packaging: style.id });
                              setUnboxOpened(false);
                              setUnboxSeed((s) => s + 1);
                            }}
                          >
                            <span className={`unbox-style-swatch unbox-swatch-${style.id}`} aria-hidden="true" />
                            <div className="unbox-style-info">
                              <div className="unbox-style-head">
                                <strong>{style.name}</strong>
                                <span className="unbox-style-tag">{style.tag}</span>
                              </div>
                              <p>{style.description}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="section-divider">封口铭牌文案</div>

                  <div className="field-row">
                    <div className="field-group">
                      <label>收件人称呼</label>
                      <input
                        type="text"
                        value={card.recipientName || ''}
                        onChange={(e) => updateCard({ recipientName: e.target.value })}
                        placeholder="例如：远方的你"
                      />
                    </div>
                    <div className="field-group">
                      <label>你的署名</label>
                      <input
                        type="text"
                        value={card.senderName || ''}
                        onChange={(e) => handleSenderChange(e.target.value)}
                        placeholder="例如：你的朋友"
                      />
                    </div>
                  </div>

                  {saveError && <div className="inline-alert is-error">{saveError}</div>}

                  <div className="unbox-panel-actions">
                    <button
                      type="button"
                      className="btn-secondary full-width"
                      onClick={() => {
                        setUnboxOpened(false);
                        setUnboxSeed((s) => s + 1);
                      }}
                    >
                      <RotateCcw size={15} /> 重播拆封预览
                    </button>
                    <button
                      type="button"
                      className="btn-ghost full-width"
                      onClick={() => setPreviewMode('card')}
                    >
                      <Eye size={15} /> 回到 3D 贺卡实时质感
                    </button>
                    <button
                      type="button"
                      className="btn-primary btn-lg full-width"
                      onClick={handleSaveAndShare}
                      disabled={saving}
                    >
                      {saving ? <Loader2 size={17} className="spin" /> : <Send size={17} />}
                      <span>{saving ? '正在封存贺卡…' : '封存礼匣并分享'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="editor-tabs" role="tablist">
                <button
                  type="button"
                  className={activeTab === 'cover' ? 'is-active' : ''}
                  onClick={() => setActiveTab('cover')}
                >
                  <ImageIcon size={15} /> 主题封面
                </button>
                <button
                  type="button"
                  className={activeTab === 'material' ? 'is-active' : ''}
                  onClick={() => setActiveTab('material')}
                >
                  <Palette size={15} /> 材质动效
                </button>
                <button
                  type="button"
                  className={activeTab === 'keepsakes' ? 'is-active' : ''}
                  onClick={() => setActiveTab('keepsakes')}
                >
                  <Gift size={15} /> 祝福彩蛋
                </button>
                <button
                  type="button"
                  className={activeTab === 'package' ? 'is-active' : ''}
                  onClick={() => setActiveTab('package')}
                >
                  <Send size={15} /> 礼匣寄出
                </button>
              </div>

              <div className="editor-scroll">
                {activeTab === 'cover' && (
                  <div className="tab-pane">
                    <div className="field-group">
                      <label>节日预设主题</label>
                      <div className="theme-card-grid">
                        <button
                          type="button"
                          className={`choice-card ${card.theme === 'christmas' ? 'is-selected' : ''}`}
                          onClick={() => handleSwitchTheme('christmas')}
                        >
                          <strong>圣诞 · 冬夜暖炉</strong>
                          <span>雪花飘落 · 丝带礼匣</span>
                        </button>
                        <button
                          type="button"
                          className={`choice-card ${card.theme === 'newyear' ? 'is-selected' : ''}`}
                          onClick={() => handleSwitchTheme('newyear')}
                        >
                          <strong>元旦 · 新岁启光</strong>
                          <span>流星微光 · 星幕启封</span>
                        </button>
                      </div>
                    </div>

                    <div className="field-group">
                      <label>精选官方封面</label>
                      <div className="preset-cover-grid">
                        {covers.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className={`cover-thumb ${withBase(card.image) === item.url ? 'is-selected' : ''}`}
                            onClick={() =>
                              updateCard({
                                image: withBase(item.url),
                                alt: item.alt,
                                finish: item.recommendedFinish || card.finish,
                                paper: item.recommendedPaper || card.paper,
                              })
                            }
                          >
                            <img src={item.url} alt={item.title} />
                            <span>{item.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="cover-upload-actions">
                      <label className="btn-secondary upload-label">
                        <Upload size={15} /> 上传自己的图片
                        <input type="file" accept="image/*" hidden onChange={handleUploadCover} />
                      </label>
                      <button type="button" className="btn-primary" onClick={() => setAiModalOpen(true)}>
                        <Wand2 size={15} /> AI 绘制专属封面
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'material' && (
                  <div className="tab-pane">
                    <div className="field-group">
                      <label>卡片比例</label>
                      <div className="chip-row">
                        {[
                          { id: 'portrait', label: '竖版 5:7' },
                          { id: 'square', label: '方形 1:1' },
                          { id: 'landscape', label: '横版 7:5' },
                          { id: 'original', label: '原图比例' },
                        ].map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            className={`option-chip ${card.shape === s.id ? 'is-selected' : ''}`}
                            onClick={() => updateCard({ shape: s.id })}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="field-group">
                      <label>表面工艺（移动鼠标看 3D 光影变化）</label>
                      <div className="chip-row">
                        {[
                          { id: 'paint', label: '厚涂油画肌理' },
                          { id: 'foil', label: '金属烫金压印' },
                          { id: 'print', label: '哑光美术纸' },
                        ].map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            className={`option-chip ${card.finish === f.id ? 'is-selected' : ''}`}
                            onClick={() =>
                              updateCard({
                                finish: f.id,
                                foil: {
                                  ...card.foil,
                                  on: f.id === 'foil' ? 'details' : 'none',
                                },
                              })
                            }
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="field-group">
                      <label>烫金金属色 & 边框</label>
                      <div className="chip-row">
                        {[
                          { id: 'gold', label: '香槟金' },
                          { id: 'silver', label: '月光银' },
                          { id: 'rose', label: '玫瑰金' },
                          { id: 'copper', label: '古铜' },
                          { id: 'holo', label: '幻彩镭射' },
                        ].map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            className={`option-chip ${card.foil?.colour === c.id ? 'is-selected' : ''}`}
                            onClick={() => updateFoil({ colour: c.id })}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={Boolean(card.foil?.border)}
                          onChange={(e) => updateFoil({ border: e.target.checked })}
                        />
                        <span>压印双线烫金边框</span>
                      </label>
                    </div>

                    <div className="field-group">
                      <label>内页与卡背纸张</label>
                      <div className="chip-row">
                        {[
                          { id: 'cream', label: '暖米纸' },
                          { id: 'white', label: '纯白卡' },
                          { id: 'midnight', label: '午夜蓝' },
                          { id: 'sage', label: '鼠尾草绿' },
                          { id: 'blush', label: '浅绯粉' },
                        ].map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            className={`option-chip ${card.paper === p.id ? 'is-selected' : ''}`}
                            onClick={() => updateCard({ paper: p.id })}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="field-group">
                      <label>卡面 3D 粒子动效</label>
                      <div className="chip-row">
                        {[
                          { id: 'snow', label: '飘雪' },
                          { id: 'sparkle', label: '金箔星芒' },
                          { id: 'shootingStars', label: '夜空流星' },
                          { id: 'fireflies', label: '暖光萤火' },
                          { id: 'hearts', label: '飘浮爱心' },
                        ].map((ef) => (
                          <button
                            key={ef.id}
                            type="button"
                            className={`option-chip ${card.effects?.[ef.id] ? 'is-selected' : ''}`}
                            onClick={() => updateEffects(ef.id)}
                          >
                            {ef.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'keepsakes' && (
                  <div className="tab-pane">
                    <div className="field-row">
                      <div className="field-group">
                        <label>收件人称呼</label>
                        <input
                          type="text"
                          value={card.recipientName || ''}
                          onChange={(e) => updateCard({ recipientName: e.target.value })}
                          placeholder="例如：阿林"
                        />
                      </div>
                      <div className="field-group">
                        <label>你的署名</label>
                        <input
                          type="text"
                          value={card.senderName || ''}
                          onChange={(e) => handleSenderChange(e.target.value)}
                          placeholder="例如：小禾"
                        />
                      </div>
                    </div>

                    <div className="field-group">
                      <label>贺卡内页手写祝福（点击卡片即可展开阅读）</label>
                      <textarea
                        rows={4}
                        value={card.message || ''}
                        onChange={(e) => updateCard({ message: e.target.value })}
                        placeholder="写下想对 TA 说的话，换行会保留排版…"
                      />
                      {greetings.length > 0 && (
                        <div className="prompt-chips">
                          {greetings.map((text, idx) => (
                            <button
                              key={idx}
                              type="button"
                              className="prompt-chip"
                              onClick={() => updateCard({ message: text })}
                            >
                              帮我写 {idx + 1}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="section-divider">往礼匣夹层里塞点东西</div>

                    <div className="field-group">
                      <label>八音盒旋律</label>
                      <div className="music-select-row">
                        <select
                          value={card.keepsakes?.musicTrack || 'none'}
                          onChange={(e) => {
                            soundEngine.stop();
                            setMusicPlaying(false);
                            updateKeepsake({ musicTrack: e.target.value });
                          }}
                        >
                          {MUSIC_TRACK_LIST.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={handleToggleMusic}
                          disabled={!card.keepsakes?.musicTrack || card.keepsakes.musicTrack === 'none'}
                        >
                          {musicPlaying ? <Square size={14} /> : <Play size={14} />}
                          <span>{musicPlaying ? '停止' : '试听'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="field-group">
                      <label>心意兑换券（留空则不附带）</label>
                      <input
                        type="text"
                        value={card.keepsakes?.coupon?.title || ''}
                        onChange={(e) =>
                          updateKeepsake({
                            coupon: { ...card.keepsakes?.coupon, title: e.target.value },
                          })
                        }
                        placeholder="券名，如：冬日热可可兑换券"
                      />
                      <textarea
                        rows={2}
                        value={card.keepsakes?.coupon?.detail || ''}
                        onChange={(e) =>
                          updateKeepsake({
                            coupon: { ...card.keepsakes?.coupon, detail: e.target.value },
                          })
                        }
                        placeholder="兑换说明，如：随时有效，由我买单"
                      />
                    </div>

                    <div className="field-group">
                      <label>悄悄话胶囊</label>
                      <textarea
                        rows={2}
                        value={card.keepsakes?.secretNote || ''}
                        onChange={(e) => updateKeepsake({ secretNote: e.target.value })}
                        placeholder="藏在彩蛋按钮里，只有拆开后才会看到的一句私密留言"
                      />
                    </div>

                    <div className="field-group">
                      <label>藏起来的瞬间（附带一张隐藏照片）</label>
                      <div className="memory-upload-row">
                        <label className="btn-secondary upload-label">
                          <Upload size={14} /> {card.keepsakes?.memoryPhoto ? '更换照片' : '塞进一张照片'}
                          <input type="file" accept="image/*" hidden onChange={handleUploadMemoryPhoto} />
                        </label>
                        {card.keepsakes?.memoryPhoto && (
                          <button
                            type="button"
                            className="btn-ghost btn-sm"
                            onClick={() => updateKeepsake({ memoryPhoto: '', memoryCaption: '' })}
                          >
                            移除
                          </button>
                        )}
                      </div>
                      {card.keepsakes?.memoryPhoto && (
                        <input
                          type="text"
                          value={card.keepsakes?.memoryCaption || ''}
                          onChange={(e) => updateKeepsake({ memoryCaption: e.target.value })}
                          placeholder="给这张照片加一句图注…"
                        />
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'package' && (
                  <div className="tab-pane">
                    <div className="field-group">
                      <label>贺卡标题（用于海报与网页标题）</label>
                      <input
                        type="text"
                        value={card.title || ''}
                        onChange={(e) => updateCard({ title: e.target.value })}
                        placeholder="冬夜暖光 · 圣诞礼匣"
                      />
                    </div>

                    <div className="field-group">
                      <label>当前拆封仪式</label>
                      <div className="unbox-summary-card">
                        <span className={`unbox-style-swatch unbox-swatch-${unboxingMeta.id}`} aria-hidden="true" />
                        <div className="unbox-summary-copy">
                          <strong>{unboxingMeta.name}</strong>
                          <span>{unboxingMeta.description}</span>
                        </div>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => {
                            setPreviewMode('unbox');
                            setUnboxOpened(false);
                            setUnboxSeed((s) => s + 1);
                          }}
                        >
                          更换拆封样式
                        </button>
                      </div>
                    </div>

                    <div className="summary-box">
                      <h4>封存清单</h4>
                      <ul>
                        <li>封面：{card.finish === 'paint' ? '油画肌理' : card.finish === 'foil' ? '金属烫金' : '哑光精印'}</li>
                        <li>拆封仪式：{unboxingMeta.name}</li>
                        <li>
                          已塞入彩蛋：
                          {[
                            card.keepsakes?.musicTrack !== 'none' && '八音盒',
                            card.keepsakes?.coupon?.title && '心意券',
                            card.keepsakes?.secretNote && '悄悄话',
                            card.keepsakes?.memoryPhoto && '隐藏照片',
                          ]
                            .filter(Boolean)
                            .join(' · ') || '暂无（仅贺卡正文）'}
                        </li>
                      </ul>
                    </div>

                    {saveError && <div className="inline-alert is-error">{saveError}</div>}

                    <button
                      type="button"
                      className="btn-primary btn-lg full-width"
                      onClick={handleSaveAndShare}
                      disabled={saving}
                    >
                      {saving ? <Loader2 size={17} className="spin" /> : <Send size={17} />}
                      <span>{saving ? '正在封存贺卡…' : '封存礼匣并生成分享封面图'}</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </aside>
      </main>

      <AiImageModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        theme={card.theme}
        health={health}
        initialOrderId={initialAlipayOrder}
        onGenerated={(imageUrl) => updateCard({ image: imageUrl, alt: 'AI 绘制的节日贺卡封面' })}
      />

      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        card={card}
        sharePath={savedSharePath}
        shareCode={savedShareCode}
      />
    </div>
  );
}
