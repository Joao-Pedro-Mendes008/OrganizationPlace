import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { firebaseAuth, googleAuthProvider } from '../config/firebase';
import type { SupportedLanguage, UserProfile } from '../types/domain';
import { generateIdentityKeyPair, type IdentityKeyPairSerialized } from '../utils/e2eeCrypto';
import {
  callSpringApi,
  loadSpringTokensFromStorage,
  probeSpringHealth,
  setSpringTokens,
  syncUserAndInviteToFirestore,
} from '../services/apiClient';
import { createInitialProgressState } from '../utils/gamification';
import { generateTotpSecretClient, verifyTotpClient } from '../utils/totpClient';

interface PendingTwoFactorChallenge {
  preAuthToken: string | null;
  pendingProfile: UserProfile;
  pendingUid: string | null;
  localSecret: string | null;
}

interface AuthContextValue {
  user: UserProfile | null;
  firebaseUid: string | null;
  identityKeys: IdentityKeyPairSerialized | null;
  springOnline: boolean;
  springMemoryMb?: number;
  pendingTwoFactor: PendingTwoFactorChallenge | null;
  registerAccount: (input: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
  }) => Promise<void>;
  loginAccount: (email: string, password: string) => Promise<{ requiresTwoFactor: boolean }>;
  loginWithGoogle: () => Promise<{ requiresTwoFactor: boolean }>;
  verifyTwoFactorChallenge: (code: string) => Promise<void>;
  cancelTwoFactorChallenge: () => void;
  beginTwoFactorSetup: () => Promise<{ secret: string; otpauthUri: string }>;
  confirmTwoFactorEnable: (secret: string, code: string) => Promise<{ backupCodes: string[] }>;
  disableTwoFactor: (code: string) => Promise<void>;
  requestPasswordRecovery: (email: string) => Promise<{ message: string; springResetToken?: string }>;
  completeSpringPasswordReset: (resetToken: string, newPassword: string) => Promise<void>;
  updatePreferredLanguage: (lang: SupportedLanguage) => Promise<void>;
  logout: () => Promise<void>;
  refreshBackendStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function maskPhoneClient(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return 'Google OAuth';
  return `***-***-${digits.slice(-4)}`;
}

function deterministicInviteCode(seed: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let code = 'ORG-';
  let val = Math.abs(hash);
  for (let i = 0; i < 6; i++) {
    code += alphabet[val % alphabet.length];
    val = Math.floor(val / 7) + (i + 13);
  }
  return code;
}

