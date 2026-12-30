import { Cover, FramedAvatar, Medal } from './RewardArt';
import './shop.css';
import { IdentityEditor } from './IdentityEditor';
import React, { useState } from 'react';
import { Check, X, CodeXml, Database, Network, ShieldCheck, GraduationCap } from 'lucide-react';
import { SHOP_CATALOG } from '../data/shopCatalog';
import type { ShopCategory, ShopItem } from '../types/domain';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useStudy } from '../context/StudyContext';
import { useAuth } from '../context/AuthContext';
import { computeLevelInfo } from '../utils/gamification';
import { AccessibleDialog } from './AccessibleDialog';

interface ProfileShopModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

const CATEGORIES: { id: 'all' | ShopCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'frame', label: 'Molduras' },
  { id: 'title', label: 'Títulos' },
  { id: 'banner', label: 'Capas' },
  { id: 'badge', label: 'Insígnias' },
];

const titleIcons = {
  'title-backend-dev': CodeXml,
  'title-mysql-dba': Database,
  'title-sec-ops': ShieldCheck,
  'title-distributed-arch': Network,
  'title-initiate': GraduationCap,
};

function Artwork({ item }: { item: ShopItem }) {
  switch (item.category) {
    case 'frame':
      return <FramedAvatar frame={item.id} size={78} initials="OP" />;
    case 'badge':
      return <Medal badge={item.id} size={54} />;
    case 'banner':
      return <Cover banner={item.id} />;
    case 'title': {
      const Icon = titleIcons[item.id as keyof typeof titleIcons] ?? CodeXml;
      return (
        <span className="shop-title">
          <Icon size={24} />
          {item.previewToken}
        </span>
      );
    }
  }
}

export function ProfileShopModal(props: ProfileShopModalProps) {
  return props.visible ? <Shop {...props} /> : null;
}

function Shop({ onClose, onOpenAuth }: ProfileShopModalProps) {
  const { palette } = useThemeAndA11y();
  const { progress, buyShopItem, equipShopItem } = useStudy();
  const { user, identity, chatInviteCode } = useAuth();
  const [filter, setFilter] = useState<'all' | ShopCategory>('frame');
  const [selected, select] = useState<ShopItem>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const equipped = {
    frame: progress.equippedFrame,
    title: progress.equippedTitle,
    badge: progress.equippedBadge,
    banner: progress.equippedBanner,
  };
  const preview = selected ? { ...equipped, [selected.category]: selected.id } : equipped;
  const title = SHOP_CATALOG.find((i) => i.id === preview.title)?.previewToken;
  const owns = (item: ShopItem) => progress.ownedShopItems.includes(item.id);
  const active = (item: ShopItem) => equipped[item.category] === item.id;
  const missing = selected && !owns(selected) ? selected.costExp - progress.availableExp : 0;
  const initials = user
    ? user.fullName
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0])
        .join('')
        .toUpperCase()
    : 'OP';
  const style = Object.fromEntries(
    Object.entries(palette).map(([k, v]) => ['--shop-' + k, v]),
  ) as React.CSSProperties;
  function choose(item?: ShopItem) {
    setError('');
    select(item);
  }
  async function confirm() {
    if (!selected || busy || active(selected) || missing > 0) return;
    setBusy(true);
    try {
      if (owns(selected)) await equipShopItem(selected);
      else {
        const result = await buyShopItem(selected);
        if (!result.ok) {
          setError(result.reason || 'Não foi possível resgatar o item.');
          return;
        }
      }
      choose();
    } catch {
      setError('Não foi possível salvar. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <AccessibleDialog visible ariaLabel="Perfil e personalização" maxWidth={940} onClose={onClose}>
      <div className="shop" style={style}>
        <div className="shop-bar">
          <strong>Loja de perfil</strong>
          <b>{progress.availableExp.toLocaleString('pt-BR')} EXP</b>
          <button aria-label="Fechar janela de perfil e loja" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {editing && user ? (
          <div className="shop-editor">
            <button onClick={() => setEditing(false)}>← Voltar à loja</button>
            <IdentityEditor key={user.userId} />
          </div>
        ) : (
          <div className="shop-body">
            <section className="shop-profile" aria-label="Perfil">
              <div className="shop-cover">
                <Cover banner={preview.banner} />
              </div>
              <div className="shop-person">
                <div className="shop-avatar">
                  <FramedAvatar
                    frame={preview.frame}
                    size={100}
                    photo={identity.avatar}
                    initials={initials}
                  />
                  <span>
                    <Medal badge={preview.badge} size={29} />
                  </span>
                </div>
                <div>
                  <strong>{user?.fullName || 'Visitante'}</strong>
                  {identity.tag && <div>@{identity.tag}</div>}
                  <div className="shop-rank">{title}</div>
                  <div>
                    Nível {computeLevelInfo(progress.totalExp).level}
                    {user && chatInviteCode && ' · Convite ' + chatInviteCode}
                  </div>
                  {user ? (
                    identity.ready && (
                      <button
                        disabled={busy}
                        onClick={() => {
                          choose();
                          setEditing(true);
                        }}
                      >
                        Editar perfil
                      </button>
                    )
                  ) : (
                    <button onClick={onOpenAuth}>Entrar na conta</button>
                  )}
                </div>
              </div>
              <div className="shop-detail" aria-live="polite">
                {selected ? (
                  <>
                    <div className="shop-detail-head">
                      <b>{active(selected) ? 'Equipado' : 'Prévia'}</b>
                      <button disabled={busy} onClick={() => choose()} aria-label="Fechar prévia">
                        <X size={16} />
                      </button>
                    </div>
                    <strong>{selected.name}</strong>
                    <p>{selected.description}</p>
                    {!active(selected) && (
                      <button className="shop-action" disabled={busy || missing > 0} onClick={confirm}>
                        {busy
                          ? 'Salvando…'
                          : missing > 0
                            ? 'Faltam ' + missing + ' EXP'
                            : owns(selected)
                              ? 'Equipar'
                              : 'Resgatar e equipar · ' + selected.costExp + ' EXP'}
                      </button>
                    )}
                    {error && <p role="alert">{error}</p>}
                  </>
                ) : (
                  <p>Selecione um item para ver como fica no seu perfil.</p>
                )}
              </div>
            </section>
            <section className="shop-catalog" aria-label="Catálogo">
              <div className="shop-filters">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    disabled={busy}
                    aria-pressed={filter === c.id}
                    onClick={() => {
                      setFilter(c.id);
                      choose();
                    }}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <div className="shop-grid" key={filter}>
                {SHOP_CATALOG.filter((item) => filter === 'all' || item.category === filter).map((item) => (
                  <button
                    className="shop-card"
                    key={item.id}
                    disabled={busy}
                    aria-pressed={selected === item}
                    onClick={() => choose(selected === item ? undefined : item)}
                  >
                    <span className="shop-art" aria-hidden>
                      <Artwork item={item} />
                    </span>
                    <strong>{item.name}</strong>
                    <span className="shop-cost">
                      {active(item) ? (
                        <>
                          <Check size={14} /> Equipado
                        </>
                      ) : owns(item) ? (
                        'Na coleção'
                      ) : (
                        item.costExp + ' EXP'
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </AccessibleDialog>
  );
}
