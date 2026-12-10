import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { MENU_GROUPS_BY_MODULE } from '../data/erpMenuCatalog';
import { RIBBON_MODULES } from '../data/navigationConfig';
import {
  ActiveOverlayKind,
  PrimaryMenuGroup,
  RibbonModuleId,
  WorkspaceTabId,
} from '../types/erp';
import { ErpModuleIcon } from './ErpRibbonIcons';

interface RibbonMenuBarProps {
  activeTabId: WorkspaceTabId;
  activeTabModuleId?: RibbonModuleId;
  openTabIds: ReadonlySet<WorkspaceTabId>;
  activeOverlay: ActiveOverlayKind;
  onOverlayChange: (overlay: ActiveOverlayKind) => void;
  onOpenWindow: (windowId: string) => void;
  onOpenCommandPalette: () => void;
}

export function RibbonMenuBar({
  activeTabId,
  activeTabModuleId,
  openTabIds,
  activeOverlay,
  onOverlayChange,
  onOpenWindow,
  onOpenCommandPalette,
}: RibbonMenuBarProps) {
  const [openModuleId, setOpenModuleId] = useState<RibbonModuleId | null>(null);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [submenuTop, setSubmenuTop] = useState<number>(36);
  const [submenuCascadeRight, setSubmenuCascadeRight] = useState<boolean>(false);

  const ribbonHeaderRef = useRef<HTMLElement>(null);
  const primaryMenuRef = useRef<HTMLDivElement>(null);
  const hoverIntentTimerRef = useRef<number | null>(null);
  const ribbonButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const primaryItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const secondaryItemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const effectiveOpenModuleId = activeOverlay === 'ribbon' ? openModuleId : null;
  const effectiveOpenGroups = effectiveOpenModuleId
    ? (MENU_GROUPS_BY_MODULE[effectiveOpenModuleId] ?? [])
    : [];
  const effectiveActiveGroup = effectiveOpenGroups.find((g) => g.id === activeGroupId);

  const cancelPendingHover = () => {
    if (hoverIntentTimerRef.current !== null) {
      window.clearTimeout(hoverIntentTimerRef.current);
      hoverIntentTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => cancelPendingHover();
  }, []);

  useEffect(() => {
    ribbonButtonRefs.current.length = RIBBON_MODULES.length;
    primaryItemRefs.current.length = effectiveOpenGroups.length;
    secondaryItemRefs.current.length = effectiveActiveGroup?.items.length ?? 0;
  }, [effectiveOpenGroups.length, effectiveActiveGroup?.items.length]);

  useEffect(() => {
    if (effectiveOpenModuleId === null) {
      cancelPendingHover();
      return;
    }

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (ribbonHeaderRef.current && !ribbonHeaderRef.current.contains(target)) {
        cancelPendingHover();
        setOpenModuleId(null);
        setActiveGroupId(null);
        onOverlayChange('none');
      }
    };

    window.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
    };
  }, [effectiveOpenModuleId, onOverlayChange]);

  const closeMenu = () => {
    cancelPendingHover();
    setOpenModuleId(null);
    setActiveGroupId(null);
    if (activeOverlay === 'ribbon') {
      onOverlayChange('none');
    }
  };

  const handleToggleModuleMenu = (modId: RibbonModuleId, opensPalette?: boolean) => {
    cancelPendingHover();
    if (opensPalette) {
      setOpenModuleId(null);
      setActiveGroupId(null);
      onOpenCommandPalette();
      return;
    }

    if (effectiveOpenModuleId === modId) {
      closeMenu();
      return;
    }

    const groups = MENU_GROUPS_BY_MODULE[modId] ?? [];
    if (groups.length === 0) return;
    setOpenModuleId(modId);
    setActiveGroupId(null);
    onOverlayChange('ribbon');
  };

  const handleHoverModuleMenu = (modId: RibbonModuleId, opensPalette?: boolean) => {
    if (effectiveOpenModuleId === null) return;
    cancelPendingHover();
    if (opensPalette) {
      closeMenu();
      return;
    }
    if (effectiveOpenModuleId === modId) return;
    const groups = MENU_GROUPS_BY_MODULE[modId] ?? [];
    if (groups.length === 0) return;
    setOpenModuleId(modId);
    setActiveGroupId(null);
  };

  const applyPrimaryGroupActivation = (
    groupId: string,
    itemsCount: number,
    pointerY: number,
    defaultCascadeRight: boolean
  ) => {
    setActiveGroupId(groupId);
    const menuEl = primaryMenuRef.current;
    if (!menuEl) {
      setSubmenuCascadeRight(defaultCascadeRight);
      return;
    }
    const menuRect = menuEl.getBoundingClientRect();
    const minSubmenuWidth = 390;
    const spaceLeft = menuRect.left;
    const spaceRight = window.innerWidth - menuRect.right;

    let openRight = defaultCascadeRight;
    if (!openRight && spaceLeft < minSubmenuWidth && spaceRight > spaceLeft) {
      openRight = true;
    } else if (openRight && spaceRight < minSubmenuWidth && spaceLeft > spaceRight) {
      openRight = false;
    }
    setSubmenuCascadeRight(openRight);

    const pointerOffsetInMenu = pointerY - menuRect.top;
    const estimatedSubmenuHeight = Math.min(410, 34 + itemsCount * 36);
    const maxBottomAllowed = window.innerHeight - menuRect.top - estimatedSubmenuHeight - 14;
    const idealTop = pointerOffsetInMenu - 18;
    const clampedTop = Math.max(0, Math.min(idealTop, Math.max(0, maxBottomAllowed)));
    setSubmenuTop(Math.round(clampedTop));
  };

  const handleHoverPrimaryGroup = (
    groupId: string,
    itemsCount: number,
    defaultCascadeRight: boolean,
    e: React.MouseEvent<HTMLButtonElement> | React.FocusEvent<HTMLButtonElement>,
    immediate = false
  ) => {
    cancelPendingHover();
    const rowRect = e.currentTarget.getBoundingClientRect();
    const pointerY =
      'clientY' in e && e.clientY > 0
        ? e.clientY
        : rowRect.top + rowRect.height / 2;

    if (immediate || activeGroupId === null || activeGroupId === groupId) {
      applyPrimaryGroupActivation(groupId, itemsCount, pointerY, defaultCascadeRight);
      return;
    }

    hoverIntentTimerRef.current = window.setTimeout(() => {
      hoverIntentTimerRef.current = null;
      applyPrimaryGroupActivation(groupId, itemsCount, pointerY, defaultCascadeRight);
    }, 80);
  };

  const handlePrimaryItemKeyDown = (
    groupIdx: number,
    groups: readonly PrimaryMenuGroup[],
    effectiveCascadeRight: boolean,
    e: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (groups.length === 0) return;
    const enterSecondaryKey = effectiveCascadeRight ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      primaryItemRefs.current[(groupIdx + 1) % groups.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      primaryItemRefs.current[(groupIdx - 1 + groups.length) % groups.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      primaryItemRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      primaryItemRefs.current[groups.length - 1]?.focus();
    } else if (e.key === enterSecondaryKey) {
      e.preventDefault();
      const g = groups[groupIdx];
      if (!g) return;
      const rowRect = e.currentTarget.getBoundingClientRect();
      applyPrimaryGroupActivation(
        g.id,
        g.items.length,
        rowRect.top + rowRect.height / 2,
        effectiveCascadeRight
      );
      window.requestAnimationFrame(() => {
        secondaryItemRefs.current[0]?.focus();
      });
    }
  };

  const handleSecondaryItemKeyDown = (
    itemIdx: number,
    itemsCount: number,
    activePrimaryIdx: number,
    effectiveCascadeRight: boolean,
    e: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (itemsCount === 0) return;
    const backToPrimaryKey = effectiveCascadeRight ? 'ArrowLeft' : 'ArrowRight';
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      secondaryItemRefs.current[(itemIdx + 1) % itemsCount]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      secondaryItemRefs.current[(itemIdx - 1 + itemsCount) % itemsCount]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      secondaryItemRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      secondaryItemRefs.current[itemsCount - 1]?.focus();
    } else if (e.key === backToPrimaryKey) {
      e.preventDefault();
      primaryItemRefs.current[Math.max(0, activePrimaryIdx)]?.focus();
    }
  };

  const handleRibbonButtonKeyDown = (
    modIdx: number,
    isMenuOpen: boolean,
    groupsLength: number,
    e: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    const total = RIBBON_MODULES.length;
    if (total === 0) return;

    if (e.key === 'ArrowDown' && isMenuOpen && groupsLength > 0) {
      e.preventDefault();
      primaryItemRefs.current[0]?.focus();
      return;
    }

    let nextIdx: number | null = null;
    if (e.key === 'ArrowLeft') {
      // Visual RTL: ArrowLeft advances to next module button on the left
      nextIdx = (modIdx + 1) % total;
    } else if (e.key === 'ArrowRight') {
      // Visual RTL: ArrowRight moves back to previous module button on the right
      nextIdx = (modIdx - 1 + total) % total;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = total - 1;
    }

    if (nextIdx === null) return;
    e.preventDefault();
    ribbonButtonRefs.current[nextIdx]?.focus();

    if (effectiveOpenModuleId !== null) {
      const nextMod = RIBBON_MODULES[nextIdx];
      if (nextMod) {
        handleHoverModuleMenu(nextMod.id, nextMod.opensCommandPalette);
      }
    }
  };

  const handleSelectSecondaryWindow = (windowId: string) => {
    cancelPendingHover();
    setOpenModuleId(null);
    setActiveGroupId(null);
    onOverlayChange('none');
    onOpenWindow(windowId);
  };

  return (
    <header
      ref={ribbonHeaderRef}
      className="relative z-40 px-6 pt-2 pb-2 erp-ribbon-crown shrink-0"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 72 72"
          className="absolute top-1 right-1 w-7 h-7 text-[#2563EB]/16"
          fill="none"
        >
          <path d="M68 4 H28 L14 18 V50" stroke="currentColor" strokeWidth="1" />
          <path d="M54 4 L58 8 L54 12 L50 8 Z" fill="currentColor" fillOpacity="0.45" />
        </svg>
        <svg
          viewBox="0 0 72 72"
          className="absolute top-1 left-1 w-7 h-7 text-[#2563EB]/16 -scale-x-100"
          fill="none"
        >
          <path d="M68 4 H28 L14 18 V50" stroke="currentColor" strokeWidth="1" />
          <path d="M54 4 L58 8 L54 12 L50 8 Z" fill="currentColor" fillOpacity="0.45" />
        </svg>
      </div>

      <nav
        aria-label="شريط الوحدات الرئيسي"
        className="relative z-10 max-w-[1640px] mx-auto grid grid-cols-11 gap-2.5"
      >
        {RIBBON_MODULES.map((mod, idx) => {
          const isMenuOpen = effectiveOpenModuleId === mod.id;
          const isActiveTabModule = activeTabId !== 'overview' && activeTabModuleId === mod.id;
          const isActive = isMenuOpen || isActiveTabModule;
          const primaryGroups = MENU_GROUPS_BY_MODULE[mod.id] ?? [];
          const activeGroup = isMenuOpen
            ? primaryGroups.find((g) => g.id === activeGroupId)
            : undefined;

          const cascadeToRight = idx >= 6;
          const activePrimaryIdx = primaryGroups.findIndex((g) => g.id === activeGroupId);
          const effectiveCascadeRight = activeGroup ? submenuCascadeRight : cascadeToRight;

          return (
            <div key={mod.id} className="relative">
              <button
                ref={(el) => {
                  ribbonButtonRefs.current[idx] = el;
                }}
                type="button"
                aria-expanded={mod.opensCommandPalette ? undefined : isMenuOpen}
                aria-haspopup={mod.opensCommandPalette ? 'dialog' : 'menu'}
                onClick={() => handleToggleModuleMenu(mod.id, mod.opensCommandPalette)}
                onMouseEnter={() => handleHoverModuleMenu(mod.id, mod.opensCommandPalette)}
                onKeyDown={(e) =>
                  handleRibbonButtonKeyDown(idx, isMenuOpen, primaryGroups.length, e)
                }
                className={`group relative w-full px-1.5 py-1.5 erp-asym-keycap flex flex-col items-center justify-center gap-1 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                  isActive
                    ? 'erp-keycap-active text-[#1E3A8A]'
                    : 'erp-keycap text-[#0F172A] hover:text-[#1D4ED8]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-0 right-5 left-5 h-[2.5px] rounded-b-full transition-opacity duration-150 ${
                    isActive
                      ? 'bg-gradient-to-l from-[#0EA5E9] via-[#2563EB] to-[#4F46E5] opacity-100'
                      : 'bg-gradient-to-l from-transparent via-[#3B82F6]/75 to-transparent opacity-0 group-hover:opacity-100'
                  }`}
                />

                <div className="h-[40px] flex items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5">
                  <ErpModuleIcon id={mod.id} />
                </div>

                <span className="font-ribbon text-[13px] leading-none whitespace-nowrap shrink-0">
                  {mod.label}
                </span>
              </button>

              {isMenuOpen && primaryGroups.length > 0 && (
                <div
                  ref={primaryMenuRef}
                  role="menu"
                  aria-label={`قائمة ${mod.label}`}
                  onMouseLeave={() => {
                    cancelPendingHover();
                    setActiveGroupId(null);
                  }}
                  className={`absolute top-[calc(100%+7px)] z-50 w-[238px] bg-white border border-[#BFD3EE] shadow-[0_18px_42px_-14px_rgba(15,23,42,0.18)] ${
                    cascadeToRight
                      ? 'left-0 rounded-tl-[4px] rounded-tr-[14px] rounded-br-[14px] rounded-bl-[14px]'
                      : 'right-0 rounded-tr-[4px] rounded-tl-[14px] rounded-bl-[14px] rounded-br-[14px]'
                  }`}
                >
                  <div
                    onMouseEnter={() => {
                      cancelPendingHover();
                      setActiveGroupId(null);
                    }}
                    className={`overflow-hidden ${
                      cascadeToRight
                        ? 'rounded-tl-[3px] rounded-tr-[13px]'
                        : 'rounded-tr-[3px] rounded-tl-[13px]'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="h-[2px] w-full bg-gradient-to-l from-[#0EA5E9] via-[#2563EB] to-[#4F46E5]"
                    />
                    <div className="px-3.5 py-2 erp-panel-header flex items-center justify-between gap-2">
                      <span className="font-display text-[13px] font-bold text-[#0F172A]">
                        {mod.label}
                      </span>
                      <span className="font-mono-num text-[11px] font-semibold text-[#64748B]">
                        {primaryGroups.length} أقسام
                      </span>
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    {primaryGroups.map((group, groupIdx) => {
                      const isGroupActive = activeGroupId === group.id;
                      const rowSideRight = isGroupActive ? effectiveCascadeRight : cascadeToRight;
                      return (
                        <button
                          key={group.id}
                          ref={(el) => {
                            primaryItemRefs.current[groupIdx] = el;
                          }}
                          type="button"
                          role="menuitem"
                          aria-haspopup="menu"
                          aria-expanded={isGroupActive}
                          onMouseEnter={(e) =>
                            handleHoverPrimaryGroup(group.id, group.items.length, cascadeToRight, e)
                          }
                          onFocus={(e) =>
                            handleHoverPrimaryGroup(group.id, group.items.length, cascadeToRight, e, true)
                          }
                          onClick={(e) =>
                            handleHoverPrimaryGroup(group.id, group.items.length, cascadeToRight, e, true)
                          }
                          onKeyDown={(e) =>
                            handlePrimaryItemKeyDown(groupIdx, primaryGroups, rowSideRight, e)
                          }
                          className={`relative flex items-center justify-between gap-2 text-right text-[13px] transition-colors cursor-pointer focus-visible:outline-none ${
                            isGroupActive
                              ? rowSideRight
                                ? 'w-[calc(100%+7px)] -mr-[7px] pr-[19px] pl-3 py-2 bg-[#EFF6FF] text-[#1D4ED8] font-bold rounded-l-[8px] rounded-r-none border-y border-[#BFDBFE]/80 z-20'
                                : 'w-[calc(100%+7px)] -ml-[7px] pl-[19px] pr-3 py-2 bg-[#EFF6FF] text-[#1D4ED8] font-bold rounded-r-[8px] rounded-l-none border-y border-[#BFDBFE]/80 z-20'
                              : 'w-full px-3 py-2 text-[#1E293B] hover:bg-[#F8FAFF] hover:text-[#1D4ED8] font-semibold rounded-[8px] border-y border-transparent'
                          }`}
                        >
                          {isGroupActive && (
                            <span
                              aria-hidden="true"
                              className={`absolute top-0 bottom-0 w-[3px] bg-[#2563EB] ${
                                rowSideRight ? 'right-0' : 'left-0'
                              }`}
                            />
                          )}
                          <span className="truncate">{group.title}</span>
                          <span className="flex items-center gap-1.5 shrink-0">
                            <span className="font-mono-num text-[11px] text-[#64748B]">
                              {group.items.length}
                            </span>
                            {rowSideRight ? (
                              <ChevronRight
                                className={`w-3.5 h-3.5 ${
                                  isGroupActive ? 'text-[#2563EB]' : 'text-slate-400'
                                }`}
                              />
                            ) : (
                              <ChevronLeft
                                className={`w-3.5 h-3.5 ${
                                  isGroupActive ? 'text-[#2563EB]' : 'text-slate-400'
                                }`}
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {activeGroup && (
                    <div
                      role="menu"
                      aria-label={activeGroup.title}
                      onMouseEnter={cancelPendingHover}
                      style={{ top: `${submenuTop}px` }}
                      className={`absolute z-10 min-w-[290px] w-max max-w-[385px] bg-white border border-[#BFD3EE] overflow-hidden ${
                        effectiveCascadeRight
                          ? 'left-[calc(100%-1px)] rounded-l-[4px] rounded-r-[14px] border-l-[#93C5FD] shadow-[10px_14px_32px_-12px_rgba(15,23,42,0.18)]'
                          : 'right-[calc(100%-1px)] rounded-r-[4px] rounded-l-[14px] border-r-[#93C5FD] shadow-[-10px_14px_32px_-12px_rgba(15,23,42,0.18)]'
                      }`}
                    >
                      <div className="px-3.5 py-1.5 bg-[#F8FAFF] border-b border-[#E5EEF9] flex items-center justify-between gap-4">
                        <span className="font-display text-xs font-bold text-[#1E3A8A] truncate">
                          {activeGroup.title}
                        </span>
                        <span className="font-mono-num text-[11px] font-semibold text-[#64748B] shrink-0">
                          {activeGroup.items.length} شاشات
                        </span>
                      </div>

                      <div className="max-h-[380px] overflow-y-auto p-1.5 divide-y divide-slate-100/80">
                        {activeGroup.items.map((item, itemIdx) => {
                          const isWindowActive = activeTabId === item.id;
                          const isWindowOpen = openTabIds.has(item.id as WorkspaceTabId);
                          return (
                            <button
                              key={item.id}
                              ref={(el) => {
                                secondaryItemRefs.current[itemIdx] = el;
                              }}
                              type="button"
                              role="menuitem"
                              onClick={() => handleSelectSecondaryWindow(item.id)}
                              onKeyDown={(e) =>
                                handleSecondaryItemKeyDown(
                                  itemIdx,
                                  activeGroup.items.length,
                                  activePrimaryIdx,
                                  effectiveCascadeRight,
                                  e
                                )
                              }
                              className={`group/item w-full px-3 py-2 rounded-[8px] flex items-center justify-between gap-2 text-right text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-[#EFF6FF] focus-visible:text-[#1D4ED8] ${
                                isWindowActive
                                  ? 'bg-[#EFF6FF] text-[#1D4ED8] font-bold'
                                  : 'text-[#0F172A] hover:bg-[#F5F9FF] hover:text-[#1D4ED8] font-medium'
                              }`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                {isWindowOpen && (
                                  <span
                                    className="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0"
                                    title="نافذة مفتوحة"
                                  />
                                )}
                                <span className="truncate">{item.title}</span>
                              </span>

                              <span className="flex items-center gap-1.5 shrink-0">
                                {item.shortcut && (
                                  <span
                                    className="font-mono-num text-[11px] font-semibold text-[#64748B] group-hover/item:text-[#1D4ED8]"
                                    dir="ltr"
                                  >
                                    {item.shortcut}
                                  </span>
                                )}
                                <ArrowLeft className="w-3 h-3 text-[#2563EB] opacity-0 group-hover/item:opacity-100 transition-opacity" />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </header>
  );
}