async function getOrCreateDeviceIdentityKeys(): Promise<IdentityKeyPairSerialized> {
  try {
    const saved = localStorage.getItem('orgplace_e2ee_identity_v1');
    if (saved) {
      const parsed = JSON.parse(saved) as IdentityKeyPairSerialized;
      if (parsed.publicKeyJwk && parsed.privateKeyJwk && parsed.fingerprint) {
        return parsed;
      }
    }
  } catch {}
  const fresh = await generateIdentityKeyPair();
  try {
    localStorage.setItem('orgplace_e2ee_identity_v1', JSON.stringify(fresh));
  } catch {}
  return fresh;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const cached = localStorage.getItem('orgplace_user_profile');
      return cached ? (JSON.parse(cached) as UserProfile) : null;
    } catch {
      return null;
    }
  });
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [identityKeys, setIdentityKeys] = useState<IdentityKeyPairSerialized | null>(null);
  const [springOnline, setSpringOnline] = useState(false);
  const [springMemoryMb, setSpringMemoryMb] = useState<number | undefined>(undefined);
  const [pendingTwoFactor, setPendingTwoFactor] = useState<PendingTwoFactorChallenge | null>(null);

  const saveUserSession = useCallback((profile: UserProfile | null) => {
    setUser(profile);
    try {
      if (profile) localStorage.setItem('orgplace_user_profile', JSON.stringify(profile));
      else localStorage.removeItem('orgplace_user_profile');
    } catch {}
  }, []);

  const refreshBackendStatus = useCallback(async () => {
    const health = await probeSpringHealth();
    setSpringOnline(health.online);
    setSpringMemoryMb(health.usedMemoryMb);
  }, []);

  useEffect(() => {
    loadSpringTokensFromStorage();
    getOrCreateDeviceIdentityKeys().then(setIdentityKeys);
    refreshBackendStatus();

    const unsub = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (fbUser) {
        setFirebaseUid(fbUser.uid);
        const keys = await getOrCreateDeviceIdentityKeys();
        setIdentityKeys(keys);

        setUser((existing) => {
          if (existing && existing.email.toLowerCase() === (fbUser.email || '').toLowerCase()) {
            return existing;
          }
          const local2faSecret = localStorage.getItem(`orgplace_2fa_secret_${fbUser.email?.toLowerCase()}`);
          const hydrated: UserProfile = {
            userId: fbUser.uid,
            fullName: fbUser.displayName || 'Engenheiro Backend',
            email: fbUser.email || '',
            phoneMasked: existing?.phoneMasked || 'Verificado',
            photoUrl: fbUser.photoURL || undefined,
            twoFactorEnabled: Boolean(local2faSecret),
            inviteCode: existing?.inviteCode || deterministicInviteCode(fbUser.uid),
            preferredLang: (existing?.preferredLang as SupportedLanguage) || 'pt-BR',
            publicKeyJwk: keys.publicKeyJwk,
            keyFingerprint: keys.fingerprint,
            authProvider: fbUser.providerData[0]?.providerId === 'google.com' ? 'google' : 'local',
          };
          try {
            localStorage.setItem('orgplace_user_profile', JSON.stringify(hydrated));
          } catch {}
          return hydrated;
        });
      } else {
        setFirebaseUid(null);
      }
    });
    return () => unsub();
  }, [refreshBackendStatus]);

  const registerAccount = useCallback(
    async (input: { fullName: string; email: string; password: string; phone: string }) => {
      const keys = identityKeys || (await getOrCreateDeviceIdentityKeys());
      setIdentityKeys(keys);

      const cleanEmail = input.email.trim().toLowerCase();
      const cleanName = input.fullName.trim();
      const cleanPhone = input.phone.trim();

      // 1. Create account in Firebase Authentication (cloud-persisted immediately)
      let fbUid: string | null = null;
      try {
        const cred = await createUserWithEmailAndPassword(firebaseAuth, cleanEmail, input.password);
        await updateProfile(cred.user, { displayName: cleanName });
        fbUid = cred.user.uid;
        setFirebaseUid(fbUid);
      } catch (fbErr: unknown) {
        const code = (fbErr as { code?: string })?.code || '';
        if (code === 'auth/email-already-in-use') {
          throw new Error('Este e-mail já está cadastrado. Faça login ou recupere sua senha.');
        }
        if (code === 'auth/weak-password') {
          throw new Error('A senha deve conter no mínimo 8 caracteres seguros.');
        }
      }

      // 2. Also register in Spring Boot Backend (BCrypt + HMAC-SHA256 PII + AES-256-GCM + JWT)
      const springRes = await callSpringApi<{
        accessToken: string;
        refreshToken: string;
        user: UserProfile;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: cleanName,
          email: cleanEmail,
          password: input.password,
          phone: cleanPhone,
        }),
      });

      if (springRes.ok && springRes.data) {
        setSpringOnline(true);
        setSpringTokens(springRes.data.accessToken, springRes.data.refreshToken);
        await callSpringApi('/api/auth/keys', {
          method: 'PUT',
          body: JSON.stringify({
            publicKeyJwk: keys.publicKeyJwk,
            keyFingerprint: keys.fingerprint,
            preferredLang: 'pt-BR',
          }),
        });
      }

      const effectiveUid = fbUid || springRes.data?.user.userId || `usr_${Date.now()}`;
      const profile: UserProfile = {
        userId: effectiveUid,
        fullName: cleanName,
        email: cleanEmail,
        phoneMasked: springRes.data?.user.phoneMasked || maskPhoneClient(cleanPhone),
        twoFactorEnabled: false,
        inviteCode: springRes.data?.user.inviteCode || deterministicInviteCode(effectiveUid),
        preferredLang: 'pt-BR',
        publicKeyJwk: keys.publicKeyJwk,
        keyFingerprint: keys.fingerprint,
        authProvider: 'local',
      };

      saveUserSession(profile);
      if (fbUid) {
        await syncUserAndInviteToFirestore(fbUid, profile, cleanPhone, createInitialProgressState());
      }
    },
    [identityKeys, saveUserSession]
  );

  const loginAccount = useCallback(
    async (email: string, password: string): Promise<{ requiresTwoFactor: boolean }> => {
      const cleanEmail = email.trim().toLowerCase();
      const keys = identityKeys || (await getOrCreateDeviceIdentityKeys());
      setIdentityKeys(keys);

      let fbUid: string | null = null;
      let fbName = 'Engenheiro Backend';
      let fbPhoto: string | undefined;
      let fbSucceeded = false;

      try {
        const cred = await signInWithEmailAndPassword(firebaseAuth, cleanEmail, password);
        fbUid = cred.user.uid;
        fbName = cred.user.displayName || fbName;
        fbPhoto = cred.user.photoURL || undefined;
        fbSucceeded = true;
      } catch {}

      const springRes = await callSpringApi<{
        requiresTwoFactor: boolean;
        preAuthToken?: string;
        accessToken?: string;
        refreshToken?: string;
        user?: UserProfile;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      if (!fbSucceeded && !springRes.ok) {
        throw new Error('E-mail ou senha inválidos.');
      }

      const localSecret = localStorage.getItem(`orgplace_2fa_secret_${cleanEmail}`);
      const effectiveUid = fbUid || springRes.data?.user?.userId || `usr_${Date.now()}`;
      const candidateProfile: UserProfile = {
        userId: effectiveUid,
        fullName: springRes.data?.user?.fullName || fbName,
        email: cleanEmail,
        phoneMasked: springRes.data?.user?.phoneMasked || '***-***-****',
        photoUrl: fbPhoto,
        twoFactorEnabled: Boolean(springRes.data?.requiresTwoFactor || localSecret),
        inviteCode: springRes.data?.user?.inviteCode || deterministicInviteCode(effectiveUid),
        preferredLang: 'pt-BR',
        publicKeyJwk: keys.publicKeyJwk,
        keyFingerprint: keys.fingerprint,
        authProvider: 'local',
      };

      if (springRes.data?.requiresTwoFactor || localSecret) {
        setPendingTwoFactor({
          preAuthToken: springRes.data?.preAuthToken || null,
          pendingProfile: candidateProfile,
          pendingUid: fbUid,
          localSecret,
        });
        saveUserSession(null);
        return { requiresTwoFactor: true };
      }

      if (springRes.ok && springRes.data?.accessToken) {
        setSpringOnline(true);
        setSpringTokens(springRes.data.accessToken, springRes.data.refreshToken || null);
      }
      if (fbUid) setFirebaseUid(fbUid);
      saveUserSession(candidateProfile);
      return { requiresTwoFactor: false };
    },
    [identityKeys, saveUserSession]
  );

  const loginWithGoogle = useCallback(async (): Promise<{ requiresTwoFactor: boolean }> => {
    const keys = identityKeys || (await getOrCreateDeviceIdentityKeys());
    setIdentityKeys(keys);

    const result = await signInWithPopup(firebaseAuth, googleAuthProvider);
    const gUser = result.user;
    const idToken = await gUser.getIdToken();
    const cleanEmail = (gUser.email || '').toLowerCase();

    const springRes = await callSpringApi<{
      requiresTwoFactor: boolean;
      preAuthToken?: string;
      accessToken?: string;
      refreshToken?: string;
      user?: UserProfile;
    }>('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({
        idToken,
        fullName: gUser.displayName || 'Google Developer',
        email: cleanEmail,
        photoUrl: gUser.photoURL || '',
        phone: gUser.phoneNumber || '',
      }),
    });

    const localSecret = localStorage.getItem(`orgplace_2fa_secret_${cleanEmail}`);
    const profile: UserProfile = {
      userId: gUser.uid,
      fullName: gUser.displayName || 'Google Developer',
      email: cleanEmail,
      phoneMasked: gUser.phoneNumber ? maskPhoneClient(gUser.phoneNumber) : 'Conta Google',
      photoUrl: gUser.photoURL || undefined,
      twoFactorEnabled: Boolean(springRes.data?.requiresTwoFactor || localSecret),
      inviteCode: springRes.data?.user?.inviteCode || deterministicInviteCode(gUser.uid),
      preferredLang: 'pt-BR',
      publicKeyJwk: keys.publicKeyJwk,
      keyFingerprint: keys.fingerprint,
      authProvider: 'google',
    };

    if (springRes.data?.requiresTwoFactor || localSecret) {
      setPendingTwoFactor({
        preAuthToken: springRes.data?.preAuthToken || null,
        pendingProfile: profile,
        pendingUid: gUser.uid,
        localSecret,
      });
      return { requiresTwoFactor: true };
    }

    if (springRes.ok && springRes.data?.accessToken) {
      setSpringOnline(true);
      setSpringTokens(springRes.data.accessToken, springRes.data.refreshToken || null);
    }
    setFirebaseUid(gUser.uid);
    saveUserSession(profile);
    await syncUserAndInviteToFirestore(gUser.uid, profile, gUser.phoneNumber || '', createInitialProgressState());
    return { requiresTwoFactor: false };
  }, [identityKeys, saveUserSession]);

  const verifyTwoFactorChallenge = useCallback(
    async (code: string) => {
      if (!pendingTwoFactor) throw new Error('Nenhum desafio 2FA pendente.');
      const cleanCode = code.trim().toUpperCase();

      if (pendingTwoFactor.preAuthToken) {
        const res = await callSpringApi<{
          accessToken: string;
          refreshToken: string;
          user: UserProfile;
        }>('/api/auth/2fa/verify', {
          method: 'POST',
          body: JSON.stringify({
            preAuthToken: pendingTwoFactor.preAuthToken,
            code: cleanCode,
          }),
        });
        if (!res.ok || !res.data) {
          throw new Error('Código 2FA inválido ou expirado.');
        }
        setSpringTokens(res.data.accessToken, res.data.refreshToken);
      } else if (pendingTwoFactor.localSecret) {
        const validTotp = await verifyTotpClient(pendingTwoFactor.localSecret, cleanCode);
        const backupsRaw = localStorage.getItem(
          `orgplace_2fa_backups_${pendingTwoFactor.pendingProfile.email}`
        );
        const backups: string[] = backupsRaw ? JSON.parse(backupsRaw) : [];
        const backupIdx = backups.indexOf(cleanCode);
        if (!validTotp && backupIdx < 0) {
          throw new Error('Código TOTP de 6 dígitos ou código de reserva inválido.');
        }
        if (backupIdx >= 0) {
          backups.splice(backupIdx, 1);
          localStorage.setItem(
            `orgplace_2fa_backups_${pendingTwoFactor.pendingProfile.email}`,
            JSON.stringify(backups)
          );
        }
      }

      if (pendingTwoFactor.pendingUid) setFirebaseUid(pendingTwoFactor.pendingUid);
      saveUserSession({ ...pendingTwoFactor.pendingProfile, twoFactorEnabled: true });
      setPendingTwoFactor(null);
    },
    [pendingTwoFactor, saveUserSession]
  );

  const cancelTwoFactorChallenge = useCallback(() => {
    setPendingTwoFactor(null);
  }, []);

  const beginTwoFactorSetup = useCallback(async () => {
    if (!user) throw new Error('Faça login antes de configurar 2FA.');
    const springRes = await callSpringApi<{ secret: string; otpauthUri: string }>('/api/auth/2fa/setup', {
      method: 'POST',
    });
    if (springRes.ok && springRes.data) {
      return springRes.data;
    }
    const secret = generateTotpSecretClient();
    const otpauthUri = `otpauth://totp/OrganizationPlace:${encodeURIComponent(
      user.email
    )}?secret=${secret}&issuer=OrganizationPlace&algorithm=SHA1&digits=6&period=30`;
    return { secret, otpauthUri };
  }, [user]);

  const confirmTwoFactorEnable = useCallback(
    async (secret: string, code: string) => {
      if (!user) throw new Error('Sessão expirada.');
      const springRes = await callSpringApi<{ twoFactorEnabled: boolean; backupCodes: string[] }>(
        '/api/auth/2fa/enable',
        {
          method: 'POST',
          body: JSON.stringify({ code: code.trim() }),
        }
      );

      let backupCodes: string[];
      if (springRes.ok && springRes.data) {
        backupCodes = springRes.data.backupCodes;
      } else {
        const ok = await verifyTotpClient(secret, code);
        if (!ok) throw new Error('Código de 6 dígitos incorreto. Verifique o relógio do autenticador.');
        backupCodes = Array.from({ length: 6 }, () => {
          const p1 = Math.random().toString(36).slice(2, 6).toUpperCase();
          const p2 = Math.random().toString(36).slice(2, 6).toUpperCase();
          return `${p1}-${p2}`;
        });
      }

      try {
        localStorage.setItem(`orgplace_2fa_secret_${user.email}`, secret);
        localStorage.setItem(`orgplace_2fa_backups_${user.email}`, JSON.stringify(backupCodes));
      } catch {}

      const updated: UserProfile = { ...user, twoFactorEnabled: true };
      saveUserSession(updated);
      return { backupCodes };
    },
    [user, saveUserSession]
  );

  const disableTwoFactor = useCallback(
    async (code: string) => {
      if (!user) return;
      const localSecret = localStorage.getItem(`orgplace_2fa_secret_${user.email}`);
      if (localSecret) {
        const ok = await verifyTotpClient(localSecret, code);
        if (!ok) throw new Error('Código 2FA inválido.');
      }
      await callSpringApi('/api/auth/2fa/disable', {
        method: 'POST',
        body: JSON.stringify({ code: code.trim() }),
      });
      try {
        localStorage.removeItem(`orgplace_2fa_secret_${user.email}`);
        localStorage.removeItem(`orgplace_2fa_backups_${user.email}`);
      } catch {}
      saveUserSession({ ...user, twoFactorEnabled: false });
    },
    [user, saveUserSession]
  );

  const requestPasswordRecovery = useCallback(async (email: string) => {
    const clean = email.trim().toLowerCase();
    let firebaseSent = false;
    try {
      await sendPasswordResetEmail(firebaseAuth, clean);
      firebaseSent = true;
    } catch {}

    const springRes = await callSpringApi<{ message: string; resetToken: string }>(
      '/api/auth/password/forgot',
      {
        method: 'POST',
        body: JSON.stringify({ email: clean }),
      }
    );

    return {
      message: firebaseSent
        ? `Link oficial de recuperação enviado pelo Firebase Auth para ${clean}.`
        : 'Solicitação de recuperação processada com sucesso.',
      springResetToken: springRes.data?.resetToken,
    };
  }, []);

  const completeSpringPasswordReset = useCallback(async (resetToken: string, newPassword: string) => {
    const res = await callSpringApi('/api/auth/password/reset', {
      method: 'POST',
      body: JSON.stringify({ resetToken: resetToken.trim(), newPassword }),
    });
    if (!res.ok) {
      throw new Error(res.error || 'Token de redefinição inválido ou expirado.');
    }
  }, []);

  const updatePreferredLanguage = useCallback(
    async (lang: SupportedLanguage) => {
      if (!user) return;
      const updated: UserProfile = { ...user, preferredLang: lang };
      saveUserSession(updated);
      callSpringApi('/api/auth/keys', {
        method: 'PUT',
        body: JSON.stringify({ preferredLang: lang }),
      });
      if (firebaseUid) {
        await syncUserAndInviteToFirestore(firebaseUid, updated, '', createInitialProgressState());
      }
    },
    [user, firebaseUid, saveUserSession]
  );

  const logout = useCallback(async () => {
    setSpringTokens(null, null);
    saveUserSession(null);
    setPendingTwoFactor(null);
    try {
      await signOut(firebaseAuth);
    } catch {}
  }, [saveUserSession]);

  const value = useMemo(
    () => ({
      user,
      firebaseUid,
      identityKeys,
      springOnline,
      springMemoryMb,
      pendingTwoFactor,
      registerAccount,
      loginAccount,
      loginWithGoogle,
      verifyTwoFactorChallenge,
      cancelTwoFactorChallenge,
      beginTwoFactorSetup,
      confirmTwoFactorEnable,
      disableTwoFactor,
      requestPasswordRecovery,
      completeSpringPasswordReset,
      updatePreferredLanguage,
      logout,
      refreshBackendStatus,
    }),
    [
      user,
      firebaseUid,
      identityKeys,
      springOnline,
      springMemoryMb,
      pendingTwoFactor,
      registerAccount,
      loginAccount,
      loginWithGoogle,
      verifyTwoFactorChallenge,
      cancelTwoFactorChallenge,
      beginTwoFactorSetup,
      confirmTwoFactorEnable,
      disableTwoFactor,
      requestPasswordRecovery,
      completeSpringPasswordReset,
      updatePreferredLanguage,
      logout,
      refreshBackendStatus,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
