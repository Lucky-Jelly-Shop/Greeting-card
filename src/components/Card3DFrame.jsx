import { useMemo } from 'react';
import { buildCardHtml } from '../utils/cardHtml';

export default function Card3DFrame({ card, className = '', height = '560px' }) {
  // Serialize structural properties so we rebuild cleanly when visual settings change
  const renderKey = useMemo(() => {
    return JSON.stringify({
      image: card.image,
      shape: card.shape,
      finish: card.finish,
      foil: card.foil,
      paper: card.paper,
      message: card.message,
      messageAt: card.messageAt,
      signature: card.signature,
      back: card.back,
      effects: card.effects,
      title: card.title,
    });
  }, [card]);

  const srcDoc = useMemo(() => {
    return buildCardHtml({
      card,
      origin: window.location.origin,
      hideHead: true,
    });
  }, [renderKey]);

  return (
    <div className={`card-3d-shell ${className}`} style={{ height }}>
      <iframe
        key={renderKey}
        title={card.title || '3D 互动贺卡'}
        srcDoc={srcDoc}
        className="card-3d-iframe"
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
}
