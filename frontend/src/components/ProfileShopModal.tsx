import { IdentityEditor } from './IdentityEditor';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Award, Check, Lock, Sparkles, X } from 'lucide-react';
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

export function ProfileShopModal({ visible, onClose, onOpenAuth }: ProfileShopModalProps) {
  const { palette, isDark } = useThemeAndA11y();
  const { progress, buyShopItem, equipShopItem } = useStudy();
  const { user, chatInviteCode, identity } = useAuth();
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
      ? (isDark ? '#203d34' : '#d4e8da')
      : bannerItem?.previewToken === 'sql-blueprint'
        ? (isDark ? '#263845' : '#dbe6ed')
        : bannerItem?.previewToken === 'cipher-grid'
          ? (isDark ? '#403042' : '#eadfef')
          : (isDark ? '#342923' : '#f4e5d4');

  return (
    <AccessibleDialog
      visible={visible}
      ariaLabel="Perfil e Loja de Personalização por EXP"
      maxWidth={780}
      onClose={onClose}
    >
      <View style={{ width: '100%' }}>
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
            <Text style={{ color: palette.text, fontSize: 16.5, fontWeight: '600' }}>
              Perfil e personalização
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
              <svg aria-hidden="true" width="100%" height="64" viewBox="0 0 700 64" preserveAspectRatio="xMidYMid slice">
                {Array.from({ length: 32 }, (_, i) => (
                  <path key={i} d={`M${i * 32 - 140} 64 l80 -64 80 64`} fill="none" stroke={palette.accent} strokeOpacity=".22" />
                ))}
              </svg>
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
                  {identity.avatar ? <img src={identity.avatar} alt="Foto de perfil" width="48" height="48" style={{ borderRadius: '50%' }} /> :
                  <Text style={{ color: palette.text, fontSize: 18, fontWeight: '600' }}>
                    {(user?.fullName || 'OP').slice(0, 2).toUpperCase()}
                  </Text>}
                </View>

                <View>
                  <Text style={{ color: palette.text, fontSize: 16, fontWeight: '600' }}>
                    {user ? user.fullName : 'Visitante'}
                  </Text>
                  {identity.tag && <Text style={{ color: palette.muted, fontSize: 13 }}>@{identity.tag}</Text>}
                  <Text style={{ color: palette.accent, fontSize: 12.5, fontWeight: '600' }}>
                    {titleItem?.previewToken} • Nível {levelInfo.level}
                  </Text>
                  {user ? (
                    <Text style={{ color: palette.muted, fontSize: 11.5, marginTop: 2 }}>
                      {chatInviteCode ? `Convite: ${chatInviteCode}` : "Confira seu convite em Conversas"}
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
                  <Text style={{ color: palette.success, fontSize: 13.5, fontWeight: '600' }}>
                    {progress.availableExp} EXP disponíveis
                  </Text>
                </View>
                {!user ? (
                  <Pressable accessibilityRole="button" onPress={onOpenAuth}>
                    <Text style={{ color: palette.accent, fontSize: 12, fontWeight: '600' }}>
                      Entrar para salvar o progresso
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          </View>

          {user && identity.ready && <IdentityEditor key={user.userId} />}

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
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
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
                    borderRadius: 10,
                    backgroundColor: active ? palette.accent : palette.elevated,
                    borderWidth: 1,
                    borderColor: active ? palette.accent : palette.border,
                  }}
                >
                  <Text
                    style={{
                      color: active ? palette.bg : palette.text,
                      fontSize: 12.5,
                      fontWeight: '600',
                    }}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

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
                    minWidth: 210,
                    flexBasis: 215,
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
                      <Text style={{ color: palette.muted, fontSize: 10.5, fontWeight: '600', textTransform: 'uppercase' }}>
                        {CATEGORIES.find(cat => cat.id === item.category)?.label}
                      </Text>
                      <Text style={{ color: owned ? palette.success : palette.warning, fontSize: 12, fontWeight: '600' }}>
                        {item.costExp === 0 ? 'Padrão' : `${item.costExp} EXP`}
                      </Text>
                    </View>
                    <Text style={{ color: palette.text, fontSize: 14, fontWeight: '600' }}>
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
                      <Text style={{ color: palette.success, fontSize: 12.5, fontWeight: '600' }}>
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
                        Usar no perfil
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
                          progress.availableExp >= item.costExp ? palette.accent : palette.elevated,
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
                        color={progress.availableExp >= item.costExp ? palette.bg : palette.muted}
                        aria-hidden="true"
                      />
                      <Text
                        style={{
                          color: progress.availableExp >= item.costExp ? palette.bg : palette.muted,
                          fontSize: 12.5,
                          fontWeight: '600',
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
    </AccessibleDialog>
  );
}
