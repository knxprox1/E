import type { ComponentType } from 'react';
import type { WorkspaceTab, WorkspaceTabId } from '../types/erp';

export interface RegisteredWindowProps {
  tab: WorkspaceTab;
  onGoHome: () => void;
  onCloseWindow: (tabId: WorkspaceTabId) => void;
  onDirtyChange?: (tabId: WorkspaceTabId, dirty: boolean) => void;
}

export type LazyWindowLoader = () => Promise<{
  default: ComponentType<RegisteredWindowProps>;
}>;

export type ModuleWindowLoaderMap = Partial<Record<WorkspaceTabId, LazyWindowLoader>>;

/**
 * Domain-sliced lazy module loader registries.
 * Future screens should live under `src/modules/<domain>/<Screen>.tsx`
 * and register their lazy loader in the corresponding module map below.
 */
const sysadminLoaders: ModuleWindowLoaderMap = {};
const ledgerLoaders: ModuleWindowLoaderMap = {};
const checksLoaders: ModuleWindowLoaderMap = {};
const inventoryLoaders: ModuleWindowLoaderMap = {};
const distributionLoaders: ModuleWindowLoaderMap = {};
const tradeLoaders: ModuleWindowLoaderMap = {};
const posLoaders: ModuleWindowLoaderMap = {};
const smsLoaders: ModuleWindowLoaderMap = {};
const suitesLoaders: ModuleWindowLoaderMap = {};
const securityLoaders: ModuleWindowLoaderMap = {};

export const MODULE_WINDOW_LOADERS: ModuleWindowLoaderMap = {
  ...sysadminLoaders,
  ...ledgerLoaders,
  ...checksLoaders,
  ...inventoryLoaders,
  ...distributionLoaders,
  ...tradeLoaders,
  ...posLoaders,
  ...smsLoaders,
  ...suitesLoaders,
  ...securityLoaders,
};
