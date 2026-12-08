import { useState } from 'react';
import { AddIcon, PlayIcon, RefreshIcon } from 'tdesign-icons-react';

import {
  Badge,
  Button,
  GLASS_RADIUS,
  GlassGroup,
  GlassSurface,
  MOTION_MS,
  usePresence,
} from '@ddrl/ui';

import { RuleList, Section, Specimen } from './stage';

const TIERS = [
  {
    name: 'fast',
    ms: MOTION_MS.fast,
    token: '--duration-fast · duration-150',
    curve: 'ease-out',
    durationClass: 'duration-150',
    usage: '悬停染色、边框高亮，以及所有浮层和卡片的退场动画',
  },
  {
    name: 'base',
    ms: MOTION_MS.base,
    token: '--duration-base · duration-220',
    curve: 'var(--ease-out)',
    durationClass: 'duration-220',
    usage: '玻璃折射渐显、折叠高度展开、按钮颜色与阴影过渡',
  },
  {
    name: 'slow',
    ms: MOTION_MS.slow,
    token: '--duration-slow · duration-380',
    curve: 'var(--ease-spring)',
    durationClass: 'duration-380',
    usage: '玻璃浮层弹簧缩放进场（glass-pop-in）、二级页面推入推回',
  },
] as const;

export function Motion() {
  const [moved, setMoved] = useState(false);
  const [cardOpen, setCardOpen] = useState(true);
  const presence = usePresence(cardOpen);

  return (
    <Section id="motion">
      <Specimen
        label="三档动效时长"
        note="全站禁止出现 150 / 220 / 380 以外的 duration-*；退场固定使用 fast 档"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">
            CSS 使用 var(--duration-fast/base/slow)，脚本统一引用 MOTION_MS
          </span>
          <Button size="sm" variant="secondary" onClick={() => setMoved((prev) => !prev)}>
            <PlayIcon className="size-4" />
            触发对比
          </Button>
        </div>
        <div className="space-y-2.5 pt-1">
          {TIERS.map((tier) => (
            <div key={tier.name} className="rounded-control bg-fill p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {tier.name} · {tier.ms}ms
                  </Badge>
                  <span className="text-xs text-muted-foreground">{tier.token}</span>
                </div>
                <span className="text-xs text-muted-foreground">{tier.usage}</span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-fill-hover p-0.5">
                <div
                  className={`h-full w-16 rounded-full bg-brand transition-transform ${tier.durationClass}`}
                  style={{
                    transitionTimingFunction:
                      tier.name === 'slow' ? 'var(--ease-spring)' : 'var(--ease-out)',
                    transform: moved ? 'translateX(140%)' : 'translateX(0)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </Specimen>

      <Specimen
        label="物理按压与浮层进出场编排"
        note="按住拖拽胶囊体验弹性拉伸；切换浮层观察 380ms 弹入与 150ms 退场"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 rounded-control border border-line p-3">
            <p className="text-label font-medium">按压反馈（usePress）</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              胶囊按钮与 pressable
              玻璃按下时沿拖拽方向微涨拉伸，松手弹簧回弹；幽灵与链接按钮仅改底色，严禁手写
              active:scale-*。
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button variant="prominent" size="sm">
                胶囊按压微涨
              </Button>
              <GlassGroup>
                <Button variant="glass" size="icon-sm" aria-label="添加">
                  <AddIcon className="size-4" />
                </Button>
                <Button variant="glass" size="sm">
                  共用胶囊
                </Button>
              </GlassGroup>
              <Button variant="ghost" size="sm">
                文字仅变色
              </Button>
            </div>
          </div>

          <div className="space-y-3 rounded-control border border-line p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-label font-medium">进出场（glass-pop-in + usePresence）</p>
              <Button size="sm" variant="secondary" onClick={() => setCardOpen((open) => !open)}>
                <RefreshIcon className="size-4" />
                {cardOpen ? '演示退场' : '演示进场'}
              </Button>
            </div>
            <div className="flex min-h-20 items-center">
              {presence.mounted ? (
                <div
                  className="glass-pop-in w-full [--pop-origin:left_center]"
                  data-closing={presence.closing ? '' : undefined}
                >
                  <GlassSurface radius={GLASS_RADIUS.popover} pad={8} className="p-3">
                    <p className="text-label font-medium">外层仅缩放，子层各自淡入淡出</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      祖先元素 opacity 小于 1 会截断 backdrop-filter
                      采样，因此玻璃绝不整块做透明度渐变。
                    </p>
                  </GlassSurface>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  已卸载（退场动画播放完毕后再移除节点）
                </p>
              )}
            </div>
          </div>
        </div>
      </Specimen>

      <Specimen label="交互与反馈四条契约">
        <RuleList
          items={[
            [
              '二次确认边界',
              '删除或覆盖一组内容（全部对话、分类、服务、恢复默认）必弹 ConfirmDialog；编辑弹层删单条不确认',
            ],
            [
              '通知触发边界',
              '仅界面看不出结果时弹 notify（复制、导入、导出）；保存与删除静默完成；自动保存文本区用行内「已保存」',
            ],
            [
              '流式过程收敛',
              '回答生成进行中隐藏复制、重新生成、token 用量等收尾操作，流结束后再呈现',
            ],
            [
              '无障碍文案分离',
              '读屏 aria-label 写动作（「复制代码」），Toast 写结果（「已复制」），不共用同一个文案 key',
            ],
          ]}
        />
      </Specimen>
    </Section>
  );
}
