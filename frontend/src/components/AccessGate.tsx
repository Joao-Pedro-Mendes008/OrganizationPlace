import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { firebaseAuth } from '../config/firebase';
import { loadSpringTokensFromStorage } from '../services/apiClient';
import { TRACKS } from '../data/studyCatalog';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { Landing, Loading } from './Welcome';
import { AuthPage } from './AuthPage';
import './welcome.css';

export function AccessGate({ children }: { children: React.ReactNode }) {
  const { user, restoring, firebaseUid, pendingTwoFactor, logout } = useAuth();
  const { palette } = useThemeAndA11y();
  const [loaded, setLoaded] = useState('');
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const uid = pendingTwoFactor ? undefined : user?.userId;
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    if (restoring) return;
    if (!uid) {
      if (location.pathname === '/app') {
        history.replaceState(null, '', '/');
        setPath('/');
      }
      document.title =
        'OrganizationPlace | ' +
        (path === '/' ? 'Programação na prática' : path === '/cadastro' ? 'Criar conta' : 'Entrar');
      return;
    }
    const controller = new AbortController();
    let current = true;
    const timer = setTimeout(() => {
      current = false;
      controller.abort();
      setFailed(true);
    }, 20000);
    setFailed(false);
    async function load() {
      const fb = firebaseAuth.currentUser;
      const request = (token: string) =>
        fetch('/api/tracks', {
          headers: { Authorization: (firebaseUid ? 'Bearer ' : 'Spring ') + token },
          cache: 'no-store',
          signal: controller.signal,
        });
      const token = firebaseUid
        ? fb && fb.uid === uid
          ? await fb.getIdToken()
          : null
        : loadSpringTokensFromStorage().accessToken;
      if (!current) return;
      if (!token) {
        await logout();
        return;
      }
      let res = await request(token);
      if (!current) return;
      if (res.status === 401 && firebaseUid && fb && fb === firebaseAuth.currentUser) {
        const fresh = await fb.getIdToken(true);
        if (!current) return;
        res = await request(fresh);
      } else if ([502, 503, 504].includes(res.status)) {
        await new Promise((resolve) => setTimeout(resolve, 700));
        if (!current) return;
        res = await request(token);
      }
      if (!current) return;
      if (res.status === 401) {
        await logout();
        return;
      }
      if (!res.ok) throw Error();
      const tracks = await res.json();
      if (!Array.isArray(tracks) || !tracks.length) throw Error();
      if (!current) return;
      TRACKS.splice(0, TRACKS.length, ...tracks);
      history.replaceState(null, '', '/app');
      setLoaded(uid!);
    }
    load()
      .catch(() => {
        if (current) setFailed(true);
      })
      .finally(() => clearTimeout(timer));
    return () => {
      current = false;
      clearTimeout(timer);
      controller.abort();
      TRACKS.length = 0;
      setLoaded('');
    };
  }, [uid, restoring, firebaseUid, attempt, logout]);
  useEffect(() => {
    const check = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener('pageshow', check);
    return () => window.removeEventListener('pageshow', check);
  }, []);
  if (uid && loaded === uid) return <React.Fragment key={uid}>{children}</React.Fragment>;
  const style = Object.fromEntries(
    Object.entries(palette).map(([k, v]) => ['--op-' + k, v]),
  ) as React.CSSProperties;
  return (
    <div className="welcome" style={style}>
      {restoring ? (
        <Loading message="Verificando sua sessão" />
      ) : uid ? (
        failed ? (
          <main className="op-load" role="alert">
            <h1>Não foi possível carregar as trilhas.</h1>
            <button className="op-action" onClick={() => retry((n) => n + 1)}>
              Tentar novamente
            </button>
            <button onClick={logout}>Sair da conta</button>
          </main>
        ) : (
          <Loading message="Preparando seus estudos" />
        )
      ) : path === '/' && !pendingTwoFactor ? (
        <Landing />
      ) : (
        <AuthPage register={path === '/cadastro'} />
      )}
    </div>
  );
}
