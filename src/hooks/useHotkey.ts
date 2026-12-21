import { useEffect } from 'react';

type HotkeyCallback = () => void;

interface UseHotkeyOptions {
  target?: Document;
}

export function useHotkey(
  combo: string,
  callback: HotkeyCallback,
  options: UseHotkeyOptions = {}
) {
  const { target = document } = options;

  useEffect(() => {
    const normalizedCombo = combo.toLowerCase().trim();

    const keydownHandler = (event: KeyboardEvent) => {
      // Don't trigger if typing in an input/textarea
      const targetElement = event.target as HTMLElement;
      if (
        targetElement.tagName === 'INPUT' ||
        targetElement.tagName === 'TEXTAREA' ||
        (targetElement as any)?.isContentEditable
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      const parts = normalizedCombo.split('+').map((p) => p.trim()).filter(Boolean);
      const wantedKey = parts[parts.length - 1];

      const wantsMod = parts.includes('mod');
      const wantsCtrl = wantsMod || parts.includes('ctrl') || parts.includes('control');
      const wantsMeta = wantsMod || parts.includes('meta');
      const wantsShift = parts.includes('shift');
      const wantsAlt = parts.includes('alt');

      // "mod" = Ctrl no Linux/Windows e Cmd no macOS
      const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
      const modPressed = wantsMod
        ? isMac
          ? event.metaKey
          : event.ctrlKey
        : true;

      const matches =
        key === wantedKey &&
        modPressed &&
        (parts.includes('ctrl') || parts.includes('control')
          ? event.ctrlKey
          : true) &&
        (parts.includes('meta') ? event.metaKey : true) &&
        (wantsShift ? event.shiftKey : !event.shiftKey) &&
        (wantsAlt ? event.altKey : !event.altKey);

      if (matches) {
        event.preventDefault();
        callback();
      }
    };

    target.addEventListener('keydown', keydownHandler);

    return () => {
      target.removeEventListener('keydown', keydownHandler);
    };
  }, [combo, callback, target]);
}