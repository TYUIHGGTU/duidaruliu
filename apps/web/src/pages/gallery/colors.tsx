import type { CSSProperties } from 'react';

import { cn } from '@ddrl/ui';

import { RuleList, Section, Specimen } from './stage';
import { useAppearance, type Bg } from './useAppearance';

/** 锁定亮色语义变量，使浅色对照卡在深色页面下仍保持真实亮色映射。 */
const LIGHT_SCOPE: CSSProperties = {
  ['--background' as string]: 'oklch(0.985 0.002 260)',
  ['--foreground' as string]: 'oklch(0.18 0.01 260)',
  ['--card' as string]: 'oklch(1 0 0)',
  ['--card-foreground' as string]: 'oklch(0.18 0.01 260)',
  ['--muted-foreground' as string]: 'oklch(0.5 0.01 260)',
  ['--border' as string]: 'oklch(0.9 0.006 260)',
  ['--accent-blue' as string]: '#0088ff',
  ['--success' as string]: '#047857',
  ['--success-soft' as string]: 'rgba(5, 150, 105, 0.14)',
  ['--warning' as string]: '#b45309',
  ['--warning-soft' as string]: 'rgba(217, 119, 6, 0.14)',
  ['--danger' as string]: '#e0262b',
  ['--danger-soft' as string]: 'rgba(224, 38, 43, 0.12)',
  colorScheme: 'light',
};

const SURFACES = [
  {
    name: 'background',
    note: '页面画布底色',
    sample: 'bg-background text-foreground border border-line',
  },
  { name: 'card', note: '实色卡片表面', sample: 'bg-card text-card-foreground border border-line' },
  {
    name: 'popover',
    note: '实色浮层底色',
    sample: 'bg-popover text-popover-foreground border border-line',
  },
  { name: 'primary', note: '高对比中性主色', sample: 'bg-primary text-primary-foreground' },
  { name: 'secondary', note: '次级实色块', sample: 'bg-secondary text-secondary-foreground' },
  { name: 'muted', note: '弱化底色与次级字', sample: 'bg-muted text-muted-foreground' },
] as const;

const FILLS = [
  { token: 'bg-fill', ratio: '前景色 5%', usage: '内容卡片、胶囊下拉与静态柔和底' },
  { token: 'bg-fill-hover', ratio: '前景色 8%', usage: '悬停高亮、分段底槽与次要按钮常态' },
  { token: 'bg-fill-pressed', ratio: '前景色 12%', usage: '按下态与次要按钮悬停加深' },
  { token: 'border-line', ratio: '前景色 8%', usage: '列表分割发丝线与容器轻描边' },
] as const;

const SCRIMS = [
  { token: 'bg-scrim', ratio: '纯黑 25%', usage: '底部弹层与确认对话框背后的暗幕' },
  { token: 'bg-scrim-strong', ratio: '纯黑 55%', usage: '压在缩略图与看图器上的悬浮按钮' },
  { token: 'bg-scrim-stronger', ratio: '纯黑 75%', usage: '整屏图片预览暗幕及图上按钮悬停' },
] as const;

const STATUS_TONES = [
  {
    name: 'brand',
    solid: 'bg-brand text-white',
    soft: 'bg-brand/15 text-brand',
    usage: '主操作按钮、开关激活轨、链接、气泡与聚焦光环',
  },
  {
    name: 'success',
    solid: 'bg-success text-white',
    soft: 'bg-success-soft text-success',
    usage: '服务已连接、工具可用与完成指示圆点',
  },
  {
    name: 'warning',
    solid: 'bg-warning text-white',
    soft: 'bg-warning-soft text-warning',
    usage: '等待工具确认、超出上下文上限与能力受限提醒',
  },
  {
    name: 'danger',
    solid: 'bg-danger text-white',
    soft: 'bg-danger-soft text-danger',
    usage: '连接失败、表单报错、删除与清空（失败与删除共用）',
  },
] as const;

const BACKGROUNDS: { value: Bg; label: string; desc: string; preview: string }[] = [
  {
    value: 'none',
    label: '无',
    desc: '纯语义底色，最克制的阅读环境',
    preview: 'bg-background',
  },
  {
    value: 'sky',
    label: '天空',
    desc: '冷蓝天光渐变，凸显玻璃高光边缘',
    preview:
      'bg-linear-to-b from-[#d7ecff] via-[#f4f7fb] to-[#e7eef8] dark:from-[#1a2a40] dark:to-[#12151c]',
  },
  {
    value: 'aurora',
    label: '极光',
    desc: '青绿至淡紫斜向渐变，折射层次最丰富',
    preview:
      'bg-linear-to-br from-[#d9f6ef] via-[#e7e4ff] to-[#f7f4ee] dark:from-[#16332e] dark:via-[#241c38] dark:to-[#14161c]',
  },
  {
    value: 'dusk',
    label: '暮色',
    desc: '暖杏至冷蓝过渡，适合柔和夜间对比',
    preview:
      'bg-linear-to-b from-[#ffd9c7] via-[#f6e7f2] to-[#e7eefc] dark:from-[#3a241c] dark:via-[#241824] dark:to-[#14161c]',
  },
];

