import { accountMessage } from '../utils/accountError';
import React, { useState } from 'react';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Books, Brand, Loading } from './Welcome';

type AuthTab = 'login' | 'register' | 'recovery';

export function AuthPage({ register }: { register: boolean }) {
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

  const [tab, setTab] = useState<AuthTab>(register ? 'register' : 'login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [otpCode, setOtpCode] = useState('');
  const [showReset, setShowReset] = useState(false);
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');

  const [loginMethod, setLoginMethod] = useState<'google' | 'email'>();
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoginMethod('email');
    setBusy(true);
    try {
      await loginAccount(email, password);
    } catch (err: unknown) {
      setErrorMsg(accountMessage(err, 'Falha na autenticação.'));
    } finally {
      setLoginMethod(undefined);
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
    } catch (err: unknown) {
      setErrorMsg(accountMessage(err, 'Falha ao criar conta.'));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoginMethod('google');
    setBusy(true);
    try {
      await loginWithGoogle();
    } catch (err: unknown) {
      const msg = (err as { code?: string; message?: string })?.code || '';
      if (msg.includes('unauthorized-domain')) {
        setErrorMsg('O login com Google está indisponível aqui. Tente entrar com e-mail e senha.');
      } else if (!msg.includes('popup-closed-by-user')) {
        setErrorMsg(accountMessage(err, 'Não foi possível concluir o login com Google.'));
      }
    } finally {
      setLoginMethod(undefined);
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
    } catch (err: unknown) {
      setErrorMsg(accountMessage(err, 'Código 2FA inválido.'));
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
      setShowReset(false);
      setResetTokenInput('');
    } catch (err: unknown) {
      setErrorMsg(accountMessage(err, 'Não foi possível iniciar recuperação.'));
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
      setShowReset(false);
      setResetTokenInput('');
      setNewResetPassword('');
      setInfoMsg('Senha redefinida e sessões antigas revogadas! Faça login com a nova senha.');
      setTab('login');
    } catch (err: unknown) {
      setErrorMsg(accountMessage(err, 'Confira o código de recuperação.'));
    } finally {
      setBusy(false);
    }
  };

  const signup = tab === 'register';
  const reset = tab === 'recovery';
  if (busy)
    return (
      <Loading
        message={
          loginMethod === 'google'
            ? 'Aguardando o Google'
            : pendingTwoFactor
              ? 'Conferindo o código'
              : reset
                ? 'Processando a recuperação'
                : signup
                  ? 'Criando sua conta'
                  : 'Verificando seus dados'
        }
      />
    );
  const toggle = (
    <button
      type="button"
      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
      onClick={() => setShowPassword(!showPassword)}
    >
      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );
  function changeTab(value: AuthTab) {
    setTab(value);
    setShowReset(false);
    setErrorMsg(null);
    setInfoMsg(null);
    setPassword('');
    setShowPassword(false);
  }
  return (
    <main id="main-study-content" tabIndex={-1} className="op-access">
      <aside>
        <Brand />
        <Books />
        <p>Java · Python · JavaScript e TypeScript · MySQL · Git e GitHub</p>
      </aside>
      <section>
        <a
          className="op-back"
          href="/"
          onClick={() => {
            if (pendingTwoFactor) cancelTwoFactorChallenge();
          }}
        >
          <ArrowLeft size={15} /> Início
        </a>
        <h1>
          {pendingTwoFactor
            ? 'Confirme sua identidade'
            : reset
              ? 'Recupere sua senha'
              : signup
                ? 'Crie sua conta'
                : 'Acesse sua conta'}
        </h1>
        {errorMsg && (
          <p className="op-error" role="alert">
            {errorMsg}
          </p>
        )}
        {infoMsg && <p role="status">{infoMsg}</p>}
        {pendingTwoFactor ? (
          <form onSubmit={handleVerify2faSubmit}>
            <p>Digite o código do aplicativo autenticador ou use um código de reserva.</p>
            <label>
              Código de verificação
              <input
                required
                value={otpCode}
                autoComplete="one-time-code"
                onChange={(e) => setOtpCode(e.target.value)}
              />
            </label>
            <button className="op-action">Confirmar código</button>
            <button
              type="button"
              onClick={() => {
                cancelTwoFactorChallenge();
                changeTab('login');
              }}
            >
              Cancelar
            </button>
          </form>
        ) : reset ? (
          <>
            {showReset ? (
              <form onSubmit={handleCompleteSpringReset}>
                <label>
                  Código de recuperação
                  <input
                    required
                    value={resetTokenInput}
                    onChange={(e) => setResetTokenInput(e.target.value)}
                  />
                </label>
                <label>
                  Nova senha
                  <input
                    required
                    type="password"
                    minLength={8}
                    autoComplete="new-password"
                    value={newResetPassword}
                    onChange={(e) => setNewResetPassword(e.target.value)}
                  />
                </label>
                <button className="op-action">Redefinir senha</button>
              </form>
            ) : (
              <form onSubmit={handleRecoverySubmit}>
                <label>
                  E-mail da conta
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <button className="op-action">Enviar instruções</button>
                <button type="button" onClick={() => setShowReset(true)}>
                  Já tenho um código
                </button>
              </form>
            )}
            <button onClick={() => changeTab('login')}>Voltar para o login</button>
          </>
        ) : (
          <>
            <p>
              {signup ? 'Já tem uma conta? ' : 'Primeira vez aqui? '}
              <a href={signup ? '/login' : '/cadastro'}>{signup ? 'Entrar' : 'Criar conta'}</a>
            </p>
            <button className="op-google" onClick={handleGoogleSignIn}>
              <svg viewBox="0 0 24 24" width="18" aria-hidden>
                <circle
                  cx="12"
                  cy="12"
                  r="9"
                  strokeWidth="4"
                  fill="none"
                  stroke="#4285f4"
                  strokeDasharray="13 44"
                  strokeDashoffset="0"
                />
                {['#34a853', '#fbbc05', '#ea4335'].map((c, i) => (
                  <circle
                    key={c}
                    cx="12"
                    cy="12"
                    r="9"
                    strokeWidth="4"
                    fill="none"
                    stroke={c}
                    strokeDasharray={(i === 0 ? '16' : i === 1 ? '7' : '15') + ' 57'}
                    strokeDashoffset={[-12, -28, -35][i]}
                  />
                ))}
                <path d="M12 12h11" stroke="#4285f4" strokeWidth="4" />
              </svg>
              Continuar com Google
            </button>
            <div className="op-divider">ou use seu e-mail</div>
            <form onSubmit={signup ? handleRegisterSubmit : handleLoginSubmit}>
              {signup && (
                <label>
                  Nome completo
                  <input
                    required
                    minLength={2}
                    name="name"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </label>
              )}
              <label>
                E-mail
                <input
                  required
                  name="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              {signup && (
                <label>
                  Telefone com DDD
                  <input
                    required
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="(11) 98765-4321"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>
              )}
              <div>
                <div className="op-pass">
                  <label htmlFor="op-password">Senha</label>
                  {!signup && (
                    <button type="button" onClick={() => changeTab('recovery')}>
                      Esqueci minha senha
                    </button>
                  )}
                </div>
                <div className="op-field">
                  <input
                    id="op-password"
                    required
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete={signup ? 'new-password' : 'current-password'}
                    placeholder={signup ? 'Pelo menos 8 caracteres' : ''}
                    minLength={signup ? 8 : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  {toggle}
                </div>
              </div>
              <button type="submit" className="op-action">
                {signup ? 'Criar conta' : 'Entrar'}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
