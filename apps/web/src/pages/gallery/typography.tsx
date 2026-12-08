import { AddIcon, CopyIcon, EllipsisIcon } from 'tdesign-icons-react';

import { Badge, Button, notify, Tooltip } from '@ddrl/ui';

import { RuleList, Section, Specimen } from './stage';

const TYPE_SCALE = [
  {
    token: 'text-title',
    metric: '17px · 1.0625rem',
    sample: '液态玻璃与侧边栏对话',
    className: 'text-title font-semibold',
    usage: '所有页面、弹层与确认对话框标题（唯一标题字号）',
  },
  {
    token: 'text-body',
    metric: '15px · 0.9375rem',
    sample: '向下滚动进入阅读时，会话标题与顶边渐隐柔和收起。',
    className: 'text-body',
    usage: '页面基准字号、对话输入框、设置列表主标题',
  },
  {
    token: 'text-sm',
    metric: '14px · 0.875rem',
    sample: '服务地址留空时使用本机默认端口连接模型。',
    className: 'text-sm',
    usage: '按钮、输入框、菜单项、消息气泡与 Markdown 正文',
  },
  {
    token: 'text-label',
    metric: '13px · 0.8125rem',
    sample: '思考 · 工具 · 32K 上下文',
    className: 'text-label',
    usage: '小号按钮、药丸、分段选项、胶囊下拉与次级副标题',
  },
  {
    token: 'text-xs',
    metric: '12px · 0.75rem',
    sample: '输入 128 token · 输出 256 token · 刚刚',
    className: 'text-xs text-muted-foreground',
    usage: '分组眉题、表单提示与错误校验、能力标记、时间戳',
  },
  {
    token: 'text-micro',
    metric: '11px · 0.6875rem',
    sample: '已连接 · 外观分组',
    className: 'text-micro font-medium text-muted-foreground',
    usage: '徽章（Badge）与下拉菜单分组标题（MenuLabel）',
  },
] as const;

const CODE_SNIPPET = `import { GLASS_RADIUS, GlassSurface } from '@ddrl/ui';

export function FloatingPanel() {
  return (
    <GlassSurface radius={GLASS_RADIUS.panel} pad={8} className="p-2">
      <div className="rounded-(--inner-radius) px-3 py-2">同心子项</div>
    </GlassSurface>
  );
}`;

export function Typography() {
  return (
    <Section id="typography">
      <Specimen label="六档语义字号" note="禁止在组件中使用 text-base/lg/xl 或 text-[Npx]">
        <div className="divide-y divide-line">
          {TYPE_SCALE.map((item) => (
            <div key={item.token} className="space-y-1 py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{item.token}</Badge>
                  <span className="text-xs text-muted-foreground">{item.metric}</span>
                </div>
                <span className="text-xs text-muted-foreground">{item.usage}</span>
              </div>
              <p className={item.className}>{item.sample}</p>
            </div>
          ))}
        </div>
      </Specimen>

      <Specimen label="图标配对与界面文案约定">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-control bg-fill p-3">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="secondary" aria-label="新建对话">
                <AddIcon className="size-5" />
              </Button>
              <div>
                <p className="text-label font-medium">icon · 40px</p>
                <p className="text-xs text-muted-foreground">图标固定配 size-5（20px）</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="icon-sm" variant="secondary" aria-label="更多操作">
                <EllipsisIcon className="size-4" />
              </Button>
              <div>
                <p className="text-label font-medium">icon-sm · 32px</p>
                <p className="text-xs text-muted-foreground">图标固定配 size-4（16px）</p>
              </div>
            </div>
          </div>
          <RuleList
            items={[
              ['语气平实书面', '写「无法连接」「无法读取」，不用「连不上」「没读到」'],
              ['术语与标点统一', '统一用「添加」「导入」「快捷入口」「token」；括号用全角'],
              ['空状态短句', '如「暂无历史对话」，末尾不加句号；七语种 key 同步维护'],
            ]}
          />
        </div>
      </Specimen>

      <Specimen
        label="Markdown 回复排版（.markdown）"
        note="代码块与表格共用 rounded-card，行内代码用 rounded-xs"
      >
        <article className="markdown">
          <h3>同心圆角与表面层次</h3>
          <p>
            助手回复正文采用 14px 字号与 1.7 行高。行内标识如 <code>GLASS_RADIUS.float</code> 与{' '}
            <code>--inner-radius</code> 使用最小档固定圆角，链接如 <a href="#radius">圆角规范</a>{' '}
            使用品牌色。
          </p>
          <blockquote>材料只负责表面折光；圆角、字号和动效仍然严格走语义档位。</blockquote>
          <div className="markdown-code">
            <Tooltip content="复制代码">
              <Button
                variant="secondary"
                size="icon-sm"
                aria-label="复制代码"
                className="markdown-code-copy absolute top-2 right-2 z-10"
                onClick={() => notify.success('已复制')}
              >
                <CopyIcon className="size-4" />
              </Button>
            </Tooltip>
            <pre>
              <code>{CODE_SNIPPET}</code>
            </pre>
          </div>
          <div className="markdown-table">
            <table>
              <thead>
                <tr>
                  <th>容器场景</th>
                  <th>外圆角档位</th>
                  <th>内边距与子元素</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>菜单与气泡</td>
                  <td>popover · 20</td>
                  <td>pad 8 → 子项 12</td>
                </tr>
                <tr>
                  <td>对话输入区</td>
                  <td>float · 28</td>
                  <td>pad 8 → 贴合 40 圆按钮</td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
      </Specimen>
    </Section>
  );
}
