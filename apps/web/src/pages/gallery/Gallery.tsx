import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { AppToaster, Badge, Button, ScrollEdge, Segmented, TooltipProvider } from '@ddrl/ui';

import '../../../../../packages/chat/src/i18n';

import { AppearanceProvider } from './appearance';
import { AtomsControls } from './atomsControls';
import { AtomsSurfaces } from './atomsSurfaces';
import {
  GROUPS,
  resolveSectionId,
  SECTION_IDS,
  sectionOf,
  type GroupId,
  type SectionId,
} from './catalog';
import { Audit } from './audit';
import { Colors } from './colors';
import { Evolution } from './evolution';
import { Forms } from './forms';
import { Glass } from './glass';
import { Modals } from './modals';
import { Motion } from './motion';
import { Product } from './product';
import { Quotes } from './quotes';
import { Radius } from './radius';
import { Control, NavButton, PillarHeader } from './stage';
import { Typography } from './typography';
import {
  useAppearance,
  type Bg,
  type Level,
  type Material,
  type Refraction,
  type Theme,
} from './useAppearance';

type TierFilter = 'all' | GroupId;

const TIER_OPTIONS: { value: TierFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'guidelines', label: '设计规范' },
  { value: 'atoms', label: '原子组件' },
  { value: 'blocks', label: '块级组件' },
  { value: 'insights', label: '工程与演进' },
];

const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
];
const LEVELS: { value: Level; label: string }[] = [
  { value: 'clear', label: '透明' },
  { value: 'regular', label: '标准' },
  { value: 'solid', label: '着色' },
];
const MATERIALS: { value: Material; label: string }[] = [
  { value: 'regular', label: '常规' },
  { value: 'clear', label: '清透' },
];
const REFRACTIONS: { value: Refraction; label: string }[] = [
  { value: 'rest', label: '静止' },
  { value: 'interactive', label: '交互' },
  { value: 'always', label: '始终' },
];
const BACKGROUNDS: { value: Bg; label: string }[] = [
  { value: 'none', label: '无' },
  { value: 'sky', label: '天空' },
  { value: 'aurora', label: '极光' },
  { value: 'dusk', label: '暮色' },
];

export default function Gallery() {
  return (
    <AppearanceProvider>
      <TooltipProvider>
        <AppToaster />
        <GalleryFrame />
      </TooltipProvider>
    </AppearanceProvider>
  );
}

