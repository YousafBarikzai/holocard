import { ReactNode, useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useMe, useReduceMotion } from './data/store';
import { useUI } from './data/ui-store';
import { TabBar, ToastHost } from './ui/ui';
import { MintReveal } from './reveal/MintReveal';
import { UnlockSequence } from './reveal/UnlockSequence';
import { MintFlow } from './features/MintFlow';
import { CardScreen } from './features/CardScreen';
import { Studio } from './features/Studio';
import { Vault } from './features/Vault';
import { Profile } from './features/Profile';
import { Received } from './features/Received';
import { Showcase } from './features/Showcase';
import { Portfolio } from './features/Portfolio';

const Guard = ({ children }: { children: ReactNode }) => (useMe((s) => s.card) ? <>{children}</> : <Navigate to="/mint" replace />);

function MyPortfolio() {
  const nav = useNavigate(); const card = useMe((s) => s.card);
  if (!card) return <Navigate to="/mint" replace />;
  return <><CardScreen /><Portfolio card={card} onClose={() => nav(-1)} /></>;
}

function Overlays() {
  const reveal = useUI((s) => s.reveal), unlock = useUI((s) => s.unlock), closeReveal = useUI((s) => s.closeReveal), closeUnlock = useUI((s) => s.closeUnlock);
  return (
    <>
      {reveal && <MintReveal card={reveal.card} cta={reveal.onDone ? 'Enter' : 'Done'} onDone={() => { const cb = reveal.onDone; closeReveal(); cb?.(); }} />}
      {unlock && <UnlockSequence origin={unlock.origin} onUnlocked={unlock.onUnlocked} onDone={closeUnlock} />}
      <ToastHost />
    </>
  );
}

function Shell() {
  const card = useMe((s) => s.card);
  const { pathname } = useLocation();
  const reduce = useReduceMotion();
  useEffect(() => { document.documentElement.dataset.reduce = String(reduce); }, [reduce]);
  const tabs = !!card && ['/', '/studio', '/vault', '/me'].includes(pathname);
  return (
    <div className="fixed inset-0 overflow-hidden">
      <Routes>
        <Route path="/" element={<Guard><CardScreen /></Guard>} />
        <Route path="/mint" element={<MintFlow />} />
        <Route path="/studio" element={<Guard><Studio /></Guard>} />
        <Route path="/vault" element={<Guard><Vault /></Guard>} />
        <Route path="/me" element={<Guard><Profile /></Guard>} />
        <Route path="/portfolio" element={<MyPortfolio />} />
        <Route path="/c/:payload" element={<Received />} />
        <Route path="/showcase" element={<Showcase />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {tabs && <TabBar />}
      <Overlays />
    </div>
  );
}

export default function App() { return <HashRouter><Shell /></HashRouter>; }
