import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BrowserRouter, Link, Redirect, Route, Switch, useHistory, useLocation } from 'react-router-dom';
import english from './assets/i18n/en.json';
import chinese from './assets/i18n/zh-TW.json';
import { events, featured } from './data/events.js';
import { close, opening } from './lib/opening.js';
import { wearSkin } from './lib/skin.js';
import { withTransition } from './lib/viewTransition.js';
import Home from './pages/Home.jsx';
import DragonTiger from './pages/DragonTiger.jsx';
import Work from './pages/Work.jsx';
import About from './pages/About.jsx';

const resume = import.meta.env.BASE_URL + 'Jack-Liu-Resume.pdf';

function preference(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}

function Site() {
  const [language, setLanguage] = useState(() => (preference('lang', 'en') === 'zh-TW' ? 'zh-TW' : 'en'));
  const [active, setActive] = useState(featured);
  const { pathname } = useLocation();
  const history = useHistory();
  const copy = language === 'en' ? english : chinese;
  const page = events.find((event) => event.path === pathname.replace(/\/$/, ''));

  useLayoutEffect(() => { if (page) setActive(page); }, [page]);
  useLayoutEffect(() => { wearSkin(page || active); }, [page, active]);
  useLayoutEffect(() => { if (pathname !== '/' && opening()) close(); }, []); // Only the home page plays the opening to the end.
  const main = useRef(null);
  const from = useRef(pathname);
  useLayoutEffect(() => {
    if (from.current !== pathname) main.current.focus({ preventScroll: true }); // The clicked link is gone, so hand focus to the new page.
    from.current = pathname;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = page ? `${page.name[language]} | Jack Liu` : copy.meta.title;
    try { localStorage.setItem('lang', language); } catch { /* storage is optional */ }
  }, [language, page, copy]);

  // Plain left-clicks travel through a shared-element transition; modified clicks stay native.
  const go = (to) => (event) => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (to !== pathname) withTransition(() => history.push(to));
  };

  return <>
    <a className="skip" href="#main">{copy.skip}</a>
    <header className="bar">
      <Link className="who" to="/" onClick={go('/')}>Jack Liu</Link>
      <nav aria-label={copy.nav.label}>
        <Link to="/" onClick={go('/')} aria-current={pathname === '/' ? 'page' : undefined}>{copy.nav.work}</Link>
        <Link to="/about" onClick={go('/about')} aria-current={pathname === '/about' ? 'page' : undefined}>{copy.nav.about}</Link>
        <a href={resume}>{copy.nav.resume}</a>
        <button type="button" onClick={() => withTransition(() => setLanguage(language === 'en' ? 'zh-TW' : 'en'))} aria-label={copy.language.label}>{copy.language.short}</button>
      </nav>
    </header>
    <main id="main" tabIndex={-1} ref={main}>
      <Switch>
        <Route exact path="/"><Home copy={copy.home} language={language} active={active} setActive={setActive} go={go} /></Route>
        {page && <Route path={page.path}>{page.playable
          ? <DragonTiger copy={copy.work} language={language} event={page} go={go} />
          : <Work key={page.id} copy={copy.work} language={language} event={page} go={go} />}</Route>}
        <Route exact path="/about"><About copy={copy} resume={resume} /></Route>
        <Redirect from="/contact" to="/about" />
        <Redirect to="/" />
      </Switch>
    </main>
  </>;
}

export default function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}><Site /></BrowserRouter>;
}
