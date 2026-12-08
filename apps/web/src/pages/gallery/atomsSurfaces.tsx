import { useState } from 'react';
import { CopyIcon, EllipsisIcon, LightbulbIcon, ToolsIcon } from 'tdesign-icons-react';

import {
  Alert,
  Button,
  Card,
  Collapsible,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  notify,
  Popover,
  Tooltip,
} from '@ddrl/ui';

import { Section, Specimen } from './stage';

export function AtomsSurfaces() {
  const [themeChoice, setThemeChoice] = useState('system');
  const [approvalChoice, setApprovalChoice] = useState<'ask' | 'allow'>('ask');

  return (
    <>
      <Section id="card">
        <div className="grid gap-3 sm:grid-cols-2">
          <Card className="p-3.5">
            <p className="text-body font-medium">填充卡片 · inset</p>
            <p className="mt-1 text-label text-muted-foreground">
              内容流里的默认容器（rounded-card + bg-fill），承载设置分组与执行过程步骤。
            </p>
          </Card>
          <Card variant="raised" className="p-3.5">
            <p className="text-body font-medium">浮起卡片 · raised</p>
            <p className="mt-1 text-label text-muted-foreground">
              带发丝线与轻阴影（rounded-float + shadow-card），专用于输入区上方的网页附件与状态卡。
            </p>
          </Card>
        </div>
      </Section>

      <Section id="collapsible">
        <Specimen label="独立（plain）">
          <Collapsible title="展开查看模型上下文说明">
            <p className="pb-2 text-sm text-muted-foreground">
              独立折叠行采用 rounded-control 圆角，展开内容默认左缩进与标题文字对齐。
            </p>
          </Collapsible>
        </Specimen>
        <div className="grid gap-3 sm:grid-cols-2">
          <Card className="px-3">
            <Collapsible variant="inset" title="内嵌在卡片（inset）">
              <p className="pb-2 text-sm text-muted-foreground">
                触发行横向铺满卡片宽度，悬停底色由外层卡片的圆角直接裁切，不留内角缝隙。
              </p>
            </Collapsible>
          </Card>
          <Card className="px-3">
            <Collapsible variant="inset" tone="warning" title="等待用户处理（warning）">
              <p className="pb-2 text-sm text-muted-foreground">
                内部存在待确认工具调用时，标题行切换为提醒软底，收起后仍醒目提示。
              </p>
            </Collapsible>
          </Card>
        </div>
      </Section>

      <Section id="alert">
        <div className="space-y-3">
          <Alert>服务地址留空时使用本机默认端口。</Alert>
          <Alert tone="success">已成功连接到本地 Ollama 与 2 个 MCP 服务。</Alert>
          <Alert tone="warning">当前模型未开启工具能力，无法调用已连接的 MCP 服务。</Alert>
          <Alert
            tone="danger"
            action={
              <Button size="sm" variant="ghost" className="text-danger">
                重试
              </Button>
            }
          >
            无法连接本地模型服务
          </Alert>
        </div>
      </Section>

      <Section id="tooltip">
        <Specimen label="方位与图标按钮提示" note="延迟 400ms 弹出，使用高对比前景色胶囊">
          <div className="flex flex-wrap items-center gap-2.5">
            <Tooltip content="复制代码" side="top">
              <Button variant="secondary" size="icon-sm" aria-label="复制代码">
                <CopyIcon className="size-4" />
              </Button>
            </Tooltip>
            <Tooltip content="上方提示（默认）" side="top">
              <Button variant="secondary" size="sm">
                上方
              </Button>
            </Tooltip>
            <Tooltip content="下方提示" side="bottom">
              <Button variant="secondary" size="sm">
                下方
              </Button>
            </Tooltip>
            <Tooltip content="右侧提示" side="right">
              <Button variant="secondary" size="sm">
                右侧
              </Button>
            </Tooltip>
          </div>
        </Specimen>
      </Section>

      <Section id="menu">
        <Specimen label="常规单选菜单与带说明的复合菜单" note="基于 useDroplet 从触发按钮水滴生长">
          <div className="flex flex-wrap items-center gap-3">
            <Menu
              align="start"
              trigger={
                <Button variant="secondary">
                  <EllipsisIcon className="size-4" />
                  更多操作
                </Button>
              }
            >
              <MenuLabel>外观</MenuLabel>
              <MenuItem checked={themeChoice === 'system'} onClick={() => setThemeChoice('system')}>
                跟随系统
              </MenuItem>
              <MenuItem checked={themeChoice === 'light'} onClick={() => setThemeChoice('light')}>
                浅色
              </MenuItem>
              <MenuItem checked={themeChoice === 'dark'} onClick={() => setThemeChoice('dark')}>
                深色
              </MenuItem>
              <MenuSeparator />
              <MenuItem>导出此对话</MenuItem>
              <MenuItem disabled>无历史可导出</MenuItem>
              <MenuItem className="text-danger">删除对话</MenuItem>
            </Menu>

            <Menu
              side="top"
              align="start"
              trigger={
                <Button variant="secondary" size="sm">
                  <ToolsIcon className="size-4" />
                  调用策略：{approvalChoice === 'ask' ? '每次询问' : '始终允许'}
                </Button>
              }
            >
              <MenuLabel>工具调用权限</MenuLabel>
              <MenuItem checked={approvalChoice === 'ask'} onClick={() => setApprovalChoice('ask')}>
                <span className="min-w-0">
                  <span className="block">每次询问</span>
                  <span className="block text-xs text-muted-foreground">
                    执行前展示参数并等待确认
                  </span>
                </span>
              </MenuItem>
              <MenuItem
                checked={approvalChoice === 'allow'}
                onClick={() => setApprovalChoice('allow')}
              >
                <span className="min-w-0">
                  <span className="block">始终允许</span>
                  <span className="block text-xs text-muted-foreground">自动放行工具调用</span>
                </span>
              </MenuItem>
            </Menu>
          </div>
        </Specimen>
      </Section>

      <Section id="popover">
        <Specimen label="信息摘要与指标气泡">
          <div className="flex flex-wrap items-center gap-3">
            <Popover
              side="bottom"
              trigger={
                <Button variant="secondary" size="sm">
                  <LightbulbIcon className="size-4" />
                  模型摘要
                </Button>
              }
            >
              <p className="font-medium">qwen3:8b</p>
              <p className="mt-1 text-xs text-muted-foreground">思考 · 工具 · 32K 上下文</p>
            </Popover>

            <Popover
              side="top"
              trigger={
                <Button variant="ghost" size="sm" className="text-muted-foreground">
                  用量 1,420 token
                </Button>
              }
            >
              <div className="mb-2 font-medium">用量明细</div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
                <dt className="text-muted-foreground">输入</dt>
                <dd>1,024</dd>
                <dt className="text-muted-foreground">缓存命中</dt>
                <dd>640（62.5%）</dd>
                <dt className="text-muted-foreground">输出</dt>
                <dd>396</dd>
                <dt className="text-muted-foreground">上下文占用</dt>
                <dd>1,420 / 32,768（4.3%）</dd>
              </dl>
            </Popover>
          </div>
        </Specimen>
      </Section>

      <Section id="notify">
        <Specimen
          label="顶部玻璃通知（AppToaster）"
          note="仅在操作结果界面不可见时弹出；顶边对齐 --overlay-inset 不遮挡顶栏"
        >
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => notify.success('已复制')}>
              成功 · 已复制
            </Button>
            <Button variant="secondary" onClick={() => notify.info('正在导入')}>
              信息 · 正在导入
            </Button>
            <Button variant="secondary" onClick={() => notify.warning('图片最多添加 4 张')}>
              提醒 · 数量上限
            </Button>
            <Button variant="secondary" onClick={() => notify.error('无法读取文件')}>
              失败 · 无法读取
            </Button>
          </div>
        </Specimen>
      </Section>
    </>
  );
}
