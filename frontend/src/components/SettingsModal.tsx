import { accountMessage } from '../utils/accountError';
import React, { useState } from 'react';
import './settings.css';
import { Accessibility, Globe, LogOut, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { useThemeAndA11y, type FontScaleOption } from '../context/ThemeAndA11yContext';
import { useAuth } from '../context/AuthContext';
import type { SupportedLanguage } from '../types/domain';
import { AccessibleDialog } from './AccessibleDialog';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

const LANGUAGES: { code: SupportedLanguage; label: string }[] = [
  { code: 'pt-BR', label: 'Português (BR)' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
];

export function SettingsModal({ visible, onClose }: SettingsModalProps) {
  const {
    isDark,
    toggleTheme,
    fontScale,
    setFontScale,
    highContrast,
    setHighContrast,
    reducedMotion,
    setReducedMotion,
    comfortableSpacing,
    setComfortableSpacing,
    palette,
  } = useThemeAndA11y();

  const {
    user,
    beginTwoFactorSetup,
    confirmTwoFactorEnable,
    disableTwoFactor,
    updatePreferredLanguage,
    logout,
  } = useAuth();

  const [setupSecret, setSetupSecret] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [twoFactorNotice, setTwoFactorNotice] = useState<string | null>(null);

  const [section, choose] = useState('Aparência');
  if (!visible || !user) return null;

  const handleStart2fa = async () => {
    setTwoFactorNotice(null);
    setBackupCodes(null);
    try {
      const res = await beginTwoFactorSetup();
      setSetupSecret(res.secret);
    } catch (err: unknown) {
      setTwoFactorNotice(accountMessage(err, 'Não foi possível iniciar a verificação.'));
    }
  };

  const handleConfirm2fa = async () => {
    if (!setupSecret) return;
    setTwoFactorNotice(null);
    try {
      const res = await confirmTwoFactorEnable(setupSecret, otpInput);
      setBackupCodes(res.backupCodes);
      setSetupSecret(null);
      setOtpInput('');
      setTwoFactorNotice('Verificação ativada. Guarde seus códigos de reserva.');
    } catch (err: unknown) {
      setTwoFactorNotice(accountMessage(err, 'Código inválido.'));
    }
  };

  const handleDisable2fa = async () => {
    setTwoFactorNotice(null);
    try {
      await disableTwoFactor(otpInput);
      setOtpInput('');
      setBackupCodes(null);
      setTwoFactorNotice('Verificação em 2 fatores desativada.');
    } catch (err: unknown) {
      setTwoFactorNotice(accountMessage(err, 'Informe o código TOTP atual para desativar.'));
    }
  };

  const style = Object.fromEntries(
    Object.entries(palette).map(([k, v]) => ['--op-' + k, v]),
  ) as React.CSSProperties;
  const sections = [
    ['Aparência', Sun],
    ['Leitura', Accessibility],
    ['Idioma', Globe],
    ['Segurança', ShieldCheck],
  ] as const;
  const switches = [
    ['Alto contraste', 'Realça textos, botões e contornos.', highContrast, setHighContrast],
    ['Reduzir movimento', 'Limita as animações da interface.', reducedMotion, setReducedMotion],
    ['Mais espaçamento', 'Aumenta a distância entre linhas.', comfortableSpacing, setComfortableSpacing],
  ] as const;
  return (
    <AccessibleDialog visible ariaLabel="Configurações" maxWidth={720} onClose={onClose}>
      <div className="preferences" style={style}>
        <header>
          <h2>Configurações</h2>
          <button aria-label="Fechar configurações" onClick={onClose}>
            <X size={19} />
          </button>
        </header>
        <div className="pref-body">
          <nav>
            {sections.map(([label, Icon]) => (
              <button key={label} aria-pressed={section === label} onClick={() => choose(label)}>
                <Icon size={17} />
                {label}
              </button>
            ))}
          </nav>
          <section>
            {section === 'Aparência' && (
              <>
                <h3>Tema da interface</h3>
                <p>Escolha o fundo para todas as telas.</p>
                <div className="pref-options">
                  {(
                    [
                      ['Claro', Sun, false],
                      ['Escuro', Moon, true],
                    ] as const
                  ).map(([name, Icon, dark]) => (
                    <button
                      key={name}
                      aria-pressed={dark === isDark}
                      onClick={() => {
                        if (isDark !== dark) toggleTheme();
                      }}
                    >
                      <span className={dark ? 'theme-sample night' : 'theme-sample'} aria-hidden>
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                      <span>
                        <Icon size={16} />
                        {name}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {section === 'Leitura' && (
              <>
                <h3>Tamanho do texto</h3>
                <div className="pref-scale">
                  {([1, 1.12, 1.25] as FontScaleOption[]).map((n) => (
                    <button key={n} aria-pressed={fontScale === n} onClick={() => setFontScale(n)}>
                      {Math.round(n * 100)}%
                    </button>
                  ))}
                </div>
                {switches.map(([name, detail, checked, set]) => (
                  <button
                    className="pref-row"
                    key={name}
                    role="switch"
                    aria-checked={checked}
                    onClick={() => set(!checked)}
                  >
                    <span>
                      {name}
                      <small>{detail}</small>
                    </span>
                    <i />
                  </button>
                ))}
              </>
            )}
            {section === 'Idioma' && (
              <>
                <h3>Idioma das conversas</h3>
                <p>Selecione o idioma de preferência para a tradução das mensagens.</p>
                <select
                  aria-label="Idioma das conversas"
                  value={user.preferredLang}
                  onChange={(e) => updatePreferredLanguage(e.target.value as SupportedLanguage)}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </>
            )}
            {section === 'Segurança' && (
              <>
                <h3>Verificação em duas etapas</h3>
                <p>
                  {user.twoFactorEnabled
                    ? 'Ativa. Para desativar, confirme o código atual.'
                    : 'Use um aplicativo autenticador para gerar um código a cada login.'}
                </p>
                {setupSecret && (
                  <p>
                    Adicione esta chave ao autenticador <strong>{setupSecret}</strong>
                  </p>
                )}
                {user.twoFactorEnabled || setupSecret ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (user.twoFactorEnabled) handleDisable2fa();
                      else handleConfirm2fa();
                    }}
                  >
                    <input
                      required
                      pattern="[0-9]{6}"
                      aria-label="Código do autenticador"
                      autoComplete="one-time-code"
                      placeholder="Código de 6 dígitos"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                    />
                    <button>{user.twoFactorEnabled ? 'Desativar' : 'Ativar'} verificação</button>
                  </form>
                ) : (
                  <button onClick={handleStart2fa}>Configurar autenticador</button>
                )}
                <p role="status">{twoFactorNotice}</p>
                {backupCodes && (
                  <p>
                    Guarde seus códigos de reserva em um lugar seguro.{' '}
                    <strong>{backupCodes.join('  ')}</strong>
                  </p>
                )}
              </>
            )}
          </section>
        </div>
        <footer>
          <span>
            {user.fullName}
            <small>{user.email}</small>
          </span>
          <button onClick={logout}>
            <LogOut size={17} />
            Sair da conta
          </button>
        </footer>
      </div>
    </AccessibleDialog>
  );
}
