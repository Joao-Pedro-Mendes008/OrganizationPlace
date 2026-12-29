import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, X } from 'lucide-react';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  visible: boolean;
  onClose: () => void;
}

type AuthTab = 'login' | 'register' | 'recovery';

export function AuthModal({ visible, onClose }: AuthModalProps) {
  const { palette } = useThemeAndA11y();
  const {
    pendingTwoFactor,
    registerAccount,
    loginAccount,
    loginWithGoogle,
    verifyTwoFactorChallenge,
    cancelTwoFactorChallenge,
    requestPasswordRecovery,
    completeSpringPasswordReset,
  } = useAuth();

  const [tab, setTab] = useState<AuthTab>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [otpCode, setOtpCode] = useState('');
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!visible && !pendingTwoFactor) return null;

  const inputStyle: React.CSSProperties = {
    width: '100%',
    height: 40,
    padding: '0 12px',
    borderRadius: 6,
    backgroundColor: palette.bg,
    border: `1px solid ${palette.border}`,
    color: palette.text,
    fontSize: 14,
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    color: palette.text,
    fontSize: 12.5,
    fontWeight: 600,
    marginBottom: 4,
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const res = await loginAccount(email, password);
      if (!res.requiresTwoFactor) {
        onClose();
      }
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Falha na autenticação.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (phone.replace(/\D/g, '').length < 8) {
      setErrorMsg('Informe um número de telefone válido com DDD.');
      return;
    }
    setBusy(true);
    try {
      await registerAccount({ fullName, email, password, phone });
      onClose();
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Falha ao criar conta.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const res = await loginWithGoogle();
      if (!res.requiresTwoFactor) {
        onClose();
      }
    } catch (err: unknown) {
      const msg = (err as { code?: string; message?: string })?.code || '';
      if (msg.includes('unauthorized-domain')) {
        setErrorMsg(
          'Domínio aguardando autorização OAuth no Console Firebase (Authentication > Settings > Authorized domains).'
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        setErrorMsg((err as Error)?.message || 'Não foi possível concluir o login com Google.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleVerify2faSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      await verifyTwoFactorChallenge(otpCode);
      setOtpCode('');
      onClose();
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Código 2FA inválido.');
    } finally {
      setBusy(false);
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const res = await requestPasswordRecovery(email);
      setInfoMsg(res.message);
      if (res.springResetToken) {
        setResetTokenInput(res.springResetToken);
      }
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Não foi possível iniciar recuperação.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteSpringReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      await completeSpringPasswordReset(resetTokenInput, newResetPassword);
      setInfoMsg('Senha redefinida e sessões antigas revogadas! Faça login com a nova senha.');
      setTab('login');
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Token inválido.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View
      accessibilityRole={'dialog' as never}
      aria-modal={true}
      aria-label="Autenticação Segura OrganizationPlace"
      style={{
        position: 'fixed' as unknown as 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(1, 4, 9, 0.78)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 95,
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: 440,
          maxHeight: '92%',
          borderRadius: 10,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <View
          style={{
            paddingHorizontal: 18,
            paddingVertical: 14,
            borderBottomWidth: 1,
            borderBottomColor: palette.border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Lock size={17} color={palette.success} aria-hidden="true" />
            <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>
              {pendingTwoFactor
                ? 'Verificação em 2 Fatores (2FA)'
                : tab === 'register'
                  ? 'Criar Conta Profissional'
                  : tab === 'recovery'
                    ? 'Recuperação de Senha'
                    : 'Entrar no OrganizationPlace'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar autenticação"
            onPress={() => {
              cancelTwoFactorChallenge();
              onClose();
            }}
            style={{ padding: 6, borderRadius: 6, backgroundColor: palette.elevated }}
          >
            <X size={16} color={palette.text} aria-hidden="true" />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 18, gap: 14 }}>
          {errorMsg ? (
            <View
              role="alert"
              style={{
                padding: 10,
                borderRadius: 6,
                backgroundColor: palette.bg,
                borderWidth: 1,
                borderColor: palette.danger,
              }}
            >
              <Text style={{ color: palette.danger, fontSize: 12.5, fontWeight: '600' }}>
                {errorMsg}
              </Text>
            </View>
          ) : null}

          {infoMsg ? (
            <View
              accessibilityLiveRegion="polite"
              style={{
                padding: 10,
                borderRadius: 6,
                backgroundColor: palette.bg,
                borderWidth: 1,
                borderColor: palette.success,
              }}
            >
              <Text style={{ color: palette.success, fontSize: 12.5, fontWeight: '600' }}>
                {infoMsg}
              </Text>
            </View>
          ) : null}

          {/* 2FA STEP-UP VERIFICATION (Modern Web Guidance single input with inputmode="numeric" & autocomplete="one-time-code") */}
          {pendingTwoFactor ? (
            <form onSubmit={handleVerify2faSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label htmlFor="otp-2fa-input" style={labelStyle}>
                  Código de verificação de 6 dígitos (ou código de reserva)
                </label>
                <p
                  id="otp-2fa-hint"
                  style={{ color: palette.muted, fontSize: 12, margin: '0 0 8px 0' }}
                >
                  Abra seu app autenticador (Google Authenticator / Authy) para concluir o acesso de{' '}
                  {pendingTwoFactor.pendingProfile.email}.
                </p>
                <input
                  id="otp-2fa-input"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={9}
                  aria-describedby="otp-2fa-hint"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  required
                  style={{
                    ...inputStyle,
                    fontFamily: 'ui-monospace, monospace',
                    fontSize: 18,
                    letterSpacing: '0.25em',
                    height: 46,
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                style={{
                  height: 40,
                  borderRadius: 6,
                  border: 'none',
                  backgroundColor: '#238636',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: 'pointer',
                }}
              >
                {busy ? 'Verificando...' : 'Confirmar Código 2FA'}
              </button>
            </form>
          ) : (
            <>
              {/* Mode Switcher */}
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: tab === 'login' }}
                  onPress={() => {
                    setTab('login');
                    setErrorMsg(null);
                  }}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    borderRadius: 6,
                    backgroundColor: tab === 'login' ? palette.elevated : palette.bg,
                    borderWidth: 1,
                    borderColor: tab === 'login' ? palette.accent : palette.border,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: palette.text, fontSize: 13, fontWeight: '600' }}>Entrar</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: tab === 'register' }}
                  onPress={() => {
                    setTab('register');
                    setErrorMsg(null);
                  }}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    borderRadius: 6,
                    backgroundColor: tab === 'register' ? palette.elevated : palette.bg,
                    borderWidth: 1,
                    borderColor: tab === 'register' ? palette.accent : palette.border,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: palette.text, fontSize: 13, fontWeight: '600' }}>
                    Cadastrar
                  </Text>
                </Pressable>
              </View>

              {/* GOOGLE OAUTH BUTTON */}
              {tab !== 'recovery' ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={handleGoogleSignIn}
                  disabled={busy}
                  style={{
                    height: 40,
                    borderRadius: 6,
                    backgroundColor: palette.elevated,
                    borderWidth: 1,
                    borderColor: palette.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  <ShieldCheck size={16} color={palette.accent} aria-hidden="true" />
                  <Text style={{ color: palette.text, fontSize: 13.5, fontWeight: '600' }}>
                    Continuar com Google (Importa Perfil Automaticamente)
                  </Text>
                </Pressable>
              ) : null}

              {/* SIGN IN FORM */}
              {tab === 'login' ? (
                <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label htmlFor="signin-email" style={labelStyle}>
                      E-mail
                    </label>
                    <input
                      id="signin-email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      spellCheck={false}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label htmlFor="signin-password" style={labelStyle}>
                        Senha
                      </label>
                      <button
                        type="button"
                        onClick={() => setTab('recovery')}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: palette.accent,
                          fontSize: 12,
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        Esqueceu a senha?
                      </button>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <input
                        id="signin-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{ ...inputStyle, paddingRight: 40 }}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                        onClick={() => setShowPassword((s) => !s)}
                        style={{
                          position: 'absolute',
                          right: 8,
                          top: 8,
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: palette.muted,
                        }}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    style={{
                      height: 40,
                      borderRadius: 6,
                      border: 'none',
                      backgroundColor: '#238636',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: 14,
                      cursor: 'pointer',
                      marginTop: 4,
                    }}
                  >
                    {busy ? 'Autenticando...' : 'Entrar'}
                  </button>
                </form>
              ) : null}

              {/* REGISTRATION FORM — STRICTLY ONLY 4 REQUESTED FIELDS: Nome completo, Email, Senha, Número de telefone */}
              {tab === 'register' ? (
                <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                  <div>
                    <label htmlFor="reg-fullname" style={labelStyle}>
                      Nome completo
                    </label>
                    <input
                      id="reg-fullname"
                      name="fullname"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      minLength={2}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-email" style={labelStyle}>
                      E-mail
                    </label>
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      spellCheck={false}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-password" style={labelStyle}>
                      Senha
                    </label>
                    <span
                      id="reg-pwd-hint"
                      style={{ display: 'block', color: palette.muted, fontSize: 11.5, marginBottom: 4 }}
                    >
                      Mínimo de 8 caracteres (protegida com BCrypt no backend).
                    </span>
                    <div style={{ position: 'relative' }}>
                      <input
                        id="reg-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        aria-describedby="reg-pwd-hint"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={8}
                        style={{ ...inputStyle, paddingRight: 40 }}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                        onClick={() => setShowPassword((s) => !s)}
                        style={{
                          position: 'absolute',
                          right: 8,
                          top: 8,
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: palette.muted,
                        }}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-phone" style={labelStyle}>
                      Número de telefone
                    </label>
                    <span
                      id="reg-phone-hint"
                      style={{ display: 'block', color: palette.muted, fontSize: 11.5, marginBottom: 4 }}
                    >
                      Armazenado com hash HMAC-SHA256 e criptografia AES-256-GCM.
                    </span>
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      aria-describedby="reg-phone-hint"
                      placeholder="+55 (11) 98765-4321"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      style={inputStyle}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    style={{
                      height: 40,
                      borderRadius: 6,
                      border: 'none',
                      backgroundColor: '#238636',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: 14,
                      cursor: 'pointer',
                      marginTop: 4,
                    }}
                  >
                    {busy ? 'Protegendo dados e criando conta...' : 'Criar Conta Segura'}
                  </button>
                </form>
              ) : null}

              {/* PASSWORD RECOVERY */}
              {tab === 'recovery' ? (
                <View style={{ gap: 12 }}>
                  <form onSubmit={handleRecoverySubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div>
                      <label htmlFor="rec-email" style={labelStyle}>
                        E-mail cadastrado para recuperação
                      </label>
                      <input
                        id="rec-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={inputStyle}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      style={{
                        height: 38,
                        borderRadius: 6,
                        border: 'none',
                        backgroundColor: palette.accent,
                        color: '#ffffff',
                        fontWeight: 700,
                        fontSize: 13.5,
                        cursor: 'pointer',
                      }}
                    >
                      <Mail size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                      Enviar E-mail / Gerar Token de Recuperação
                    </button>
                  </form>

                  {resetTokenInput ? (
                    <form
                      onSubmit={handleCompleteSpringReset}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        paddingTop: 10,
                        borderTop: `1px solid ${palette.border}`,
                      }}
                    >
                      <div>
                        <label htmlFor="rec-token" style={labelStyle}>
                          Token de Redefinição Spring Boot (15 min)
                        </label>
                        <input
                          id="rec-token"
                          type="text"
                          value={resetTokenInput}
                          onChange={(e) => setResetTokenInput(e.target.value)}
                          required
                          style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }}
                        />
                      </div>
                      <div>
                        <label htmlFor="rec-new-pwd" style={labelStyle}>
                          Nova Senha (revoga tokens JWT anteriores)
                        </label>
                        <input
                          id="rec-new-pwd"
                          type="password"
                          autoComplete="new-password"
                          minLength={8}
                          value={newResetPassword}
                          onChange={(e) => setNewResetPassword(e.target.value)}
                          required
                          style={inputStyle}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={busy}
                        style={{
                          height: 38,
                          borderRadius: 6,
                          border: 'none',
                          backgroundColor: '#238636',
                          color: '#ffffff',
                          fontWeight: 700,
                          fontSize: 13.5,
                          cursor: 'pointer',
                        }}
                      >
                        <KeyRound size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                        Redefinir Senha Agora
                      </button>
                    </form>
                  ) : null}

                  <Pressable accessibilityRole="button" onPress={() => setTab('login')}>
                    <Text style={{ color: palette.accent, fontSize: 12.5, fontWeight: '600' }}>
                      ← Voltar para o Login
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </>
          )}
        </ScrollView>
      </View>
    </View>
  );
}
