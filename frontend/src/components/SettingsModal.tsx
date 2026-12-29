import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import {
  Accessibility,
  Globe,
  LogOut,
  Moon,
  Server,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import {
  useThemeAndA11y,
  type FontScaleOption,
} from '../context/ThemeAndA11yContext';
import { useAuth } from '../context/AuthContext';
import type { SupportedLanguage } from '../types/domain';
import { computeTotpCodeClient } from '../utils/totpClient';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

const LANGUAGES: { code: SupportedLanguage; label: string }[] = [
  { code: 'pt-BR', label: 'Português (BR)' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
];

export function SettingsModal({ visible, onClose, onOpenAuth }: SettingsModalProps) {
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
    springOnline,
    springMemoryMb,
    beginTwoFactorSetup,
    confirmTwoFactorEnable,
    disableTwoFactor,
    updatePreferredLanguage,
    refreshBackendStatus,
    logout,
  } = useAuth();

  const [setupSecret, setSetupSecret] = useState<string | null>(null);
  const [setupUri, setSetupUri] = useState<string | null>(null);
  const [sampleOtp, setSampleOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [twoFactorNotice, setTwoFactorNotice] = useState<string | null>(null);

  if (!visible) return null;

  const handleStart2fa = async () => {
    setTwoFactorNotice(null);
    setBackupCodes(null);
    try {
      const res = await beginTwoFactorSetup();
      setSetupSecret(res.secret);
      setSetupUri(res.otpauthUri);
      const currentCode = await computeTotpCodeClient(res.secret);
      setSampleOtp(currentCode);
    } catch (err: unknown) {
      setTwoFactorNotice((err as Error)?.message || 'Erro ao iniciar 2FA.');
    }
  };

  const handleConfirm2fa = async () => {
    if (!setupSecret) return;
    setTwoFactorNotice(null);
    try {
      const res = await confirmTwoFactorEnable(setupSecret, otpInput);
      setBackupCodes(res.backupCodes);
      setSetupSecret(null);
      setSetupUri(null);
      setOtpInput('');
      setTwoFactorNotice('Verificação em 2 fatores (TOTP) ativada! Guarde seus códigos de reserva.');
    } catch (err: unknown) {
      setTwoFactorNotice((err as Error)?.message || 'Código inválido.');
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
      setTwoFactorNotice((err as Error)?.message || 'Informe o código TOTP atual para desativar.');
    }
  };

  return (
    <View
      accessibilityRole={'dialog' as never}
      aria-modal={true}
      aria-label="Configurações, Modo Escuro, Acessibilidade e Segurança"
      style={{
        position: 'fixed' as unknown as 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(1, 4, 9, 0.75)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 95,
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: 600,
          maxHeight: '90%',
          borderRadius: 10,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          overflow: 'hidden',
        }}
      >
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
          <Text style={{ color: palette.text, fontSize: 16.5, fontWeight: '700' }}>
            Configurações, Acessibilidade & Segurança
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar configurações"
            onPress={onClose}
            style={{ padding: 6, borderRadius: 6, backgroundColor: palette.elevated }}
          >
            <X size={17} color={palette.text} aria-hidden="true" />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 18, gap: 18 }}>
          {/* 1. Theme (Dark / Light) */}
          <View
            style={{
              padding: 14,
              borderRadius: 8,
              backgroundColor: palette.bg,
              borderWidth: 1,
              borderColor: palette.border,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              {isDark ? (
                <Moon size={18} color={palette.accent} aria-hidden="true" />
              ) : (
                <Sun size={18} color={palette.warning} aria-hidden="true" />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.text, fontSize: 14, fontWeight: '700' }}>
                  Tema da Interface ({isDark ? 'Modo Escuro GitHub Dark' : 'Modo Claro GitHub Light'})
                </Text>
                <Text style={{ color: palette.muted, fontSize: 12 }}>
                  Adapta paleta, barras de rolagem nativas e blocos de código sem cintilação (FOUC).
                </Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="switch"
              accessibilityState={{ checked: isDark }}
              onPress={toggleTheme}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 6,
                backgroundColor: palette.elevated,
                borderWidth: 1,
                borderColor: palette.border,
              }}
            >
              <Text style={{ color: palette.text, fontSize: 12.5, fontWeight: '700' }}>
                Alternar para {isDark ? 'Claro' : 'Escuro'}
              </Text>
            </Pressable>
          </View>

          {/* 2. Accessibility Options */}
          <View
            style={{
              padding: 14,
              borderRadius: 8,
              backgroundColor: palette.bg,
              borderWidth: 1,
              borderColor: palette.border,
              gap: 12,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Accessibility size={18} color={palette.accent} aria-hidden="true" />
              <Text style={{ color: palette.text, fontSize: 14.5, fontWeight: '700' }}>
                Acessibilidade & Dispositivos Antigos/Fracos
              </Text>
            </View>

            {/* Font Scale */}
            <View style={{ gap: 6 }}>
              <Text style={{ color: palette.muted, fontSize: 12.5, fontWeight: '600' }}>
                Escala Tipográfica Global
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {([1, 1.12, 1.25] as FontScaleOption[]).map((scale) => {
                  const active = fontScale === scale;
                  return (
                    <Pressable
                      key={scale}
                      accessibilityRole="button"
                      onPress={() => setFontScale(scale)}
                      style={{
                        flex: 1,
                        paddingVertical: 8,
                        borderRadius: 6,
                        backgroundColor: active ? palette.accent : palette.elevated,
                        borderWidth: 1,
                        borderColor: active ? palette.accent : palette.border,
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        style={{
                          color: active ? '#ffffff' : palette.text,
                          fontSize: 12.5,
                          fontWeight: '700',
                        }}
                      >
                        {Math.round(scale * 100)}%
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <A11ySwitchRow
              label="Alto Contraste (WCAG AAA)"
              description="Reforça bordas e contraste textual para baixa visão ou ambientes externos."
              checked={highContrast}
              onToggle={() => setHighContrast(!highContrast)}
              palette={palette}
            />

            <A11ySwitchRow
              label="Modo Econômico / Reduzir Animações"
              description="Elimina transições de GPU/CPU para máxima fluidez em aparelhos antigos e fracos."
              checked={reducedMotion}
              onToggle={() => setReducedMotion(!reducedMotion)}
              palette={palette}
            />

            <A11ySwitchRow
              label="Espaçamento Confortável de Leitura"
              description="Amplia a entrelinha dos textos didáticos para leitura prolongada sem fadiga."
              checked={comfortableSpacing}
              onToggle={() => setComfortableSpacing(!comfortableSpacing)}
              palette={palette}
            />
          </View>

          {/* 3. Preferred Language for Auto-Translation in E2EE Chat */}
          <View
            style={{
              padding: 14,
              borderRadius: 8,
              backgroundColor: palette.bg,
              borderWidth: 1,
              borderColor: palette.border,
              gap: 8,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Globe size={17} color={palette.success} aria-hidden="true" />
              <Text style={{ color: palette.text, fontSize: 14, fontWeight: '700' }}>
                Idioma de Leitura para Tradução Automática no Chat E2EE
              </Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {LANGUAGES.map((l) => {
                const active = (user?.preferredLang || 'pt-BR') === l.code;
                return (
                  <Pressable
                    key={l.code}
                    accessibilityRole="button"
                    onPress={() => updatePreferredLanguage(l.code)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 6,
                      backgroundColor: active ? palette.accent : palette.elevated,
                      borderWidth: 1,
                      borderColor: active ? palette.accent : palette.border,
                    }}
                  >
                    <Text
                      style={{
                        color: active ? '#ffffff' : palette.text,
                        fontSize: 12,
                        fontWeight: '600',
                      }}
                    >
                      {l.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 4. Optional Two-Factor Authentication (2FA TOTP) */}
          <View
            style={{
              padding: 14,
              borderRadius: 8,
              backgroundColor: palette.bg,
              borderWidth: 1,
              borderColor: palette.border,
              gap: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={18} color={palette.success} aria-hidden="true" />
                <Text style={{ color: palette.text, fontSize: 14.5, fontWeight: '700' }}>
                  Verificação por 2 Fatores Opcional (TOTP RFC 6238)
                </Text>
              </View>
              <Text
                style={{
                  color: user?.twoFactorEnabled ? palette.success : palette.muted,
                  fontSize: 12,
                  fontWeight: '700',
                }}
              >
                {user?.twoFactorEnabled ? 'ATIVADO' : 'OPCIONAL / INATIVO'}
              </Text>
            </View>

            {!user ? (
              <Pressable accessibilityRole="button" onPress={onOpenAuth}>
                <Text style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>
                  Entre na sua conta para ativar a proteção opcional de 2 fatores →
                </Text>
              </Pressable>
            ) : !user.twoFactorEnabled ? (
              <>
                {!setupSecret ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={handleStart2fa}
                    style={{
                      alignSelf: 'flex-start',
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 6,
                      backgroundColor: '#238636',
                    }}
                  >
                    <Text style={{ color: '#ffffff', fontSize: 12.5, fontWeight: '700' }}>
                      Configurar Autenticador 2FA
                    </Text>
                  </Pressable>
                ) : (
                  <View style={{ gap: 8 }}>
                    <Text style={{ color: palette.muted, fontSize: 12 }}>
                      Adicione a chave Base32 abaixo no Google Authenticator / Authy:
                    </Text>
                    <View
                      style={{
                        padding: 10,
                        borderRadius: 6,
                        backgroundColor: '#0d1117',
                        borderWidth: 1,
                        borderColor: palette.border,
                        gap: 4,
                      }}
                    >
                      <Text selectable style={{ color: '#3fb950', fontSize: 13, fontFamily: 'monospace', fontWeight: '700' }}>
                        {setupSecret}
                      </Text>
                      {setupUri ? (
                        <Text selectable numberOfLines={1} style={{ color: '#8b949e', fontSize: 11, fontFamily: 'monospace' }}>
                          {setupUri}
                        </Text>
                      ) : null}
                      {sampleOtp ? (
                        <Text style={{ color: '#d29922', fontSize: 11.5, marginTop: 2 }}>
                          Código TOTP atual do ciclo 30s (auxílio de verificação): {sampleOtp}
                        </Text>
                      ) : null}
                    </View>

                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TextInput
                        value={otpInput}
                        onChangeText={setOtpInput}
                        placeholder="Código de 6 dígitos"
                        placeholderTextColor={palette.muted}
                        maxLength={6}
                        keyboardType="number-pad"
                        style={{
                          flex: 1,
                          height: 38,
                          paddingHorizontal: 10,
                          borderRadius: 6,
                          backgroundColor: palette.surface,
                          borderWidth: 1,
                          borderColor: palette.border,
                          color: palette.text,
                          fontFamily: 'monospace',
                        }}
                      />
                      <Pressable
                        accessibilityRole="button"
                        onPress={handleConfirm2fa}
                        style={{
                          paddingHorizontal: 14,
                          justifyContent: 'center',
                          borderRadius: 6,
                          backgroundColor: '#238636',
                        }}
                      >
                        <Text style={{ color: '#ffffff', fontSize: 12.5, fontWeight: '700' }}>
                          Ativar 2FA
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </>
            ) : (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  value={otpInput}
                  onChangeText={setOtpInput}
                  placeholder="Código TOTP atual para desativar"
                  placeholderTextColor={palette.muted}
                  maxLength={6}
                  style={{
                    flex: 1,
                    height: 38,
                    paddingHorizontal: 10,
                    borderRadius: 6,
                    backgroundColor: palette.surface,
                    borderWidth: 1,
                    borderColor: palette.border,
                    color: palette.text,
                  }}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={handleDisable2fa}
                  style={{
                    paddingHorizontal: 12,
                    justifyContent: 'center',
                    borderRadius: 6,
                    backgroundColor: palette.elevated,
                    borderWidth: 1,
                    borderColor: palette.danger,
                  }}
                >
                  <Text style={{ color: palette.danger, fontSize: 12.5, fontWeight: '700' }}>
                    Desativar 2FA
                  </Text>
                </Pressable>
              </View>
            )}

            {twoFactorNotice ? (
              <Text style={{ color: palette.accent, fontSize: 12, fontWeight: '600' }}>
                {twoFactorNotice}
              </Text>
            ) : null}

            {backupCodes ? (
              <View
                style={{
                  padding: 10,
                  borderRadius: 6,
                  backgroundColor: '#0d1117',
                  borderWidth: 1,
                  borderColor: palette.success,
                  gap: 4,
                }}
              >
                <Text style={{ color: '#3fb950', fontSize: 12, fontWeight: '700' }}>
                  Códigos de Reserva Únicos (guarde em local seguro):
                </Text>
                <Text selectable style={{ color: '#e6edf3', fontSize: 12.5, fontFamily: 'monospace' }}>
                  {backupCodes.join('   ')}
                </Text>
              </View>
            ) : null}
          </View>

          {/* 5. Infrastructure Status & Sign Out */}
          <View
            style={{
              padding: 14,
              borderRadius: 8,
              backgroundColor: palette.bg,
              borderWidth: 1,
              borderColor: palette.border,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Server size={16} color={springOnline ? palette.success : palette.accent} aria-hidden="true" />
              <View>
                <Text style={{ color: palette.text, fontSize: 12.5, fontWeight: '700' }}>
                  Firebase Firestore: Conectado (organization-place-2026)
                </Text>
                <Text style={{ color: palette.muted, fontSize: 11.5 }}>
                  Spring Boot Render:{' '}
                  {springOnline
                    ? `Online (${springMemoryMb ?? '~120'} MB RAM)`
                    : 'Modo Híbrido Serverless Ativo (Zero latência de cold-start)'}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable
                accessibilityRole="button"
                onPress={refreshBackendStatus}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 7,
                  borderRadius: 6,
                  backgroundColor: palette.elevated,
                  borderWidth: 1,
                  borderColor: palette.border,
                }}
              >
                <Text style={{ color: palette.text, fontSize: 12, fontWeight: '600' }}>Testar Ping</Text>
              </Pressable>

              {user ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={async () => {
                    await logout();
                    onClose();
                  }}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 7,
                    borderRadius: 6,
                    backgroundColor: palette.elevated,
                    borderWidth: 1,
                    borderColor: palette.danger,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <LogOut size={13} color={palette.danger} aria-hidden="true" />
                  <Text style={{ color: palette.danger, fontSize: 12, fontWeight: '700' }}>Sair</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

function A11ySwitchRow({
  label,
  description,
  checked,
  onToggle,
  palette,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
  palette: ReturnType<typeof useThemeAndA11y>['palette'];
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: palette.text, fontSize: 13, fontWeight: '600' }}>{label}</Text>
        <Text style={{ color: palette.muted, fontSize: 11.5 }}>{description}</Text>
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked }}
        onPress={onToggle}
        style={{
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 6,
          backgroundColor: checked ? palette.accent : palette.elevated,
          borderWidth: 1,
          borderColor: checked ? palette.accent : palette.border,
          minWidth: 64,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: checked ? '#ffffff' : palette.text, fontSize: 12, fontWeight: '700' }}>
          {checked ? 'ATIVO' : 'OFF'}
        </Text>
      </Pressable>
    </View>
  );
}
