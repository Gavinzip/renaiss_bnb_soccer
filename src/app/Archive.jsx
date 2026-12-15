import { lazy, Suspense, useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { I18nProvider } from './i18n/I18nProvider';
import { useCampaignCopy } from './i18n/useCampaignCopy';
import { Magnet } from './components/Magnet';
import { HomeRoom } from './components/control-room/HomeRoom';
import { WinnersRoom } from './components/control-room/WinnersRoom';
import { LanguageSwitch, ViewMenu } from './components/control-room/ArchiveNav';
import { roundDefinitions } from './data/worldCupCampaign';
import { media, results } from '../archive';

import { matches } from './data/archivedFixtures.json';
const ArchiveMatches = lazy(() => import('./ArchiveMatches'));

const views = ['home', 'schedule', 'vote', 'winners'].map(id => ({ id }));
const rounds = roundDefinitions.filter(round => results.roundSnapshots.some(item => item.roundId === round.id));
const currentView = () => views.find(item => '#' + item.id === location.hash)?.id ?? 'home';

function Archive() {
  const { t, roundLabel } = useCampaignCopy();
  const [view, setView] = useState(currentView);
  const [round, setRound] = useState(rounds.at(-1).id);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function navigate() {
      setView(currentView());
      setOpen(false);
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  function select(next) {
    setOpen(false);
    location.hash = next;
    window.scrollTo(0, 0);
  }
  return (
    <main className="control-room" data-view={view}>
      <header className={open ? 'control-header is-mobile-nav-open' : 'control-header'}>
        <Magnet as="button" className="brand-lockup" type="button" onClick={() => select('home')}>
          <img src={media('football/src/app/assets/renaiss-logo-mark.webp')} alt="" />
          <span><strong>{t('brand.name')}</strong><small>{t('brand.product')}</small></span>
        </Magnet>
        <button className="mobile-nav-toggle" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={18} /> : <Menu size={18} />}<span>{t('nav.' + view)}</span>
        </button>
        <ViewMenu id="control-view-menu" activeViewId={view} views={views} t={t} onSelectView={select} />
        <LanguageSwitch />
      </header>
      <section className={view === 'home' ? 'room-shell is-home' : 'room-shell'} id="top">
        {view === 'home' ? (
          <HomeRoom activeRound={rounds.at(-1)} matches={matches} rounds={rounds} onSelectView={select} />
        ) : view === 'schedule' || view === 'vote' ? (
          <Suspense fallback={<p role="status">{t('common.loadingCampaign')}</p>}>
            <ArchiveMatches view={view} rounds={rounds} />
          </Suspense>
        ) : (
          <WinnersRoom activeRoundId={round} rounds={rounds} matches={matches} winnerRevealData={results}>
            <nav className="archive-rounds" aria-label={t('common.round')}>
              {rounds.map(item => (
                <button key={item.id} type="button" aria-pressed={round === item.id} onClick={() => setRound(item.id)}>
                  {roundLabel(item)}
                </button>
              ))}
            </nav>
          </WinnersRoom>
        )}
      </section>
    </main>
  );
}

export default function App() {
  return <I18nProvider><Archive /></I18nProvider>;
}
