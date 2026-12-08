import { useRef, useState } from 'react';
import { AddIcon, ArrowDownIcon, EllipsisIcon, LightbulbIcon } from 'tdesign-icons-react';

import {
  Button,
  Collapsible,
  GLASS_RADIUS,
  GlassGroup,
  GlassSurface,
  Menu,
  MenuItem,
  MenuSeparator,
  Popover,
  ScrollEdge,
  Segmented,
  Switch,
} from '@ddrl/ui';

import { RuleList, Section, Specimen } from './stage';
import { useAppearance } from './useAppearance';

const SURFACES: { variant: 'regular' | 'clear' | 'thick'; note: string }[] = [
  { variant: 'regular', note: '菜单、气泡、输入区与底部抽屉' },
  { variant: 'clear', note: '显式指定的更清透表面' },
  { variant: 'thick', note: '长列表面板与历史侧栏，防止底部泛灰' },
];

const LINES = Array.from({ length: 18 }, (_, index) =>
  index % 3 === 0
    ? `第 ${index + 1} 段：玻璃之下滚过的内容，接近标题栏时应当渐渐变柔和。`
    : index % 3 === 1
      ? 'Text that scrolls under a floating bar softens progressively with no hard seam.'
      : '代码片段 const glass = { variant: "regular" }，以及穿行于胶囊下方的文字。'
);

