import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { interval, localIdentity, normalizeTag } from '../services/identity';

async function thumbnail(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 ** 2) throw new Error();
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 240;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 240, 240);
    const side = Math.min(bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, (bitmap.width-side)/2, (bitmap.height-side)/2, side, side, 0, 0, 240, 240);
    for (const quality of [0.86, 0.7, 0.5]) {
      const data = canvas.toDataURL('image/jpeg', quality);
      if (data.length <= 65536) return data;
    }
    throw new Error();
  } finally { bitmap.close(); }
}

export function IdentityEditor() {
  const { user, identity } = useAuth();
  const { palette: p } = useThemeAndA11y();
  const [avatar, setAvatar] = useState(identity.avatar);
  const [tag, setTag] = useState(identity.tag);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [savedHere, setSavedHere] = useState(() => user && !identity.local ? localIdentity(user.userId) : null);
  useEffect(() => { setTag(identity.tag); }, [identity.tag]);
  useEffect(() => { setAvatar(identity.avatar); }, [identity.avatar]);
  const file = useRef<HTMLInputElement>(null);
  const [now, setNow] = useState(Date.now);
  const next = identity.changedAt + interval;
  const locked = !!identity.tag && next > now;
  useEffect(() => {
    if (!locked) return;
    const timer = setTimeout(() => setNow(Date.now()), next - Date.now() + 10);
    return () => clearTimeout(timer);
  }, [next, locked]);
  const control = { padding: '8px 12px', fontSize: 13, backgroundColor: p.elevated,
    color: p.text, border: '1px solid ' + p.border, borderRadius: 6 };
  const dirty = avatar !== identity.avatar || tag !== identity.tag;
  async function save() {
    let normalized = '';
    try { if (tag || identity.tag) normalized = normalizeTag(tag); }
    catch { setNotice('Use de 3 a 20 letras sem acento, números ou sublinhados.'); return; }
    setBusy(true);
    try {
      await identity.save(avatar, normalized);
      setTag(normalized);
      setSavedHere(null);
      setNotice(identity.local ? 'Salvo neste navegador.' : 'Perfil atualizado.');
    } catch { setNotice('Não foi possível salvar. Confira a conexão e o prazo da nametag.'); }
    finally { setBusy(false); }
  }
  return <section aria-label="Editar perfil" style={{display:'grid', gap:10, color:p.text, fontSize:13}}>
    {!identity.local && !identity.tag && !identity.avatar && (savedHere?.tag || savedHere?.avatar) &&
      <button style={control} onClick={() => {
        setTag(savedHere.tag);
        setAvatar(savedHere.avatar);
        setSavedHere(null);
        setNotice('Confira a prévia e salve para compartilhar o perfil.');
      }}>Recuperar perfil deste navegador</button>}
    <div style={{display:'flex', alignItems:'center', gap:10, flexWrap:'wrap'}}>
      {avatar && <img src={avatar} alt="Prévia da foto" width="48" height="48" style={{borderRadius:'50%'}} />}
      <input hidden ref={file} type="file" aria-label="Imagem de perfil" accept="image/png,image/jpeg,image/webp"
        onChange={async e => {
          const selected = e.target.files?.[0];
          e.target.value = '';
          if (!selected) return;
          setBusy(true);
          setNotice('');
          try { setAvatar(await thumbnail(selected)); }
          catch { setNotice('Escolha uma imagem JPG, PNG ou WebP de até 5 MB.'); }
          finally { setBusy(false); }
        }} />
      <button style={control} disabled={busy} onClick={() => file.current?.click()}>Escolher foto</button>
      {avatar && <button style={control} disabled={busy} onClick={() => {setAvatar('');setNotice('');}}>Remover foto</button>}
      <span style={{color:p.muted}}>JPG, PNG ou WebP de até 5 MB</span>
    </div>
    <label htmlFor="profile-tag">Nametag</label>
    <div style={{display:'flex', alignItems:'center', gap:8, flexWrap:'wrap'}}>
      <span>@</span>
      <input id="profile-tag" autoCapitalize="none" autoComplete="off" placeholder="seu_nome" value={tag}
        disabled={busy || locked} style={{...control, flex:1, minWidth:110, backgroundColor:p.bg}}
        onChange={e => {setTag(e.target.value);setNotice('');}} />
      <button disabled={!dirty || busy} style={{...control, color:'white', backgroundColor:'#137459', opacity:dirty ? 1 : .65}}
        onClick={save}>{busy ? 'Aguarde…' : 'Salvar perfil'}</button>
    </div>
    <span style={{color:p.muted, lineHeight:1.5}}>
      {locked ? 'Próxima troca em ' + new Date(next).toLocaleString('pt-BR') + '. Você pode trocar a foto a qualquer momento.'
        : 'Use de 3 a 20 letras sem acento, números ou _. Após salvar a nametag, aguarde 14 dias para alterá-la.'}
    </span>
    <span style={{color:p.muted}}>{identity.local ? 'Sincronização indisponível. As alterações ficam apenas neste navegador.'
      : 'Foto e nametag são visíveis para outros usuários. Seu código de convite continua o mesmo.'}</span>
    {notice && <span role="status">{notice}</span>}
  </section>;
}