function ThemePreviewCard({ mode }: { mode: 'light' | 'dark' }) {
  const isDark = mode === 'dark';
  return (
    <div
      className={cn(
        isDark && 'dark',
        'rounded-card border border-line bg-background p-4 text-foreground'
      )}
      style={isDark ? { colorScheme: 'dark' } : LIGHT_SCOPE}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-body font-semibold">{isDark ? '深色 · .dark' : '浅色 · :root'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {isDark
              ? '色相 260 深冷灰，降低夜间眩光并提亮状态色'
              : '色相 260 微冷白底，保证侧边栏长文清晰度'}
          </p>
        </div>
        <span className="rounded-full bg-brand px-3 py-1 text-xs font-medium text-white">
          品牌色
        </span>
      </div>
      <div className="mt-3 rounded-control border border-line bg-card p-3">
        <div className="flex items-center justify-between border-b border-line pb-2 text-sm">
          <span>表面与填充阶梯</span>
          <span className="rounded-full bg-fill-hover px-2.5 py-0.5 text-xs text-muted-foreground">
            fill-hover
          </span>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-success-soft px-2 py-0.5 text-micro font-medium text-success">
            已连接
          </span>
          <span className="rounded-full bg-warning-soft px-2 py-0.5 text-micro font-medium text-warning">
            待确认
          </span>
          <span className="rounded-full bg-danger-soft px-2 py-0.5 text-micro font-medium text-danger">
            无法连接
          </span>
        </div>
      </div>
    </div>
  );
}

export function Colors() {
  const { bg, setBg } = useAppearance();

  return (
    <Section id="color">
      <Specimen label="深浅色同屏映射" note="同一套语义类名在亮暗两套变量下自动适配对比度">
        <div className="grid gap-3 sm:grid-cols-2">
          <ThemePreviewCard mode="light" />
          <ThemePreviewCard mode="dark" />
        </div>
      </Specimen>

      <Specimen label="语义表面与文字" note="跟随页面当前外观实时变化">
        <div className="grid gap-2.5 sm:grid-cols-3">
          {SURFACES.map((item) => (
            <div key={item.name} className={cn('rounded-control p-3', item.sample)}>
              <p className="text-label font-medium">{item.name}</p>
              <p className="mt-0.5 text-xs opacity-75">{item.note}</p>
            </div>
          ))}
        </div>
      </Specimen>

      <Specimen label="填充阶梯、发丝线与暗幕遮罩">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            {FILLS.map((item) => (
              <div
                key={item.token}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-control px-3 py-2',
                  item.token === 'border-line' ? 'border border-line' : item.token
                )}
              >
                <span className="text-label font-medium">{item.token}</span>
                <span className="text-xs text-muted-foreground">{item.ratio}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            {SCRIMS.map((item) => (
              <div
                key={item.token}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-control px-3 py-2 text-white',
                  item.token
                )}
              >
                <span className="text-label font-medium">{item.token}</span>
                <span className="text-xs opacity-85">{item.ratio}</span>
              </div>
            ))}
          </div>
        </div>
        <RuleList
          items={[
            [
              '禁止 bg-foreground/N',
              '统一使用 bg-fill / fill-hover / fill-pressed，中性圆点用 bg-muted-foreground',
            ],
            ['禁止 border-foreground/N', '分割线与轻容器描边统一使用 border-line'],
            ['禁止 bg-black/N', '弹层遮罩与图上悬浮按钮统一使用 bg-scrim 三档'],
          ]}
        />
      </Specimen>

      <Specimen
        label="品牌与状态语义色"
        note="禁止使用原生色阶；destructive 仅作按钮变体名，色彩统一取 danger"
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          {STATUS_TONES.map((tone) => (
            <div key={tone.name} className="rounded-control border border-line p-3">
              <div className="flex items-center gap-2">
                <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', tone.solid)}>
                  {tone.name}
                </span>
                <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', tone.soft)}>
                  {tone.name}-soft
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{tone.usage}</p>
            </div>
          ))}
        </div>
      </Specimen>

      <Specimen label="画布背景氛围" note="点击切换整页 data-bg，观察玻璃表面的透色与折射">
        <div className="grid gap-2.5 sm:grid-cols-4">
          {BACKGROUNDS.map((item) => {
            const selected = bg === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setBg(item.value)}
                className={cn(
                  'rounded-control border p-2.5 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand/40',
                  selected ? 'border-brand bg-fill-hover' : 'border-line hover:bg-fill'
                )}
              >
                <div className={cn('h-10 rounded-xs border border-line', item.preview)} />
                <p className="mt-2 text-label font-medium">{item.label}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </Specimen>
    </Section>
  );
}
