import { describe, expect, it } from 'vitest';
import {
  ALL_ERP_WINDOWS,
  GLOBAL_SHORTCUT_BINDINGS,
  LEGACY_TAB_ALIASES,
  WINDOW_BY_ID,
  isRegisteredWindowId,
  normalizeWindowId,
} from '../erpMenuCatalog';
import { ADAPTIVE_ACCOUNT_SEEDS } from '../seedLedger';
import { SLOTS_COUNT, sanitizeShortcutSlots } from '../../utils/storage';

describe('ERP Catalog, Shortcuts & Storage Schema Integrity', () => {
  it('has unique screen IDs across all modules', () => {
    const seen = new Set<string>();
    for (const win of ALL_ERP_WINDOWS) {
      expect(seen.has(win.id)).toBe(false);
      seen.add(win.id);
    }
    expect(seen.size).toBe(ALL_ERP_WINDOWS.length);
  });

  it('resolves every global shortcut, legacy alias, and executive card target to a valid screen', () => {
    for (const [combo, targetId] of Object.entries(GLOBAL_SHORTCUT_BINDINGS)) {
      expect(WINDOW_BY_ID[targetId], `Invalid target for shortcut ${combo}`).toBeDefined();
    }

    for (const [alias, targetId] of Object.entries(LEGACY_TAB_ALIASES)) {
      expect(WINDOW_BY_ID[targetId], `Invalid target for legacy alias ${alias}`).toBeDefined();
    }

    for (const seed of ADAPTIVE_ACCOUNT_SEEDS) {
      expect(
        isRegisteredWindowId(seed.targetTab),
        `Invalid targetTab on seed ${seed.id}`
      ).toBe(true);
    }
  });

  it('ensures every displayed shortcut badge in menus is actually bound in GLOBAL_SHORTCUT_BINDINGS', () => {
    for (const win of ALL_ERP_WINDOWS) {
      if (!win.shortcut) continue;
      expect(
        GLOBAL_SHORTCUT_BINDINGS[win.shortcut],
        `Shortcut badge ${win.shortcut} on ${win.id} is not wired globally`
      ).toBe(win.id);
    }
  });

  it('sanitizes malformed localStorage shortcut slot arrays cleanly', () => {
    const presets = new Set(['sc-invoice', 'sc-ledger', 'sc-search']);

    const badLength = sanitizeShortcutSlots(['sc-invoice'], presets);
    expect(badLength).toHaveLength(SLOTS_COUNT);
    expect(badLength[0]).toBe('sc-invoice');

    const corruptedItems = Array.from({ length: SLOTS_COUNT }, (_, i) => {
      if (i === 0) return { bad: true };
      if (i === 1) return 12345;
      if (i === 2) return 'nonexistent-screen-xyz';
      if (i === 3) return 'ledger'; // valid legacy alias should normalize cleanly
      if (i === 4) return 'sc-search';
      return null;
    });

    const sanitized = sanitizeShortcutSlots(corruptedItems, presets);
    expect(sanitized).toHaveLength(SLOTS_COUNT);
    expect(sanitized[0]).toBeNull();
    expect(sanitized[1]).toBeNull();
    expect(sanitized[2]).toBeNull();
    expect(sanitized[3]).toBe('ledger-journal-entries');
    expect(sanitized[4]).toBe('sc-search');
    expect(normalizeWindowId('unknown-window-id')).toBeNull();
  });
});
