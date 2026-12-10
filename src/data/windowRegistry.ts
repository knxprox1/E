import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { MODULE_WINDOW_LOADERS, type RegisteredWindowProps } from '../modules';
import { type WorkspaceTabId } from '../types/erp';

export type { RegisteredWindowProps };

const LAZY_CACHE = new Map<
  WorkspaceTabId,
  LazyExoticComponent<ComponentType<RegisteredWindowProps>>
>();

export function getRegisteredWindowComponent(
  tabId: WorkspaceTabId
): LazyExoticComponent<ComponentType<RegisteredWindowProps>> | null {
  const loader = MODULE_WINDOW_LOADERS[tabId];
  if (!loader) return null;

  const cached = LAZY_CACHE.get(tabId);
  if (cached) return cached;

  const LazyScreen = lazy(loader);
  LAZY_CACHE.set(tabId, LazyScreen);
  return LazyScreen;
}