function GalleryFrame() {
  const appearance = useAppearance();
  const [tier, setTier] = useState<TierFilter>('all');
  const [active, setActive] = useState<SectionId>(() => {
    const resolved = resolveSectionId(window.location.hash.slice(1));
    return resolved ?? 'color';
  });

  const visibleGroups = useMemo(
    () => (tier === 'all' ? GROUPS : GROUPS.filter((group) => group.id === tier)),
    [tier]
  );

  const visibleIds = useMemo(
    () => visibleGroups.flatMap((group) => group.items.map((item) => item.id)),
    [visibleGroups]
  );

  useEffect(() => {
    const syncHash = () => {
      const resolved = resolveSectionId(window.location.hash.slice(1));
      if (!resolved) return;
      const meta = sectionOf(resolved);
      if (meta && tier !== 'all' && meta.groupId !== tier) {
        setTier('all');
      }
      setActive(resolved);
      requestAnimationFrame(() => {
        document.getElementById(resolved)?.scrollIntoView({ block: 'start' });
      });
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 挂载与外部 hash 变更时对齐锚点
  }, []);

  useEffect(() => {
    const nodes = visibleIds
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null);
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) seen.add(entry.target.id);
          else seen.delete(entry.target.id);
        }
        const next = SECTION_IDS.find((id) => seen.has(id));
        if (next) setActive(next);
      },
      { rootMargin: '-18% 0px -58% 0px', threshold: [0, 0.2] }
    );
    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, [visibleIds]);

  const open = (id: SectionId) => {
    const meta = sectionOf(id);
    if (meta && tier !== 'all' && meta.groupId !== tier) {
      setTier('all');
    }
    setActive(id);
    history.replaceState(null, '', `#${id}`);
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const selectTier = (next: TierFilter) => {
    setTier(next);
    if (next === 'all') return;
    const group = GROUPS.find((entry) => entry.id === next);
    const first = group?.items[0]?.id;
    if (first && !group.items.some((item) => item.id === active)) {
      setActive(first);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const showGuidelines = tier === 'all' || tier === 'guidelines';
  const showAtoms = tier === 'all' || tier === 'atoms';
  const showBlocks = tier === 'all' || tier === 'blocks';
  const showInsights = tier === 'all' || tier === 'insights';

  return (
    <div className="chat-canvas flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col overflow-y-auto border-r border-line px-3 py-5 md:flex">
        <div className="px-2">
          <p className="text-title font-semibold">界面规范与组件</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Chrome 侧边栏与网页版共用的设计 token、交互契约与组件样板
          </p>
        </div>
        <nav className="mt-5 space-y-5">
          {visibleGroups.map((group) => (
            <div key={group.id}>
              <div className="flex items-center justify-between px-2 pb-1">
                <span className="text-xs font-semibold text-muted-foreground">{group.label}</span>
                <span className="text-micro text-muted-foreground">{group.items.length}</span>
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavButton
                    key={item.id}
                    active={active === item.id}
                    className="block w-full truncate"
                    onClick={() => open(item.id)}
                  >
                    {item.label}
                  </NavButton>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="mt-auto pt-6">
          <Link
            to="/"
            className="block rounded-control px-2 py-1.5 text-label text-muted-foreground transition-colors duration-150 hover:bg-fill hover:text-foreground"
          >
            返回网站首页
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-30 px-4 py-3 sm:px-6">
          <ScrollEdge edge="top" className="z-0" />
          <div className="relative flex flex-col gap-3">
            <nav className="flex gap-1 overflow-x-auto md:hidden">
              {visibleIds.map((id) => {
                const item = sectionOf(id);
                if (!item) return null;
                return (
                  <NavButton
                    key={item.id}
                    active={active === item.id}
                    className="shrink-0"
                    onClick={() => open(item.id)}
                  >
                    {item.label}
                  </NavButton>
                );
              })}
            </nav>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5" data-testid="controls">
              <Control label="层级">
                <Segmented value={tier} onChange={selectTier} options={TIER_OPTIONS} />
              </Control>
              <Control label="外观">
                <Segmented
                  value={appearance.theme}
                  onChange={appearance.setTheme}
                  options={THEMES}
                />
              </Control>
              <Control label="透明度">
                <Segmented
                  value={appearance.level}
                  onChange={appearance.setLevel}
                  options={LEVELS}
                />
              </Control>
              <Control label="材质">
                <Segmented
                  value={appearance.material}
                  onChange={appearance.setMaterial}
                  options={MATERIALS}
                />
              </Control>
              <Control label="折射">
                <Segmented
                  value={appearance.refraction}
                  onChange={appearance.setRefraction}
                  options={REFRACTIONS}
                />
              </Control>
              <Control label="背景">
                <Segmented
                  value={appearance.bg}
                  onChange={appearance.setBg}
                  options={BACKGROUNDS}
                />
              </Control>
              {!appearance.isDefault ? (
                <Button size="sm" variant="ghost" onClick={appearance.reset}>
                  重置外观
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 pt-2 pb-24 sm:px-6">
          <section className="rounded-card border border-line bg-background/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-title font-semibold">对答如流 · 交互规范与组件库</h1>
              <Badge variant="outline">{SECTION_IDS.length} 个规范与样板</Badge>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              本页是整个项目唯一的界面规范与组件样板间。新增或改动界面时先在此确认外观、深浅色、液态玻璃与交互状态，再接入具体业务，保证同一件事只有一种做法。
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {GROUPS.map((group) => {
                const selected = tier === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => selectTier(selected ? 'all' : group.id)}
                    className={`rounded-control border p-3 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand/40 ${
                      selected ? 'border-brand bg-fill-hover' : 'border-line hover:bg-fill'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-label font-semibold">{group.label}</span>
                      <span className="text-xs text-muted-foreground">{group.items.length} 项</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {group.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {showGuidelines ? (
            <div className="flex flex-col gap-10">
              <PillarHeader id="guidelines" />
              <Colors />
              <Typography />
              <Radius />
              <Glass />
              <Motion />
            </div>
          ) : null}

          {showAtoms ? (
            <div className="flex flex-col gap-10">
              <PillarHeader id="atoms" />
              <AtomsControls />
              <AtomsSurfaces />
            </div>
          ) : null}

          {showBlocks ? (
            <div className="flex flex-col gap-10">
              <PillarHeader id="blocks" />
              <Forms />
              <Product />
              <Quotes />
              <Modals />
            </div>
          ) : null}

          {showInsights ? (
            <div className="flex flex-col gap-10">
              <PillarHeader id="insights" />
              <Audit />
              <Evolution />
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
