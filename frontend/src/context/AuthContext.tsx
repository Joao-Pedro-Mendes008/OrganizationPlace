import { useIdentity } from './useIdentity';
import { AccountError } from '../utils/accountError';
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
import { publishInvite } from '../services/firestoreChat';
import { firestoreDb, firebaseAuth, googleAuthProvider } from '../config/firebase';
import type { SupportedLanguage, UserProfile } from '../types/domain';
import { generateIdentityKeyPair, type IdentityKeyPairSerialized } from '../utils/e2eeCrypto';
import {
  callSpringApi,
  fetchRemoteTwoFactorFlag,
  loadSpringTokensFromStorage,
  setSpringTokens,
  syncUserProfileToFirestore,
} from '../services/apiClient';
import {
  decryptLocal2faVault,
  encryptLocal2faVault,
  generateTotpSecretClient,
  verifyTotpClient,
} from '../utils/totpClient';

interface Encrypted2faVaultData {
  secret: string;
  backupCodes: string[];
}

interface PendingTwoFactorChallenge {
  preAuthToken: string | null;
  pendingProfile: UserProfile;
  pendingUid: string | null;
  vaultSalt: string;
}

interface AuthContextValue {
  restoring: boolean;
  identity: ReturnType<typeof useIdentity>;
  user: UserProfile | null;
  chatInviteCode: string | null;
  firebaseUid: string | null;
  identityKeys: IdentityKeyPairSerialized | null;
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
  requestPasswordRecovery: (email: string) => Promise<{ message: string }>;
  completeSpringPasswordReset: (resetToken: string, newPassword: string) => Promise<void>;
  updatePreferredLanguage: (lang: SupportedLanguage) => Promise<void>;
  logout: () => Promise<void>;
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

function get2faVaultKey(email: string): string {
  return `orgplace_2fa_vault_v2_${email.trim().toLowerCase()}`;
}

async function readEncryptedVault(
  vaultSalt: string,
  email: string
): Promise<Encrypted2faVaultData | null> {
  try {
    const raw = localStorage.getItem(get2faVaultKey(email));
    if (!raw) return null;
    const json = await decryptLocal2faVault(vaultSalt, raw);
    if (!json) return null;
    return JSON.parse(json) as Encrypted2faVaultData;
  } catch {
    return null;
  }
}

async function writeEncryptedVault(
  vaultSalt: string,
  email: string,
  data: Encrypted2faVaultData
): Promise<void> {
  try {
    const cipher = await encryptLocal2faVault(vaultSalt, JSON.stringify(data));
    localStorage.setItem(get2faVaultKey(email), cipher);
  } catch {}
}

let deviceKeys: Promise<IdentityKeyPairSerialized> | undefined;
function getOrCreateDeviceIdentityKeys() {
  return deviceKeys ??= loadDeviceKeys();
}

async function loadDeviceKeys(): Promise<IdentityKeyPairSerialized> {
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
  const [restoring, setRestoring] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [identityKeys, setIdentityKeys] = useState<IdentityKeyPairSerialized | null>(null);
  const [pendingTwoFactor, setPendingTwoFactor] = useState<PendingTwoFactorChallenge | null>(null);

  const saveUserSession = useCallback((profile: UserProfile | null) => {
    setUser(profile);
    try {
      if (profile) localStorage.setItem('orgplace_user_profile', JSON.stringify(profile));
      else localStorage.removeItem('orgplace_user_profile');
    } catch {}
  }, []);

  useEffect(() => {
    const {accessToken} = loadSpringTokensFromStorage();
    let initial = true;
    let disposed = false;
    const unsub = onAuthStateChanged(firebaseAuth, async (fb) => {
      // Subsequent sign-ins belong to the form until its second factor is complete.
      if (!initial) {
        if (!fb) {
          setFirebaseUid(null);
          setPendingTwoFactor(null);
          saveUserSession(null);
        }
        return;
      }
      initial = false;
      try {
        if (!fb && !accessToken) return;
        const keys = await getOrCreateDeviceIdentityKeys();
        if (disposed) return;
        setIdentityKeys(keys);
        if (!fb) {
          const result = await callSpringApi<UserProfile>('/api/auth/me');
          if (!disposed && result.ok && result.data?.userId) saveUserSession(result.data);
          return;
        }
        const email = fb.email || '';
        const [remote, vault] = await Promise.all([
          fetchRemoteTwoFactorFlag(fb.uid), readEncryptedVault(fb.uid, email)
        ]);
        if (disposed || firebaseAuth.currentUser !== fb) return;
        if (remote || vault) {
          // A persisted Firebase login alone cannot resume a pending second factor.
          setSpringTokens(null,null);
          await signOut(firebaseAuth);
          return;
        }
        let language: SupportedLanguage = 'pt-BR';
        try {
          const cached = JSON.parse(localStorage.getItem('orgplace_user_profile') || 'null');
          if (cached?.userId === fb.uid && cached.preferredLang) language = cached.preferredLang;
        } catch {}
        setFirebaseUid(fb.uid);
        saveUserSession({
          userId: fb.uid, fullName: fb.displayName || email.split('@')[0], email,
          phoneMasked: maskPhoneClient(fb.phoneNumber || ''), photoUrl: fb.photoURL || undefined,
          twoFactorEnabled: false, inviteCode: deterministicInviteCode(fb.uid),
          preferredLang: language, publicKeyJwk: keys.publicKeyJwk, keyFingerprint: keys.fingerprint,
          authProvider: fb.providerData[0]?.providerId === 'google.com' ? 'google' : 'local',
        });
      } catch {
        if (!disposed) saveUserSession(null);
      } finally {
        if (!disposed) setRestoring(false);
      }
    });
    return () => { disposed = true; unsub(); };
  }, [saveUserSession]);

  const registerAccount = useCallback(
    async (input: { fullName: string; email: string; password: string; phone: string }) => {
      const keys = identityKeys || (await getOrCreateDeviceIdentityKeys());
      setIdentityKeys(keys);

      const cleanEmail = input.email.trim().toLowerCase();
      const cleanName = input.fullName.trim();
      const cleanPhone = input.phone.trim();

      let fbUid: string | null = null;
      try {
        const cred = await createUserWithEmailAndPassword(firebaseAuth, cleanEmail, input.password);
        await updateProfile(cred.user, { displayName: cleanName }).catch(() => undefined);
        fbUid = cred.user.uid;
        setFirebaseUid(fbUid);
      } catch (fbErr: unknown) {
        const code = (fbErr as { code?: string })?.code || '';
        if (code === 'auth/email-already-in-use') {
          throw new AccountError('Este e-mail já está cadastrado. Faça login ou recupere sua senha.');
        }
        if (code === 'auth/weak-password') {
          throw new AccountError('A senha deve conter no mínimo 8 caracteres seguros.');
        }
      }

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

      const effectiveUid = fbUid || springRes.data?.user?.userId;
      if (!effectiveUid || (!fbUid && !springRes.data?.accessToken)) {
        throw new AccountError('Não foi possível criar a conta. Confira os dados e tente novamente.');
      }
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

      if (fbUid) await syncUserProfileToFirestore(fbUid, profile, cleanPhone);
      saveUserSession(profile);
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

      if (!fbSucceeded && !(springRes.ok && (springRes.data?.accessToken || springRes.data?.preAuthToken))) {
        throw new AccountError('E-mail ou senha inválidos.');
      }

      const effectiveUid = fbUid || springRes.data?.user?.userId || cleanEmail;
      const remote2fa = fbUid ? await fetchRemoteTwoFactorFlag(fbUid) : false;
      const localVault = await readEncryptedVault(effectiveUid, cleanEmail);
      const needs2fa = Boolean(springRes.data?.requiresTwoFactor || remote2fa || localVault);

      const candidateProfile: UserProfile = {
        userId: effectiveUid,
        fullName: springRes.data?.user?.fullName || fbName,
        email: cleanEmail,
        phoneMasked: springRes.data?.user?.phoneMasked || '***-***-****',
        photoUrl: fbPhoto,
        twoFactorEnabled: needs2fa,
        inviteCode: springRes.data?.user?.inviteCode || deterministicInviteCode(effectiveUid),
        preferredLang: 'pt-BR',
        publicKeyJwk: keys.publicKeyJwk,
        keyFingerprint: keys.fingerprint,
        authProvider: 'local',
      };

      if (needs2fa) {
        setPendingTwoFactor({
          preAuthToken: springRes.data?.preAuthToken || null,
          pendingProfile: candidateProfile,
          pendingUid: fbUid,
          vaultSalt: effectiveUid,
        });
        saveUserSession(null);
        return { requiresTwoFactor: true };
      }

      if (springRes.ok && springRes.data?.accessToken) {
        setSpringTokens(springRes.data.accessToken, springRes.data.refreshToken || null);
      }
      if (fbUid) setFirebaseUid(fbUid);
      saveUserSession(candidateProfile);
      return { requiresTwoFactor: false };
    },
    [identityKeys, saveUserSession]
  );

  const loginWithGoogle = useCallback(async (): Promise<{ requiresTwoFactor: boolean }> => {
    // Open during the click event, before any asynchronous key generation.
    const result = await signInWithPopup(firebaseAuth, googleAuthProvider);
    const keys = identityKeys || (await getOrCreateDeviceIdentityKeys());
    setIdentityKeys(keys);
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

    const remote2fa = await fetchRemoteTwoFactorFlag(gUser.uid);
    const localVault = await readEncryptedVault(gUser.uid, cleanEmail);
    const needs2fa = Boolean(springRes.data?.requiresTwoFactor || remote2fa || localVault);

    const profile: UserProfile = {
      userId: gUser.uid,
      fullName: gUser.displayName || 'Google Developer',
      email: cleanEmail,
      phoneMasked: gUser.phoneNumber ? maskPhoneClient(gUser.phoneNumber) : 'Conta Google',
      photoUrl: gUser.photoURL || undefined,
      twoFactorEnabled: needs2fa,
      inviteCode: springRes.data?.user?.inviteCode || deterministicInviteCode(gUser.uid),
      preferredLang: 'pt-BR',
      publicKeyJwk: keys.publicKeyJwk,
      keyFingerprint: keys.fingerprint,
      authProvider: 'google',
    };

    if (needs2fa) {
      setPendingTwoFactor({
        preAuthToken: springRes.data?.preAuthToken || null,
        pendingProfile: profile,
        pendingUid: gUser.uid,
        vaultSalt: gUser.uid,
      });
      saveUserSession(null);
      return { requiresTwoFactor: true };
    }

    if (springRes.ok && springRes.data?.accessToken) {
      setSpringTokens(springRes.data.accessToken, springRes.data.refreshToken || null);
    }
    setFirebaseUid(gUser.uid);
    // Important #5: Omit progress override so existing Firestore level & equipped items are preserved
    await syncUserProfileToFirestore(gUser.uid, profile, gUser.phoneNumber || '');
    saveUserSession(profile);
    return { requiresTwoFactor: false };
  }, [identityKeys, saveUserSession]);

  const verifyTwoFactorChallenge = useCallback(
    async (code: string) => {
      if (!pendingTwoFactor) throw new AccountError('Nenhum desafio 2FA pendente.');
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
          throw new AccountError('Código 2FA inválido ou sessão revogada.');
        }
        setSpringTokens(res.data.accessToken, res.data.refreshToken);
      } else {
        const vault = await readEncryptedVault(
          pendingTwoFactor.vaultSalt,
          pendingTwoFactor.pendingProfile.email
        );
        if (!vault) {
          throw new AccountError(
            'Não foi possível verificar sua conta. Tente novamente em alguns instantes.'
          );
        }
        const validTotp = await verifyTotpClient(vault.secret, cleanCode);
        const backupIdx = vault.backupCodes.indexOf(cleanCode);
        if (!validTotp && backupIdx < 0) {
          throw new AccountError('Código TOTP de 6 dígitos ou código de reserva inválido.');
        }
        if (backupIdx >= 0) {
          vault.backupCodes.splice(backupIdx, 1);
          await writeEncryptedVault(
            pendingTwoFactor.vaultSalt,
            pendingTwoFactor.pendingProfile.email,
            vault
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
    void signOut(firebaseAuth);
    setPendingTwoFactor(null);
  }, []);

  const beginTwoFactorSetup = useCallback(async () => {
    if (!user) throw new AccountError('Faça login antes de configurar 2FA.');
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
      if (!user) throw new AccountError('Sessão expirada.');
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
        if (!ok) throw new AccountError('Código de 6 dígitos incorreto. Verifique o relógio do autenticador.');
        backupCodes = Array.from({ length: 6 }, () => {
          const p1 = Math.random().toString(36).slice(2, 6).toUpperCase();
          const p2 = Math.random().toString(36).slice(2, 6).toUpperCase();
          return `${p1}-${p2}`;
        });
        const salt = firebaseUid || user.userId;
        await writeEncryptedVault(salt, user.email, { secret, backupCodes });
      }

      const updated: UserProfile = { ...user, twoFactorEnabled: true };
      saveUserSession(updated);
      if (firebaseUid) {
        await syncUserProfileToFirestore(firebaseUid, updated, '');
      }
      return { backupCodes };
    },
    [user, firebaseUid, saveUserSession]
  );

  const disableTwoFactor = useCallback(
    async (code: string) => {
      if (!user) return;
      const salt = firebaseUid || user.userId;
      const vault = await readEncryptedVault(salt, user.email);
      if (vault) {
        const ok = await verifyTotpClient(vault.secret, code);
        if (!ok) throw new AccountError('Código 2FA inválido.');
      }
      await callSpringApi('/api/auth/2fa/disable', {
        method: 'POST',
        body: JSON.stringify({ code: code.trim() }),
      });
      try {
        localStorage.removeItem(get2faVaultKey(user.email));
      } catch {}
      const updated: UserProfile = { ...user, twoFactorEnabled: false };
      saveUserSession(updated);
      if (firebaseUid) {
        await syncUserProfileToFirestore(firebaseUid, updated, '');
      }
    },
    [user, firebaseUid, saveUserSession]
  );

  const requestPasswordRecovery = useCallback(async (email: string) => {
    const clean = email.trim().toLowerCase();
    let firebaseSent = false;
    try {
      await sendPasswordResetEmail(firebaseAuth, clean);
      firebaseSent = true;
    } catch {}

    const springRes = await callSpringApi<unknown>(
      '/api/auth/password/forgot',
      {
        method: 'POST',
        body: JSON.stringify({ email: clean }),
      }
    );

    if (!firebaseSent && !springRes.ok) throw new AccountError('Não foi possível solicitar a recuperação.');
    return {
      message: 'Se houver uma conta com esse e-mail, verifique sua caixa de entrada e siga as instruções.',
    };
  }, []);

  const completeSpringPasswordReset = useCallback(async (resetToken: string, newPassword: string) => {
    const res = await callSpringApi('/api/auth/password/reset', {
      method: 'POST',
      body: JSON.stringify({ resetToken: resetToken.trim(), newPassword }),
    });
    if (!res.ok) {
      throw new AccountError('Código de recuperação inválido ou expirado.');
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
        await syncUserProfileToFirestore(firebaseUid, updated, '');
      }
    },
    [user, firebaseUid, saveUserSession]
  );

  const logout = useCallback(async () => {
    setSpringTokens(null, null);
    setFirebaseUid(null);
    saveUserSession(null);
    setPendingTwoFactor(null);
    try {
      await signOut(firebaseAuth);
    } catch {}
  }, [saveUserSession]);

  const [published, setPublished] = useState<{ uid: string; code: string } | null>(null);
  useEffect(() => {
    if (!user || !identityKeys || firebaseUid !== user.userId) {
      setPublished(null);
      return;
    }
    let current = true;
    publishInvite(firestoreDb, firebaseUid, {
      ...user, publicKeyJwk: identityKeys.publicKeyJwk, keyFingerprint: identityKeys.fingerprint,
    }).then(code => {
      if (current) setPublished({ uid: firebaseUid, code });
    }).catch(() => {
      if (current) setPublished(null);
    });
    return () => { current = false; };
  }, [firebaseUid, user, identityKeys]);

  const chatInviteCode = firebaseUid
    ? published?.uid === firebaseUid ? published.code : null
    : loadSpringTokensFromStorage().accessToken ? user?.inviteCode ?? null : null;

  const identity = useIdentity(user?.userId, true);
  const value = useMemo(
    () => ({
      restoring,
      user,
      firebaseUid,
      identity,
      chatInviteCode,
      identityKeys,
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
    }),
    [
      restoring,
      user,
      firebaseUid,
      identity,
      chatInviteCode,
      identityKeys,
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
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
