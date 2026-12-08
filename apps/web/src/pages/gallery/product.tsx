import { useEffect, useRef, useState } from 'react';
import {
  AddIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  ErrorCircleIcon,
  FileIcon,
  ImageIcon,
  RefreshIcon,
  SettingIcon,
  StopIcon,
} from 'tdesign-icons-react';

import {
  Badge,
  Button,
  Card,
  Chip,
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
  ConfirmDialog,
  GLASS_RADIUS,
  GlassSurface,
  Menu,
  MenuItem,
  Popover,
  Segmented,
  Select,
  SwitchRow,
  usePresence,
  useScrollCollapse,
} from '@ddrl/ui';
import CapabilityTags from '../../../../../packages/chat/src/components/CapabilityTags';
import i18n from '../../../../../packages/chat/src/i18n';
import { PageStatusCard } from '../../../../../packages/chat/src/pages/chat/components/PageRefCard';
import WorkGroup from '../../../../../packages/chat/src/pages/chat/components/WorkGroup';
import {
  ActionRow,
  EmptyRow,
  Group,
  NavRow,
  PageIntro,
  Row,
} from '../../../../../packages/chat/src/pages/setting/components/list';
import BarHeader from '../../../../../packages/chat/src/shell/BarHeader';
import ChatBar from '../../../../../packages/chat/src/shell/ChatBar';

import type { WorkStep } from '../../../../../packages/chat/src/utils/chatView';

import { Section, Specimen } from './stage';
import { useAppearance } from './useAppearance';

/** 订阅聊天文案。网页包不直接依赖 react-i18next，语言切换仍要让这里重绘。 */
function useT() {
  const [language, setLanguage] = useState(i18n.language);
  useEffect(() => {
    const onChange = (next: string) => setLanguage(next);
    i18n.on('languageChanged', onChange);
    return () => i18n.off('languageChanged', onChange);
  }, []);
  return (key: string, options?: { name?: string }) => i18n.t(key, { ...options, lng: language });
}

const LANGS = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'ru', label: 'Русский' },
];

const DONE_STEPS: WorkStep[] = [
  { type: 'thinking', text: '先核对当前页面的规范结构，再汇总各层的组件边界。' },
  {
    type: 'search',
    searches: [
      {
        id: 'search-1',
        status: 'done',
        query: 'liquid glass concentric radius',
        results: [
          {
            title: 'Human Interface Guidelines',
            url: 'https://developer.apple.com/design/',
            siteName: 'Apple',
          },
        ],
      },
    ],
  },
  {
    type: 'tool',
    name: '读取文件',
    content: 'GlassSurface.tsx\nGlassGroup.tsx\nScrollEdge.tsx',
  },
  { type: 'tool', name: '连接服务', content: '无法连接', isError: true },
];

const LIVE_STEPS: WorkStep[] = [
  { type: 'thinking', text: '正在对照视觉 token 与交互契约，检查所有块级组件的状态切换。' },
];

const APPROVAL_STEPS: WorkStep[] = [
  { type: 'thinking', text: '先确认一个和今天同日的历史锚点，再从香料库里取原料。' },
  {
    type: 'search',
    searches: [{ id: 'ambergris', status: 'done', query: 'ambergris' }],
  },
  {
    type: 'tool',
    name: 'Explain a fragrance note',
    content: '{"note":"ambergris"}',
    serverName: 'perfume',
    confirm: true,
  },
];

const SLASH_COMMANDS = [
  { id: 'summary', title: '总结要点', content: '请提炼当前页面的核心结论与可执行要点。' },
  { id: 'translate', title: '翻译为中文', content: '请将上文准确翻译为平实自然的简体中文。' },
  { id: 'review', title: '检查代码规范', content: '请按项目视觉 token 与交互约定检查这段实现。' },
];

const MODELS = [
  { key: 'qwen3:8b', marks: { tools: true, thinking: true } },
  { key: 'qwen3-vl:8b', marks: { vision: true, tools: true, thinking: true } },
  { key: 'gpt-5-mini', marks: { vision: true, tools: true, thinking: true, web: true } },
] as const;

