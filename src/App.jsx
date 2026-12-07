import { useCallback, useEffect, useState } from 'react';
import LandingPage from './pages/LandingPage';
import StudioPage from './pages/StudioPage';
import RecipientPage from './pages/RecipientPage';
import PaymentReturnPage from './pages/PaymentReturnPage';
import { BASE_PATH, withBase } from './utils/cardHtml';
import { THEMES, PRESET_COVERS, GREETING_PRESETS } from '../server/data/presets.js';

function getStaticPresets() {
  return {
    ok: true,
    themes: THEMES,
    covers: PRESET_COVERS.map((c) => ({ ...c, url: withBase(c.url) })),
    greetings: GREETING_PRESETS,
  };
}

function parseRoute() {
  let path = window.location.pathname;
  if (BASE_PATH && (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`))) {
    path = path.slice(BASE_PATH.length) || '/';
  }
  const search = new URLSearchParams(window.location.search);
  return { path, search };
}

export default function App() {
  const [route, setRoute] = useState(parseRoute);
  const [theme, setTheme] = useState(() => parseRoute().search.get('theme') || 'christmas');
  const [presets, setPresets] = useState(null);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    const onPop = () => setRoute(parseRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    fetch('/api/presets')
      .then((r) => {
        if (!r.ok) throw new Error('presets fetch failed');
        return r.json();
      })
      .then((data) => {
        if (data?.covers) {
          setPresets({
            ...data,
            covers: data.covers.map((c) => ({ ...c, url: withBase(c.url) })),
          });
        } else {
          setPresets(getStaticPresets());
        }
      })
      .catch(() => {
        setPresets(getStaticPresets());
      });
    fetch('/api/health')
      .then((r) => {
        if (!r.ok) throw new Error('health fetch failed');
        return r.json();
      })
      .then(setHealth)
      .catch(() => {});
  }, []);

  const navigate = useCallback((to) => {
    const normalizedTo = to.startsWith('/') ? to : `/${to}`;
    const targetUrl = `${BASE_PATH}${normalizedTo}`;
    window.history.pushState({}, '', targetUrl);
    const next = parseRoute();
    setRoute(next);
    const qTheme = next.search.get('theme');
    if (qTheme === 'christmas' || qTheme === 'newyear') {
      setTheme(qTheme);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (route.path.startsWith('/payment/return')) {
    return <PaymentReturnPage search={route.search} navigate={navigate} />;
  }

  if (route.path.startsWith('/studio')) {
    const initialTheme = route.search.get('theme') || theme;
    const alipayOrder = route.search.get('alipayOrder') || '';
    return (
      <StudioPage
        initialTheme={initialTheme}
        initialAlipayOrder={alipayOrder}
        navigate={navigate}
        presets={presets}
        health={health}
        onThemeChange={setTheme}
      />
    );
  }

  if (route.path.startsWith('/c/')) {
    const id = route.path.slice(3).split('/')[0];
    return <RecipientPage cardId={id} navigate={navigate} />;
  }

  if (route.path.startsWith('/demo/')) {
    const demoKey = route.path.slice(6).split('/')[0];
    const id = demoKey === 'newyear' ? 'demo-newyear' : 'demo-christmas';
    return <RecipientPage cardId={id} navigate={navigate} />;
  }

  return (
    <LandingPage
      theme={theme}
      onChangeTheme={setTheme}
      navigate={navigate}
      presets={presets}
    />
  );
}
