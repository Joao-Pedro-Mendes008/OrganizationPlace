import React, { useLayoutEffect, useRef } from 'react';
import { Platform, View } from 'react-native';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';

interface AccessibleDialogProps {
  visible: boolean;
  ariaLabel: string;
  maxWidth?: number;
  drawer?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Modern Web Guidance §12: Uses native HTML <dialog> + .showModal() on Web so the browser
 * natively sets background content inert, traps keyboard focus, handles Escape dismissal,
 * and restores focus to the trigger button upon closing.
 */
export function AccessibleDialog({
  visible,
  ariaLabel,
  maxWidth = 600,
  drawer = false,
  onClose,
  children,
}: AccessibleDialogProps) {
  const { palette } = useThemeAndA11y();
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useLayoutEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = dialogRef.current;
    if (!el) return;

    if (visible) {
      if (!el.open) {
        try {
          el.showModal();
        } catch {
          el.setAttribute('open', '');
        }
      }
    }
    return () => el.close();
  }, [visible]);

  if (!visible) return null;

  if (Platform.OS === 'web') {
    return (
      <dialog
        ref={dialogRef}
        aria-label={ariaLabel}
        onCancel={(e) => {
          e.preventDefault();
          onClose();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            onClose();
          }
        }}
        style={{
          width: drawer ? 'min(300px, 94vw)' : 'calc(100% - 24px)',
          ...(drawer && { margin: 0, height: '100dvh' }),
          maxWidth,
          maxHeight: drawer ? '100dvh' : '94dvh',
          padding: 0,
          border: `1px solid ${palette.border}`,
          borderRadius: drawer ? 0 : 10,
          backgroundColor: palette.surface,
          color: palette.text,
          overflowY: 'auto',
          overflowX: 'hidden',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.55)',
        }}
      >
        {children}
      </dialog>
    );
  }

  return (
    <View
      accessibilityRole={'dialog' as never}
      aria-label={ariaLabel}
      style={{
        position: 'absolute',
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
          maxWidth,
          maxHeight: '90%',
          borderRadius: drawer ? 0 : 10,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          overflow: 'hidden',
        }}
      >
        {children}
      </View>
    </View>
  );
}
