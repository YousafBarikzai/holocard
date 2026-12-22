import { useEffect } from 'react';
import { HashRouter, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useContacts, useIdentities, useReduceMotion } from './data/store';
import { dayKey, dueFollowUps } from './data/models';
import { Network } from './features/Network';
import { Tour } from './features/Tour';
import { Home } from './features/Home';
import { Start, Welcome } from './features/Start';
import { Studio } from './features/Studio';
import { Contacts, MyProfile, Plans, Received, Settings } from './features/Pages';
import { Showcase } from './features/Showcase';
import { Icon, ToastHost } from './ui/ui';

const TABS = [['/', 'Card', 'card'], ['/network', 'Network', 'code'], ['/studio', 'Studio', 'edit'], ['/contacts', 'Contacts', 'people'], ['/settings', 'Settings', 'settings']] as const;
function Shell() {
  const { pathname } = useLocation(), due = useContacts((s) => dueFollowUps(s.contacts).filter((x) => x.followUp.due <= dayKey()).length);
  return <div className="app"><main className="main" key={pathname}><Outlet /></main><nav className="tabs" aria-label="Main"><span className="wordmark">HoloCard</span>{TABS.map(([to, l, ic]) => <NavLink key={to} to={to} end><span style={{ position: 'relative', display: 'grid' }}><Icon n={ic} size={23} />{to === '/contacts' && due > 0 && <span className="badge"><span aria-hidden="true">{due}</span><span className="sr-only">{due} follow-ups due</span></span>}</span>{l}</NavLink>)}</nav></div>;
}
const NeedsCard = () => (useIdentities((s) => s.cards.length) ? <Outlet /> : <Navigate to="/" replace />);
/** Someone who only received cards still gets the full app around their contacts. */
const Front = () => (useIdentities((s) => s.cards.length) ? <Shell /> : <div className="app"><Welcome /></div>);

export default function App() {
  const reduce = useReduceMotion();
  useEffect(() => { document.documentElement.dataset.reduce = String(reduce); }, [reduce]);
  return <HashRouter><Routes>
    <Route element={<Front />}><Route path="/" element={<Home />} /></Route>
    <Route element={<Shell />}><Route path="/contacts" element={<Contacts />} /><Route path="/settings" element={<Settings />} /><Route element={<NeedsCard />}><Route path="/studio" element={<Studio />} /><Route path="/network" element={<Network />} /></Route></Route>
    <Route element={<NeedsCard />}><Route path="/profile" element={<div className="app"><MyProfile /></div>} /></Route>
    <Route path="/start" element={<div className="app"><Start /></div>} /><Route path="/c/:payload" element={<div className="app"><Received /></div>} /><Route path="/p/:payload" element={<div className="app"><Received presenting /></div>} /><Route path="/showcase" element={<Showcase />} /><Route path="/showcase/tour" element={<Tour />} /><Route path="/plans" element={<div className="app"><Plans /></div>} />
    {[['/mint', '/start'], ['/vault', '/contacts'], ['/me', '/settings'], ['/portfolio', '/profile']].map(([a, b]) => <Route key={a} path={a} element={<Navigate to={b} replace />} />)}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><ToastHost /></HashRouter>;
}
