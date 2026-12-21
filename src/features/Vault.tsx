import { useNavigate } from 'react-router-dom';
import { useVault } from '../data/store';
import { useUI } from '../data/ui-store';
import { VaultView } from './VaultView';
import { Icon } from '../ui/Icon';

export function Vault() {
  const nav = useNavigate();
  const { entries, toggleFav, remove, restore } = useVault();
  const say = useUI((s) => s.say);
  const onRemove = (id: string) => {
    const e = remove(id);
    if (e) say(`Removed ${e.card.displayName}`, { label: 'Undo', run: () => restore(e) });
  };
  return (
    <VaultView
      entries={entries} onFav={toggleFav} onRemove={onRemove}
      header={<div className="flex items-end justify-between h-11"><span className="wordmark">Vault</span><span className="micro">{entries.length} card{entries.length === 1 ? '' : 's'}</span></div>}
      empty={
        <div className="flex flex-col items-center text-center gap-5 pt-10">
          <div className="relative w-[150px] h-[210px]">
            {[-10, 0, 10].map((r, i) => <div key={r} className="absolute inset-0 rounded-[22px]" style={{ border: '1px dashed rgba(255,255,255,.22)', transform: `rotate(${r}deg) translateY(${i * -4}px)`, background: 'rgba(255,255,255,.02)' }} />)}
            <div className="absolute inset-0 grid place-items-center" style={{ color: 'var(--mute)' }}><Icon n="vault" size={34} /></div>
          </div>
          <h2 className="font-display text-2xl font-semibold">Your Vault is empty</h2>
          <p className="max-w-[300px]" style={{ color: 'var(--mute)' }}>When someone shares their card, scan the QR code or open their link, then tap <b className="text-white">Add to my Vault</b>.</p>
          <button className="btn btn-ghost" onClick={() => nav('/showcase')}><Icon n="play" size={16} />Explore the demo collection</button>
        </div>
      }
    />
  );
}