export function Glass() {
  const { material, theme, setTheme } = useAppearance();
  const [variant, setVariant] = useState<'regular' | 'clear' | 'thick'>('regular');
  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    el.scrollTo({ top: nearBottom ? 0 : el.scrollHeight, behavior: 'smooth' });
  };

  return (
    <>
      <Section id="surface">
        {material === 'clear' ? (
          <p className="text-label text-muted-foreground">
            当前材质为「清透」：regular 与 clear 收为 clear，thick 仅退一档至 regular
            以维持长列表可读性。
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-3">
          {SURFACES.map((surface) => (
            <GlassSurface
              key={surface.variant}
              variant={surface.variant}
              radius={GLASS_RADIUS.panel}
              className="p-4"
            >
              <p className="text-body font-medium">{surface.variant}</p>
              <p className="mt-1 text-xs text-muted-foreground">{surface.note}</p>
            </GlassSurface>
          ))}
        </div>

        <Specimen plain label="浮动表面与单层不叠透原则">
          <div className="mb-3">
            <Segmented
              value={variant}
              onChange={setVariant}
              options={[
                { value: 'regular', label: 'regular' },
                { value: 'clear', label: 'clear' },
                { value: 'thick', label: 'thick' },
              ]}
            />
          </div>
          <GlassSurface variant={variant} radius={GLASS_RADIUS.sheet} className="p-6">
            <p className="text-title font-semibold">浮动表面 · {variant}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              悬停或聚焦时，Chromium
              内核启用超椭圆位移图折射背后内容；其他浏览器保持磨砂与九宫格高光边。
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <GlassGroup>
                <Button variant="glass" size="icon" aria-label="新建">
                  <AddIcon className="size-5" />
                </Button>
                <Menu
                  align="end"
                  trigger={
                    <Button variant="glass" size="icon" aria-label="更多">
                      <EllipsisIcon className="size-5" />
                    </Button>
                  }
                >
                  <MenuItem>设置</MenuItem>
                  <MenuItem>导出此对话</MenuItem>
                  <MenuSeparator />
                  <MenuItem checked>跟随系统</MenuItem>
                  <MenuItem checked={false}>浅色</MenuItem>
                  <MenuItem checked={false}>深色</MenuItem>
                </Menu>
              </GlassGroup>
              <Popover
                side="bottom"
                trigger={
                  <Button variant="glass" size="sm">
                    <LightbulbIcon className="size-4" />
                    模型
                  </Button>
                }
              >
                <p className="font-medium">qwen3:8b</p>
                <p className="mt-1 text-muted-foreground">思考 · 工具 · 32K 上下文</p>
              </Popover>
              <Button variant="prominent" size="sm">
                发送
              </Button>
            </div>
          </GlassSurface>
        </Specimen>

        <GlassSurface variant="thick" radius={GLASS_RADIUS.float} className="p-4">
          <p className="pb-1 text-xs text-muted-foreground">
            thick · 动态高度下的九宫格边缘高光跟随
          </p>
          <div className="flex items-center justify-between py-2">
            <span>联网检索</span>
            <Switch checked={wifi} onCheckedChange={setWifi} aria-label="联网检索" />
          </div>
          <div className="flex items-center justify-between py-2">
            <span>本地工具</span>
            <Switch checked={bluetooth} onCheckedChange={setBluetooth} aria-label="本地工具" />
          </div>
          <div className="flex items-center justify-between gap-3 py-2">
            <span>主题</span>
            <Segmented
              value={theme}
              onChange={setTheme}
              options={[
                { value: 'system', label: '跟随系统' },
                { value: 'light', label: '浅色' },
                { value: 'dark', label: '深色' },
              ]}
            />
          </div>
          <Collapsible title="展开查看高度过渡">
            <p className="pb-2 text-sm text-muted-foreground">
              面板展开时玻璃高度逐帧变化，高光边采用九宫格切片拉伸，始终贴合外圆角而不重绘画布。
            </p>
            <p className="pb-2 text-sm text-muted-foreground">
              折射位移图在尺寸稳定 120ms 后重新拟合，避免开合动画期间出现帧率抖动。
            </p>
          </Collapsible>
        </GlassSurface>

        <Specimen label="材质使用准则">
          <RuleList
            items={[
              [
                '同一层只放一块玻璃',
                '玻璃容器内嵌按钮用 variant="glass" 或收进 GlassGroup，禁止两层玻璃叠透发糊',
              ],
              [
                '圆角只引 GLASS_RADIUS',
                '除胶囊 999 外禁止手写数字；同时传入 pad 以派生同心 --inner-radius',
              ],
              [
                '无障碍自动实色降级',
                '着色档（solid）、系统减少透明度或高对比模式下自动退化为实色底与描边',
              ],
            ]}
          />
        </Specimen>
      </Section>

      <Section id="scroll-edge">
        <div className="relative h-96 overflow-hidden rounded-sheet border border-line">
          <div ref={scrollRef} className="h-full overflow-y-auto px-6 pt-(--overlay-inset) pb-24">
            {LINES.map((line, index) => (
              <p key={index} className="py-1.5 text-body leading-relaxed">
                {line}
              </p>
            ))}
          </div>
          <ScrollEdge edge="top" />
          <ScrollEdge edge="bottom" />
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-(--bar-h) items-center gap-2 px-3">
            <div className="pointer-events-auto">
              <GlassGroup>
                <Button variant="glass" size="icon" aria-label="菜单">
                  <EllipsisIcon className="size-5" />
                </Button>
              </GlassGroup>
            </div>
            <div className="flex-1 truncate text-body font-semibold">滚动边缘</div>
          </div>
          <div className="absolute right-4 bottom-4 z-30">
            <GlassSurface radius={999} pressable className="size-10">
              <button
                type="button"
                aria-label="滚动到底部或顶部"
                onClick={scrollToBottom}
                className="flex size-full items-center justify-center outline-none"
              >
                <ArrowDownIcon className="size-5" />
              </button>
            </GlassSurface>
          </div>
        </div>
        <Specimen label="空间几何契约">
          <RuleList
            items={[
              ['四层递进模糊', '2px → 4px → 6px → 10px 遮罩逐层提前结束，消除模糊与正文的分界线'],
              [
                '顶栏与正文安全距',
                '顶栏高 56px（--bar-h），渐隐高 72px（--edge-h），正文顶距取 --overlay-inset',
              ],
              [
                '分层独立淡出',
                '收起时只淡出各模糊子层并切换 visibility，不给外层设透明度以免产生 Backdrop Root',
              ],
            ]}
          />
        </Specimen>
      </Section>
    </>
  );
}
