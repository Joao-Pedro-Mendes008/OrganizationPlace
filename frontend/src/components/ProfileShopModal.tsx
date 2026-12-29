import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Award, Check, Lock, Sparkles, X } from 'lucide-react';
import { SHOP_CATALOG } from '../data/shopCatalog';
import type { ShopCategory, ShopItem } from '../types/domain';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import { useStudy } from '../context/StudyContext';
import { useAuth } from '../context/AuthContext';
import { computeLevelInfo } from '../utils/gamification';

interface ProfileShopModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

const CATEGORIES: { id: 'all' | ShopCategory; label: string }[] = [
  { id: 'all', label: 'Todos os Produtos' },
  { id: 'frame', label: 'Molduras de Avatar' },
  { id: 'title', label: 'Títulos Técnicos' },
  { id: 'banner', label: 'Banners de Perfil' },
  { id: 'badge', label: 'Insígnias' },
];

export function ProfileShopModal({ visible, onClose, onOpenAuth }: ProfileShopModalProps) {
  const { palette } = useThemeAndA11y();
  const { progress, buyShopItem, equipShopItem } = useStudy();
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | ShopCategory>('all');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const levelInfo = useMemo(() => computeLevelInfo(progress.totalExp), [progress.totalExp]);
  const frameItem = SHOP_CATALOG.find((i) => i.id === progress.equippedFrame);
  const titleItem = SHOP_CATALOG.find((i) => i.id === progress.equippedTitle);
  const bannerItem = SHOP_CATALOG.find((i) => i.id === progress.equippedBanner);

  const filteredItems = useMemo(
    () => SHOP_CATALOG.filter((item) => filter === 'all' || item.category === filter),
    [filter]
  );

  if (!visible) return null;

  const isEquipped = (item: ShopItem) =>
    progress.equippedFrame === item.id ||
    progress.equippedTitle === item.id ||
    progress.equippedBanner === item.id ||
    progress.equippedBadge === item.id;

  const bannerBackground =
    bannerItem?.previewToken === 'matrix-green'
      ? '#0f2d1a'
      : bannerItem?.previewToken === 'sql-blueprint'
        ? '#0c233c'
        : bannerItem?.previewToken === 'cipher-grid'
          ? '#1e1633'
          : '#161b22';

  return (
    <View
      accessibilityRole={'dialog' as never}
      aria-modal={true}
      aria-label="Perfil e Loja de Personalização por EXP"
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
        zIndex: 90,
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: 780,
          maxHeight: '90%',
          borderRadius: 10,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          overflow: 'hidden',
        }}
      >
        {/* Top Dialog Header */}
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
            <Award size={19} color={palette.warning} aria-hidden="true" />
            <Text style={{ color: palette.text, fontSize: 16.5, fontWeight: '700' }}>
              Perfil do Desenvolvedor & Loja de EXP
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar janela de perfil e loja"
            onPress={onClose}
            style={{ padding: 6, borderRadius: 6, backgroundColor: palette.elevated }}
          >
            <X size={17} color={palette.text} aria-hidden="true" />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }}>
          {/* Live Profile Card Preview */}
          <View
            style={{
              borderRadius: 8,
              borderWidth: 1,
              borderColor: palette.border,
              overflow: 'hidden',
              backgroundColor: palette.bg,
            }}
          >
            <View
              style={{
                height: 68,
                backgroundColor: bannerBackground,
                paddingHorizontal: 16,
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#8b949e', fontSize: 11, fontFamily: 'monospace' }}>
                banner://{bannerItem?.id} • rank={levelInfo.rankLabel}
              </Text>
            </View>

            <View
              style={{
                padding: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 27,
                    borderWidth: 3,
                    borderColor: frameItem?.previewToken || palette.border,
                    backgroundColor: palette.elevated,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ color: palette.text, fontSize: 18, fontWeight: '700' }}>
                    {(user?.fullName || 'OP').slice(0, 2).toUpperCase()}
                  </Text>
                </View>

                <View>
                  <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>
                    {user ? user.fullName : 'Visitante Local'}
                  </Text>
                  <Text style={{ color: palette.accent, fontSize: 12.5, fontWeight: '600' }}>
                    {titleItem?.previewToken} • Nível {levelInfo.level}
                  </Text>
                  {user ? (
                    <Text style={{ color: palette.muted, fontSize: 11.5, marginTop: 2 }}>
                      Convite Chat E2EE: {user.inviteCode} • Fingerprint: {user.keyFingerprint}
                    </Text>
                  ) : null}
                </View>
              </View>

              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <View
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 6,
                    backgroundColor: palette.elevated,
                    borderWidth: 1,
                    borderColor: palette.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Sparkles size={14} color={palette.success} aria-hidden="true" />
                  <Text style={{ color: palette.success, fontSize: 13.5, fontWeight: '700' }}>
                    {progress.availableExp} EXP Disponíveis
                  </Text>
                </View>
                {!user ? (
                  <Pressable accessibilityRole="button" onPress={onOpenAuth}>
                    <Text style={{ color: palette.accent, fontSize: 12, fontWeight: '600' }}>
                      Entrar / Cadastrar para salvar na nuvem →
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          </View>

          {errorMsg ? (
            <View
              accessibilityLiveRegion="polite"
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

          {/* Filter Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {CATEGORIES.map((cat) => {
              const active = filter === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  accessibilityRole="button"
                  onPress={() => setFilter(cat.id)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 16,
                    backgroundColor: active ? palette.accent : palette.elevated,
                    borderWidth: 1,
                    borderColor: active ? palette.accent : palette.border,
                  }}
                >
                  <Text
                    style={{
                      color: active ? '#ffffff' : palette.text,
                      fontSize: 12.5,
                      fontWeight: '600',
                    }}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Items Grid */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {filteredItems.map((item) => {
              const owned = progress.ownedShopItems.includes(item.id);
              const equipped = isEquipped(item);

              return (
                <View
                  key={item.id}
                  style={{
                    flexGrow: 1,
                    minWidth: 220,
                    maxWidth: '100%',
                    padding: 14,
                    borderRadius: 8,
                    backgroundColor: palette.bg,
                    borderWidth: 1,
                    borderColor: equipped ? palette.success : palette.border,
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <View style={{ gap: 4 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ color: palette.muted, fontSize: 10.5, fontWeight: '700', textTransform: 'uppercase' }}>
                        {item.category} • {item.rarity}
                      </Text>
                      <Text style={{ color: owned ? palette.success : palette.warning, fontSize: 12, fontWeight: '700' }}>
                        {item.costExp === 0 ? 'Padrão' : `${item.costExp} EXP`}
                      </Text>
                    </View>
                    <Text style={{ color: palette.text, fontSize: 14, fontWeight: '700' }}>
                      {item.name}
                    </Text>
                    <Text style={{ color: palette.muted, fontSize: 12, lineHeight: 17 }}>
                      {item.description}
                    </Text>
                  </View>

                  {equipped ? (
                    <View
                      style={{
                        paddingVertical: 7,
                        borderRadius: 6,
                        backgroundColor: palette.elevated,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <Check size={14} color={palette.success} aria-hidden="true" />
                      <Text style={{ color: palette.success, fontSize: 12.5, fontWeight: '700' }}>
                        Equipado
                      </Text>
                    </View>
                  ) : owned ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        setErrorMsg(null);
                        equipShopItem(item);
                      }}
                      style={{
                        paddingVertical: 7,
                        borderRadius: 6,
                        backgroundColor: palette.elevated,
                        borderWidth: 1,
                        borderColor: palette.border,
                        alignItems: 'center',
                      }}
                    >
                      <Text style={{ color: palette.text, fontSize: 12.5, fontWeight: '600' }}>
                        Equipar no Perfil
                      </Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      onPress={async () => {
                        setErrorMsg(null);
                        const res = await buyShopItem(item);
                        if (!res.ok && res.reason) {
                          setErrorMsg(res.reason);
                        }
                      }}
                      style={{
                        paddingVertical: 7,
                        borderRadius: 6,
                        backgroundColor:
                          progress.availableExp >= item.costExp ? '#238636' : palette.elevated,
                        borderWidth: 1,
                        borderColor: palette.border,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <Lock
                        size={13}
                        color={progress.availableExp >= item.costExp ? '#ffffff' : palette.muted}
                        aria-hidden="true"
                      />
                      <Text
                        style={{
                          color: progress.availableExp >= item.costExp ? '#ffffff' : palette.muted,
                          fontSize: 12.5,
                          fontWeight: '700',
                        }}
                      >
                        Desbloquear ({item.costExp} EXP)
                      </Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