export function Product() {
  return (
    <>
      <SettingsList />
      <ComposerBlock />
      <Bar />
      <Work />
      <ApprovalBlock />
      <StatusBlock />
    </>
  );
}

function SettingsList() {
  const t = useT();
  const [items, setItems] = useState(['翻译', '总结', '润色']);
  const [current, setCurrent] = useState('翻译');
  const [ask, setAsk] = useState(false);
  const language = LANGS.some((item) => item.value === i18n.language) ? i18n.language : 'en';

  return (
    <Section id="settings">
      <div className="space-y-5">
        <PageIntro>{t('quickCommandSetting.description')}</PageIntro>
        <Group>
          <Row label={t('appearance.language')}>
            <Select
              aria-label={t('appearance.language')}
              value={language}
              onChange={(event) => void i18n.changeLanguage(event.target.value)}
            >
              {LANGS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Row>
        </Group>
        <Group label={t('quickCommandSetting.title')}>
          {items.length === 0 ? (
            <EmptyRow>{t('quickCommandSetting.emptyCategory')}</EmptyRow>
          ) : (
            items.map((item) => (
              <NavRow
                key={item}
                title={item}
                subtitle={item === '翻译' ? '把选中内容译成中文' : undefined}
                current={current === item}
                onClick={() => setCurrent(item)}
              />
            ))
          )}
          <ActionRow
            icon={<AddIcon className="size-4" />}
            onClick={() => setItems((list) => [...list, `未命名 ${list.length + 1}`])}
          >
            {t('quickCommandSetting.addCommand')}
          </ActionRow>
          <ActionRow tone="destructive" disabled={items.length === 0} onClick={() => setAsk(true)}>
            {t('formAction.delete')}
          </ActionRow>
        </Group>
      </div>
      <ConfirmDialog
        open={ask}
        destructive
        title={t('quickCommandSetting.deleteCategoryConfirm', { name: '快捷指令' })}
        confirmLabel={t('formAction.delete')}
        cancelLabel={t('formAction.cancel')}
        onOpenChange={setAsk}
        onConfirm={() => setItems([])}
      />
    </Section>
  );
}

type PageState = 'none' | 'ready' | 'loading' | 'error';

function ComposerBlock() {
  const [draft, setDraft] = useState('');
  const [pageState, setPageState] = useState<PageState>('ready');
  const [withImages, setWithImages] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('qwen3-vl:8b');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [thinking, setThinking] = useState(true);
  const [tools, setTools] = useState(true);
  const [ctx, setCtx] = useState('32K');
  const [highlight, setHighlight] = useState(0);

  const pagePresence = usePresence(pageState === 'ready');

  const slashOpen = draft.startsWith('/') && !draft.includes('\n');
  const query = slashOpen ? draft.slice(1).trim().toLowerCase() : '';
  const filteredCommands = SLASH_COMMANDS.filter(
    (cmd) => !query || cmd.title.toLowerCase().includes(query) || cmd.id.includes(query)
  );
  const slashPresence = usePresence(slashOpen && filteredCommands.length > 0);

  return (
    <Section id="composer">
      <Specimen plain label="输入 `/` 唤起斜杠快捷指令；切换上方开关观察附件卡与生成态过渡">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <Segmented
            value={pageState}
            onChange={setPageState}
            options={[
              { value: 'ready', label: '网页已引用' },
              { value: 'loading', label: '抓取中' },
              { value: 'error', label: '无法读取' },
              { value: 'none', label: '无附件' },
            ]}
          />
          <Segmented
            value={streaming ? 'busy' : 'idle'}
            onChange={(next) => setStreaming(next === 'busy')}
            options={[
              { value: 'idle', label: '待发送' },
              { value: 'busy', label: '生成中' },
            ]}
          />
        </div>

        <div className="space-y-2">
          {pageState === 'loading' ? (
            <PageStatusCard state="loading" text="正在读取当前页面内容" />
          ) : null}
          {pageState === 'error' ? (
            <PageStatusCard
              state="error"
              text="无法读取浏览器内置页面"
              onClose={() => setPageState('none')}
            />
          ) : null}
          {pagePresence.mounted ? (
            <Card
              variant="raised"
              className="glass-pop-in [--pop-origin:bottom_center] p-3"
              data-closing={pagePresence.closing ? '' : undefined}
            >
              <div className="flex items-start gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-fill text-muted-foreground">
                  <FileIcon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">液态玻璃与同心几何设计指南</p>
                  <p className="truncate text-xs text-muted-foreground">developer.apple.com</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="移除网页引用"
                  className="text-muted-foreground"
                  onClick={() => setPageState('none')}
                >
                  <CloseIcon className="size-4" />
                </Button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge>1,840 token</Badge>
                <Chip
                  size="sm"
                  aria-pressed={withImages}
                  icon={<ImageIcon className="size-3.5" />}
                  onClick={() => setWithImages((prev) => !prev)}
                >
                  {withImages ? '已带 2 张图片' : '带上图片'}
                </Chip>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {['总结全文', '提炼关键设计规则'].map((quick) => (
                  <Chip key={quick} disabled={streaming} onClick={() => setDraft(quick)}>
                    {quick}
                  </Chip>
                ))}
              </div>
            </Card>
          ) : null}

          <div className="relative">
            {slashPresence.mounted ? (
              <div
                className="glass-pop-in absolute right-0 bottom-full left-0 z-30 mb-2 [--pop-origin:bottom_left]"
                data-closing={slashPresence.closing ? '' : undefined}
              >
                <GlassSurface
                  radius={GLASS_RADIUS.popover}
                  refraction="always"
                  variant="regular"
                  pad={8}
                  className="p-2 text-sm [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-1 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground"
                >
                  <Command shouldFilter={false} label="快捷指令">
                    <CommandList>
                      <CommandGroup heading="常用指令">
                        {filteredCommands.map((cmd, index) => (
                          <CommandItem
                            key={cmd.id}
                            value={cmd.id}
                            className={`cursor-default rounded-(--inner-radius) px-3 py-2 transition-colors duration-150 ${
                              index === highlight ? 'bg-fill-hover' : ''
                            }`}
                            onMouseMove={() => setHighlight(index)}
                            onSelect={() => setDraft(cmd.content)}
                          >
                            {cmd.title}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </GlassSurface>
              </div>
            ) : null}

            <GlassSurface
              radius={GLASS_RADIUS.float}
              refraction="interactive"
              variant="regular"
              pad={8}
              className="p-2"
            >
              <textarea
                rows={2}
                value={draft}
                placeholder="输入问题，或输入 / 唤起快捷指令"
                className="w-full resize-none bg-transparent px-2 py-1.5 text-body outline-none placeholder:text-muted-foreground"
                onChange={(event) => {
                  setDraft(event.target.value);
                  setHighlight(0);
                }}
                onKeyDown={(event) => {
                  if (slashOpen && filteredCommands.length) {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      setHighlight((index) => (index + 1) % filteredCommands.length);
                      return;
                    }
                    if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      setHighlight(
                        (index) => (index - 1 + filteredCommands.length) % filteredCommands.length
                      );
                      return;
                    }
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      const picked = filteredCommands[highlight];
                      if (picked) setDraft(picked.content);
                      return;
                    }
                  }
                }}
              />
              <div className="mt-1 flex items-center gap-1">
                <Menu
                  side="top"
                  trigger={
                    <Button variant="glass" size="icon" aria-label="添加附件">
                      <AddIcon className="size-5" />
                    </Button>
                  }
                >
                  <MenuItem onClick={() => setPageState('ready')}>
                    <FileIcon className="size-4" />
                    引用当前网页
                  </MenuItem>
                  <MenuItem onClick={() => setDraft('/')}>
                    <ImageIcon className="size-4" />
                    输入斜杠快捷指令
                  </MenuItem>
                </Menu>

                <Popover
                  side="top"
                  className="p-2"
                  open={pickerOpen}
                  onOpenChange={setPickerOpen}
                  trigger={
                    <Button variant="glass" size="sm" className="max-w-48">
                      <span className="size-1.5 rounded-full bg-success" />
                      <span className="truncate">{selectedModel}</span>
                      <ChevronDownIcon className="size-3.5 shrink-0" />
                    </Button>
                  }
                >
                  <div className="w-64">
                    <div role="listbox">
                      {MODELS.map((model) => {
                        const active = model.key === selectedModel;
                        return (
                          <button
                            key={model.key}
                            type="button"
                            role="option"
                            aria-selected={active}
                            onClick={() => {
                              setSelectedModel(model.key);
                              setPickerOpen(false);
                            }}
                            className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-fill-hover"
                          >
                            <span className="min-w-0 flex-1 truncate">{model.key}</span>
                            <CapabilityTags marks={model.marks} />
                            <CheckIcon
                              className={`size-4 shrink-0 ${active ? 'opacity-100' : 'opacity-0'}`}
                            />
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-2 space-y-1 border-t border-line px-1.5 pt-2">
                      <p className="px-1 text-xs font-semibold text-muted-foreground">本次对话</p>
                      <SwitchRow
                        label="思考"
                        checked={thinking}
                        onCheckedChange={setThinking}
                        aria-label="思考"
                      />
                      <SwitchRow
                        label="工具"
                        hint={tools ? '已连接 3 个工具' : '关闭后不调用 MCP'}
                        checked={tools}
                        onCheckedChange={setTools}
                        aria-label="工具"
                      />
                      <div className="flex items-center justify-between gap-2 px-1 py-1">
                        <span className="text-sm">上下文</span>
                        <Segmented
                          value={ctx}
                          onChange={setCtx}
                          options={[
                            { value: '16K', label: '16K' },
                            { value: '32K', label: '32K' },
                            { value: '128K', label: '128K' },
                          ]}
                        />
                      </div>
                    </div>
                  </div>
                </Popover>

                <div className="ml-auto">
                  {streaming ? (
                    <Button
                      variant="secondary"
                      size="icon"
                      aria-label="停止生成"
                      onClick={() => setStreaming(false)}
                    >
                      <StopIcon className="size-5" />
                    </Button>
                  ) : (
                    <Button
                      variant="prominent"
                      size="icon"
                      aria-label="发送消息"
                      disabled={!draft.trim()}
                      onClick={() => {
                        setDraft('');
                        setStreaming(true);
                      }}
                    >
                      <ArrowUpIcon className="size-5" />
                    </Button>
                  )}
                </div>
              </div>
            </GlassSurface>
          </div>
        </div>
      </Specimen>
    </Section>
  );
}

const CHAT_TURNS: ({ role: 'user'; text: string } | { role: 'assistant'; paragraphs: string[] })[] =
  [
    {
      role: 'user',
      text: '对话区域滚动时，顶栏怎么配合阅读？',
    },
    {
      role: 'assistant',
      paragraphs: [
        '向下滚动进入阅读时，顶部的会话标题和整条顶边渐隐（ScrollEdge）一起收起，左右两端的玻璃胶囊按钮留在原处不动。',
        '收起之后，滚过的气泡与文字直接从左右两颗胶囊底下穿过，靠胶囊自身的磨砂、高光边与折射保持清晰。',
      ],
    },
    {
      role: 'user',
      text: '什么时候重新显示标题？',
    },
    {
      role: 'assistant',
      paragraphs: [
        '向上回滚一小段距离，或者回到对话最顶部时，顶边渐隐柔和铺开，标题随之落回原位。',
        '触顶与触底的橡皮筋回弹都会被忽略，不会在边界来回闪烁；底部的输入区也保持原样不动。',
      ],
    },
    {
      role: 'user',
      text: '为什么左右按钮不会跟着变淡？',
    },
    {
      role: 'assistant',
      paragraphs: [
        '外层顶栏容器不设透明度也不做位移，避免形成新的 Backdrop Root 把玻璃折射截断；只有标题和 ScrollEdge 内部的模糊层各自退场。',
        '退场在 150ms 后把隐藏层的 visibility 一并关掉，滚动期间不再额外占用模糊合成开销。',
      ],
    },
  ];

function Bar() {
  const { theme, setTheme } = useAppearance();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const collapsed = useScrollCollapse(scrollerRef);
  const [title, setTitle] = useState('通用');
  const lines = Array.from(
    { length: 8 },
    (_, index) => `第 ${index + 1} 行设置内容，向上滚动时顶栏留在原处。`
  );
  return (
    <Section id="bar">
      <Specimen plain label="对话页，向下滚动收起标题与顶边渐隐，左右两端按钮留在原处">
        <div className="relative h-80 overflow-hidden rounded-card border border-line">
          <ChatBar
            title="液态玻璃的设计细节"
            collapsed={collapsed}
            theme={theme}
            canExport
            onThemeChange={setTheme}
          />
          <div ref={scrollerRef} className="h-full overflow-y-auto px-4 pt-(--overlay-inset) pb-8">
            {CHAT_TURNS.map((turn, index) =>
              turn.role === 'user' ? (
                <div key={index} className="my-3 flex justify-end">
                  <div className="max-w-[85%] rounded-bubble bg-brand px-3 py-2 text-sm leading-relaxed text-white">
                    {turn.text}
                  </div>
                </div>
              ) : (
                <article key={index} className="my-4 space-y-2">
                  <div className="text-xs font-semibold text-muted-foreground">qwen3:8b</div>
                  {turn.paragraphs.map((paragraph, pIndex) => (
                    <p key={pIndex} className="text-sm leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </article>
              )
            )}
          </div>
        </div>
      </Specimen>
      <Specimen plain label="二级页面，向上滚动时返回和标题留在原处">
        <div className="relative h-72 overflow-hidden rounded-card border border-line">
          <div className="h-full overflow-y-auto">
            <BarHeader
              title={title}
              onBack={title === '通用' ? () => setTitle('聊天') : undefined}
            />
            <div className="space-y-3 px-4 pb-8">
              {lines.map((line) => (
                <p key={line} className="text-body">
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
        {title === '聊天' ? (
          <Button size="sm" variant="secondary" onClick={() => setTitle('通用')}>
            进入通用
          </Button>
        ) : null}
      </Specimen>
    </Section>
  );
}

function Work() {
  return (
    <Section id="work">
      <Specimen plain label="已结束，自动收起">
        <WorkGroup steps={DONE_STEPS} live={false} />
      </Specimen>
      <Specimen plain label="进行中，展开时标题固定">
        <WorkGroup steps={LIVE_STEPS} live />
      </Specimen>
    </Section>
  );
}

function ApprovalBlock() {
  return (
    <Section id="approval">
      <Specimen plain label="展开，外层标题为等待确认">
        <WorkGroup steps={APPROVAL_STEPS} live preview />
      </Specimen>
      <Specimen plain label="折叠后仍透出待确认的工具调用">
        <WorkGroup steps={APPROVAL_STEPS} live preview defaultOpen={false} />
      </Specimen>
    </Section>
  );
}

function StatusBlock() {
  const [retrying, setRetrying] = useState(false);

  const triggerRetry = () => {
    setRetrying(true);
    window.setTimeout(() => setRetrying(false), 600);
  };

  return (
    <Section id="status">
      <Specimen label="对话页居中空状态引导（无可用模型或本地服务不可达）">
        <div className="flex flex-col items-center gap-3 py-6 text-center" role="status">
          <ErrorCircleIcon className="size-8 text-danger" />
          <div className="text-title font-semibold">无法连接 Ollama 服务</div>
          <div className="text-xs text-muted-foreground">http://127.0.0.1:11434</div>
          <p className="max-w-sm text-sm text-muted-foreground">
            请确认本机已启动 Ollama，或直接添加兼容接口的自定义模型服务
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="prominent">
              <SettingIcon className="size-4" />
              配置模型
            </Button>
            <Button variant="secondary" disabled={retrying} onClick={triggerRetry}>
              <RefreshIcon className={`size-4 ${retrying ? 'animate-spin' : ''}`} />
              重试
            </Button>
          </div>
        </div>
      </Specimen>

      <Specimen label="输入区上方轻量行内状态条（已有自定义模型兜底时）">
        <div className="flex items-center gap-2 text-sm" role="status">
          <span className="min-w-0 flex-1 text-muted-foreground">
            无法连接 Ollama（http://127.0.0.1:11434），当前仍可使用自定义模型对话
          </span>
          <Button size="sm" variant="secondary" disabled={retrying} onClick={triggerRetry}>
            <RefreshIcon className={`size-4 ${retrying ? 'animate-spin' : ''}`} />
            重试
          </Button>
        </div>
      </Specimen>
    </Section>
  );
}
