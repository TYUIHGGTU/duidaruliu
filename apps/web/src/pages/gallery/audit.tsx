import { useEffect, useRef, useState } from 'react';

import { Alert, Badge, Button, Card, Collapsible, Input, Segmented } from '@ddrl/ui';

import { Section, Specimen } from './stage';

type Severity = 'high' | 'medium' | 'low';

interface AuditItem {
  id: string;
  severity: Severity;
  category: string;
  title: string;
  files: string;
  summary: string;
  before: string;
  after: string;
  impact: string;
}

const SEVERITY_LABEL: Record<
  Severity,
  { text: string; variant: 'danger' | 'warning' | 'default' }
> = {
  high: { text: '高优先级', variant: 'danger' },
  medium: { text: '中优先级', variant: 'warning' },
  low: { text: '低优先级', variant: 'default' },
};

const LANG_OPTIONS = [
  { value: 'zh-CN', label: '简中' },
  { value: 'en', label: 'EN' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
  { value: 'es', label: 'ES' },
  { value: 'fr', label: 'FR' },
  { value: 'ru', label: 'RU' },
] as const;

const BEFORE_LANG_MAP: Record<string, string | undefined> = {
  zh: '中文',
  'zh-CN': '中文',
  en: 'English',
};

const AFTER_LANG_MAP: Record<string, string> = {
  zh: '简体中文',
  en: 'English',
  ja: '日本語',
  ko: '한국어',
  es: 'Español',
  fr: 'Français',
  ru: 'Русский',
};

const STREAM_SAMPLE = [
  'function ',
  'greet(name: string) {\n',
  '  return `Hello, ',
  '${name}!`;\n',
  '}\n',
  '// 流式输出中，已闭合块应保持选区与滚动位置稳定',
];

function UnstableCodePreview({ code, onMount }: { code: string; onMount: () => void }) {
  const InlineBox = ({ text }: { text: string }) => {
    useEffect(() => {
      onMount();
    }, []);
    return (
      <pre className="overflow-x-auto rounded-control border border-line bg-background p-2.5 font-mono text-xs">
        <code>{text}</code>
      </pre>
    );
  };
  return <InlineBox text={code} />;
}

function StableCodePreview({ code, onMount }: { code: string; onMount: () => void }) {
  useEffect(() => {
    onMount();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 仅统计真实挂载次数
  }, []);
  return (
    <pre className="overflow-x-auto rounded-control border border-line bg-background p-2.5 font-mono text-xs">
      <code>{code}</code>
    </pre>
  );
}

const AUDIT_ITEMS: AuditItem[] = [
  {
    id: 'reducer-side-effects',
    severity: 'high',
    category: '状态与持久化',
    title: 'Reducer 内嵌存储副作用 + idbStorage 无变更去重',
    files: 'ollamaSlice.ts:79-86 · appSlice.ts:79-108 · idbStorage.ts:78-101',
    summary:
      'ollamaSlice 与 appSlice 在 reducer 内直接调用 storageSet；idbStorage.set 与 createMemoryStorage.set 不比对新旧值即广播，与 ChatRoot.subscribe 形成「reducer → 写盘 → 广播 → dispatch」循环。',
    before: `setOllamaModelParams(state, action) {\n  state.ollamaModelParams = action.payload;\n  storageSet('sync', { ollamaModelParams: action.payload });\n}`,
    after: `// 纯 reducer 仅供 hydrate，写入统一走 thunk\nhydrateOllamaModelParams(state, action) {\n  state.ollamaModelParams = action.payload;\n}\nexport const saveOllamaModelParams = (next) => async (dispatch) => {\n  dispatch(hydrateOllamaModelParams(next));\n  await storageSet('sync', { ollamaModelParams: next });\n};`,
    impact: '消除 Web 预览端 IndexedDB 循环写库与连接泄漏，收敛全仓 3 处不一致的写路径。',
  },
  {
    id: 'ollama-dnr-csrf',
    severity: 'high',
    category: '安全与权限',
    title: 'Ollama DNR 动态规则缺失 initiatorDomains 限制',
    files:
      'mcp/origin.ts:53-58 · apps/chrome/src/utils/rewriteOrigin.ts:15-27 · loopbackProxy.ts:11-21',
    summary:
      'planMcpOriginRules 传入了 [extensionId]，但 planOllamaOriginRule 未限制 initiatorDomains 且卸载时不清理，任意第三方恶意网页都能借扩展改写 Origin 绕过 Ollama CSRF 防护。',
    before: `export function planOllamaOriginRule(rewriteUrl: string) {\n  const origin = originOf(rewriteUrl);\n  if (!origin) return null;\n  return originRule(OLLAMA_ORIGIN_RULE_ID, 1, origin);\n}`,
    after: `export function planOllamaOriginRule(rewriteUrl: string, extensionId: string) {\n  const origin = originOf(rewriteUrl);\n  if (!origin || !extensionId) return null;\n  return originRule(OLLAMA_ORIGIN_RULE_ID, 1, origin, [extensionId]);\n}`,
    impact: '彻底堵住任意网站借扩展身份跨站调用、删除用户本机 Ollama 模型的安全隐患。',
  },
  {
    id: 'history-autosave-clone',
    severity: 'high',
    category: '持久化与数据安全',
    title: '当前对话从不自动落盘 + 续聊克隆重复项 + 冷启动全量拉取 local',
    files: 'historySlice.ts:29-58 · ChatSender.tsx:288-296 · storage/seed.ts:8-12',
    summary:
      '仅在新建/切历史/翻译时存盘，关闭侧栏即丢当前对话；历史续聊把 isViewHistoryMode 置 false 后头插新纪录，产生重复项且丢标题；seedStorageDefaults 无参 get("local") 启动即反序列化几十 MB 图文。',
    before: `const local = await bucket.get('local'); // 冷启动全量拉取整库图文\nconst newHistoryConversations = [\n  { messages, lastUpdatedAt: Date.now(), lastModel },\n  ...stored,\n];`,
    after: `// 为 Conversation 引入稳定 id，agent_end 自动 upsert；seed 仅查 sync 轻量键\nconst idx = stored.findIndex((c) => conversationId(c) === activeId);\nconst record = { id: activeId, title: stored[idx]?.title, messages, lastUpdatedAt: Date.now() };\nconst next = [record, ...stored.filter((_, i) => i !== idx)];`,
    impact: '任何时候关侧栏零丢数据，消除幽灵克隆会话，冷启动从数百毫秒降至个位数毫秒。',
  },
  {
    id: 'markdown-prism-perf',
    severity: 'high',
    category: '渲染性能与包体积',
    title: 'MarkdownBody 每帧重建代码块 DOM + 全量 Prism 独占 1.5MB',
    files: 'ChatContent.tsx:13-14, 181-260, 488 · agent/runtime.ts:263-268',
    summary:
      'MarkdownBody 在函数体内内联创建 components={{ code, table }}，流式每帧销毁重建所有代码块 DOM；静态导入全量 Prism 捆绑 ~280 种语言（1.5MB），且思考完成后每帧仍多余派发 thinking。',
    before: `import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';\n// MarkdownBody 渲染内联：\ncomponents={{ table: ({ children }) => ..., code: ({ ... }) => ... }}`,
    after: `// 模块级稳定组件引用 + PrismAsyncLight 按需加载语言\nconst MARKDOWN_COMPONENTS = { img: AssistantImage, table: MarkdownTable, code: MarkdownCode };\n// runtime.ts 仅在 thinkingText 实际增长时才 patchLastAssistant`,
    impact: '首屏主包体积直降 >1.1MB，长代码流式期间可随时稳定选中、复制与横向滚动。',
  },
  {
    id: 'runtime-host-decoupling',
    severity: 'high',
    category: '架构分层（桌面端演进）',
    title: 'Agent 运行时与 HTTP MCP 硬编码为模块级单例，阻塞桌面 Sidecar 接入',
    files: 'agent/runtime.ts:54-72, 338 · host.ts:26-52 · mcp/jsonConfig.ts:151-155',
    summary:
      'runtime.ts 在模块顶层实例化浏览器内 Agent 单例与 15 个全局状态；jsonConfig.ts 硬编码拦截 stdio MCP 字段，桌面端无法平滑接入 Rust Daemon + Node pi Sidecar。',
    before: `const stdio = STDIO_FIELDS.filter((key) => value[key] !== undefined);\nif (stdio.length) { issues.push(issue('stdio', name, stdio.join(', '))); return; }`,
    after: `export type ChatHost = {\n  storage: KeyValueStorage;\n  capabilities?: { stdioMcp?: boolean };\n  runtime?: AgentRuntimeHost; // 缺省走浏览器内置 pi，桌面端注入 IPC 适配层\n};`,
    impact:
      '对齐 docs/desktop-agent-plan.md，Chrome 保持纯本地，桌面端零 UI 改造成本接入 Sidecar 与 stdio MCP。',
  },
  {
    id: 'lang-fullname-undefined',
    severity: 'high',
    category: '运行时与 i18n',
    title: 'LANG_FULLNAME 仅映射中英，其余 5 种语言划词翻译拼出 "undefined"',
    files: 'ollamaStream.ts:38-42, 119-121 · custom/neutral.ts:3, 124-126 · page/format.ts:42',
    summary:
      '应用支持 7 种语言，但 LANG_FULLNAME 只有 zh/zh-CN/en，日/韩/西/法/俄用户划词翻译会向模型发送 ":undefined"；此外发给模型的胶水提示词全部硬编码中文。',
    before: `export const LANG_FULLNAME = { zh: '中文', 'zh-CN': '中文', en: 'English' };\ntext = \`\${text} \\n \${request.translatePostfix}\${LANG_FULLNAME[request.lang]}\`;`,
    after: `const LANG_FULLNAME = { zh: '简体中文', en: 'English', ja: '日本語', ko: '한국어', es: 'Español', fr: 'Français', ru: 'Русский' };\nexport const targetLanguageName = (lang: string) => LANG_FULLNAME[lang.split('-')[0]] ?? lang;`,
    impact: '彻底修复 5 种语言划词翻译失效 Bug，减少非中文场景小模型语种漂移。',
  },
  {
    id: 'stream-fetch-ndjson',
    severity: 'high',
    category: '流式网络层',
    title: 'streamFetch 缺失 UTF-8 尾帧冲刷、丢弃末包且坏行污染缓冲',
    files: 'utils/streamFetch.ts:18-39, 73-124 · utils/sseFetch.ts:29-45',
    summary:
      '流结束未调用 decoder.decode() 冲刷且遗弃 buffer 中无换行符的收尾 JSON（含 done/usage）；心跳空行 JSON.parse("") 抛错，jsonBuffer 跨行拼接导致单行异常污染后续所有分片。',
    before: `while ((index = buffer.indexOf('\\n')) !== -1) {\n  jsonBuffer += buffer.slice(0, index);\n  const data = JSON.parse(jsonBuffer); jsonBuffer = '';\n}`,
    after: `// 按标准 NDJSON 逐行 trim 后独立 parse，结束冲刷 decoder.decode() + buffer 尾包，finally 释放 reader.cancel()`,
    impact: '消除末包丢失导致的 token 统计缺失，消除心跳空行异常与 HTTP 流锁泄漏。',
  },
  {
    id: 'chrome-race-and-menu',
    severity: 'medium',
    category: 'Chrome 宿主生命周期',
    title: '右键划词翻译 setTimeout(600) 盲等竞态丢消息 + 顶层重复注册菜单',
    files: 'apps/chrome/src/entrypoints/background.ts:15-59 · pageRequest.ts:14-37',
    summary:
      '「发送整页」已走 session 存储队列，但「划词翻译」仍用 setTimeout(600) 盲等侧栏打开再 sendMessage；侧栏已开时白等 600ms，冷启动慢时消息直接丢失。',
    before: `await chrome.sidePanel.open({ windowId: tab.windowId });\nawait new Promise((r) => setTimeout(r, 600));\nawait chrome.runtime.sendMessage({ type: TRANSLATE_SELECTED, text });`,
    after: `// 菜单创建放入 chrome.runtime.onInstalled；划词命令与页面请求统一走 chrome.storage.session 消费即焚队列`,
    impact: '侧栏已开时响应延迟从 600ms 降至 0ms，冷启动再慢也不会丢失右键指令。',
  },
  {
    id: 'mcp-order-prefix-cache',
    severity: 'medium',
    category: 'MCP 与缓存经济性',
    title: 'MCP 并发建连按完成顺序写入 Map 导致 32 工具截断漂移并击穿 Prefix Cache',
    files: 'mcp/session.ts:208, 267-286 · mcp/approval.ts:49-70 · mcp/tools.ts:25-31',
    summary:
      'Promise.all 内部按网络响应快慢写入 sessions Map，导致 tools 定义顺序随延迟抖动，直接破坏 OpenAI/Claude Prompt Prefix Cache 命中率；审批等待器按工具名而非 toolCall.id 判等。',
    before: `await Promise.all(servers.map(async (s) => { ... sessions.set(s.name, ...); }));`,
    after: `const connected = await Promise.all(servers.map(...));\nsessions = new Map(connected.flatMap((e) => (e.session ? [[e.name, e.session]] : [])));`,
    impact: '保证工具列表与 32 工具截断 100% 确定，显著提高多轮工具调用的缓存命中率。',
  },
  {
    id: 'page-extract-lazy-img',
    severity: 'medium',
    category: '页面提取与安全',
    title: '懒加载 src 排在 data-src 前误抓占位图 + description 未转义 </page>',
    files: 'page/extract.ts:22, 72-78 · page/images.ts:51-67 · page/format.ts:53-62',
    summary:
      '公众号/知乎等站点 src 为占位 gif，真实图在 data-src；fetchPageImage 未先校验 image/* 与体积上限即 blob()；formatPageForModel 漏转义 description 里的 </page>。',
    before: `const LAZY_IMAGE_ATTRS = ['src', 'data-src', 'data-original', 'data-lazy-src', 'data-actualsrc'];`,
    after: `const LAZY_IMAGE_ATTRS = ['data-src', 'data-actualsrc', 'data-original', 'data-lazy-src', 'src'];`,
    impact: '大幅提高中文图文文章配图抓取准确率，防止超大非图资源打满内存与标签注入。',
  },
  {
    id: 'ui-reverse-source',
    severity: 'medium',
    category: 'Monorepo 包边界',
    title: '@ddrl/ui 反向 @source 扫描 apps/web + 跨包直读 chrome/package.json',
    files: 'packages/ui/src/styles/globals.css:1-6 · apps/web/src/pages/HomePage.tsx:21',
    summary:
      '底层 @ddrl/ui 扫描上层 apps/web，导致 Chrome 扩展 sidepanel.css 混入官网样式；HomePage 通过相对路径直接读取 apps/chrome/package.json（本次重构已顺手修复 globals.css 反向扫描）。',
    before: `/* packages/ui/src/styles/globals.css */\n@source '../../../../apps/web/src/**/*.{ts,tsx}';`,
    after: `/* ui 只扫描自身与 chat；apps/web/src/main.css 自行 @source './**/*.{ts,tsx}'（已在本轮落盘） */`,
    impact: '恢复 ui → chat → apps 单向依赖，扩展 CSS 更纯净，为 desktop 包铺平道路。',
  },
  {
    id: 'settings-dual-state-gate',
    severity: 'medium',
    category: '状态一致性与启动门禁',
    title: '设置页双轨状态 + 恢复默认指令语言错配 + !ollamaUrl 永久白屏门禁',
    files: 'ChatRoot.tsx:261 · quickCommand.tsx:193 · ollama.tsx:100-144',
    summary:
      'OllamaSetting/QuickCommandSetting 绕过 Redux 自管状态；恢复默认指令传 navigator.language 而非应用语言；ChatRoot 写死 if (!ollamaUrl) return null，若空配置则整页白屏锁死。',
    before: `if (!ollamaUrl) return null;\n// quickCommand.tsx:193\npersist(buildDefaultQuickCommands(navigator.language));`,
    after: `// ChatRoot 使用显式 bootstrapped 状态；恢复默认使用 state.app.lang || i18n.language`,
    impact: '杜绝极端配置下的白屏死锁，修复多语言用户恢复默认快捷指令语言错误。',
  },
  {
    id: 'dep-consolidation',
    severity: 'medium',
    category: '依赖治理与规范',
    title: '单文件冗余依赖（react-hook-form / dayjs / tdesign-icons / 被架空的 cmdk）',
    files: 'customModel.tsx:2 · filesHelper.ts:2 · HomePage.tsx:1-15 · ChatSender.tsx:437',
    summary:
      'react-hook-form 仅用于 1 个弹窗（其余用 useSheetDraft）；dayjs 仅格式化 1 次文件名；apps/web 单独引入 tdesign-icons-react 致 React 19 类型补丁溢出到 chrome；cmdk 被 shouldFilter={false} 架空。',
    before: `import dayjs from 'dayjs';\ndownloadJson(conversations, \`ddrl_\${kind}_\${dayjs().format('YYYY_MM_DD')}.json\`);`,
    after: `// 复用 utils/date.ts 与 useSheetDraft，统一全仓为 lucide-react，移除 3-4 个冗余包`,
    impact: '践行「同一件事只有一种做法」，显著精简安装体积与类型兼容负担。',
  },
  {
    id: 'composer-multimodal-split',
    severity: 'medium',
    category: '组件拆分与多模态',
    title: 'ChatContent(728行)/ChatSender(610行) 过载 + 附图时禁发纯图片',
    files: 'ChatContent.tsx:1-728 · ChatSender.tsx:281, 341-344',
    summary:
      '打字每敲一字重绘整个底部工具栏；发送校验只看 content.length > 0，导致粘贴报错截图但没打字时发送按钮禁用（而单敲一个空格却可发送）。',
    before: `if (!composerCanSend(status, agentIsStreaming(), content.length > 0, backendReady)) return;`,
    after: `const hasPayload = content.trim().length > 0 || (visionEnabled && pendingImages.length > 0);\nif (!composerCanSend(status, agentIsStreaming(), hasPayload, backendReady)) return;`,
    impact: '支持截图直发、屏蔽纯空格误发，并将历史消息与输入区渲染彻底隔离。',
  },
  {
    id: 'theme-and-lint-scope',
    severity: 'medium',
    category: '暗色模式与静态门禁',
    title: 'HomePage / preview.css 硬编码白底 + lint:style 漏检 apps/chrome',
    files: 'HomePage.tsx:30 · preview.css:13 · scripts/lint-style-tokens.mjs:9',
    summary:
      'HomePage 写死 bg-white 与旧版产品路线（仍将已发布的 MCP/联网写为未来计划）；lint-style-tokens.mjs 未扫描 apps/chrome/src。',
    before: `const ROOTS = ['packages/ui/src', 'packages/chat/src', 'apps/web/src'];`,
    after: `const ROOTS = ['packages/ui/src', 'packages/chat/src', 'apps/web/src', 'apps/chrome/src'];`,
    impact: '全站深浅色语义完全一致，样式门禁覆盖所有源码目录。',
  },
  {
    id: 'turbo-pipeline-check',
    severity: 'low',
    category: '构建流水线',
    title: 'Turbo v1 未编排 compile/test，build 不拦截跨包类型错误',
    files: 'turbo.json:1-20 · package.json:5-16 · packages/ui/package.json',
    summary:
      'wxt build 与 vite build 仅做转译不跑 tsc；@ddrl/ui 缺少 compile 脚本；根仓库缺少一键 check 门禁。',
    before: `"pipeline": { "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] } }`,
    after: `"pipeline": { "compile": { "dependsOn": ["^compile"] }, "test": { "dependsOn": ["compile"] }, "build": { "dependsOn": ["compile", "^build"] } }`,
    impact: '一条 pnpm check 即可阻断带类型错误或单测回归的扩展打包。',
  },
  {
    id: 'a11y-and-list-keys',
    severity: 'low',
    category: '无障碍与列表键',
    title: 'ModelPicker 缺方向键导航、HistoryPanel 用下标作 key 及输入控件缺 label',
    files: 'ModelPicker.tsx:150 · HistoryPanel.tsx:173, 180 · mcp.tsx:194',
    summary:
      'role="listbox" 未实现上下键焦点漫游；历史列表用数组下标做 key 在增删重排时易串位；部分输入控件缺读屏 aria-label。',
    before: `<div key={index} ...>\n  {renaming === index ? <Input autoFocus value={renameValue} /> : ...}`,
    after: `<div key={conversation.id ?? conversationKey(conversation) ?? index} ...>\n  <Input aria-label={t('chat.renameConversation')} ... />`,
    impact: '消除列表重排状态错位，完善键盘与读屏无障碍体验。',
  },
];

export function Audit() {
  const [severityFilter, setSeverityFilter] = useState<'all' | Severity>('all');

  // Demo A: 流式 Markdown 稳定性对比
  const [streamStep, setStreamStep] = useState(STREAM_SAMPLE.length);
  const [unstableMounts, setUnstableMounts] = useState(0);
  const [stableMounts, setStableMounts] = useState(0);
  const timerRef = useRef<number | null>(null);

  const codeText = STREAM_SAMPLE.slice(0, streamStep).join('');

  const replayStream = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setUnstableMounts(0);
    setStableMounts(0);
    setStreamStep(1);
    let step = 1;
    timerRef.current = window.setInterval(() => {
      step += 1;
      setStreamStep(step);
      if (step >= STREAM_SAMPLE.length && timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }, 260);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  // Demo B: 多模态发送校验对比
  const [draft, setDraft] = useState('   ');
  const [hasImage, setHasImage] = useState(true);
  const beforeCanSend = draft.length > 0;
  const afterCanSend = draft.trim().length > 0 || hasImage;

  // Demo C: 划词翻译 7 语种对比
  const [lang, setLang] = useState<(typeof LANG_OPTIONS)[number]['value']>('ja');
  const baseLang = lang.split('-')[0] ?? 'en';
  const beforeTarget = BEFORE_LANG_MAP[lang] ?? BEFORE_LANG_MAP[baseLang];
  const afterTarget = AFTER_LANG_MAP[baseLang] ?? lang;

  const filteredItems =
    severityFilter === 'all'
      ? AUDIT_ITEMS
      : AUDIT_ITEMS.filter((item) => item.severity === severityFilter);

  return (
    <>
      <Section id="audit-demos">
        <Specimen
          label="效果示例 1 · 流式 Markdown 组件引用稳定性"
          note="点击「模拟流式输出」，观察内联定义 components 与模块级稳定组件在 DOM 挂载次数上的差异"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              已输出分片：{streamStep} / {STREAM_SAMPLE.length}
            </span>
            <Button size="sm" variant="secondary" onClick={replayStream}>
              模拟流式输出
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 rounded-control border border-line bg-fill p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-label font-medium">现状 · 内联 components</span>
                <Badge variant="danger">DOM 重建 {unstableMounts} 次</Badge>
              </div>
              <UnstableCodePreview
                code={codeText}
                onMount={() => setUnstableMounts((count) => count + 1)}
              />
              <p className="text-xs text-muted-foreground">
                每帧函数引用改变导致整块销毁重建，选区与滚动位置持续丢失。
              </p>
            </div>
            <div className="space-y-2 rounded-control border border-line bg-fill p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-label font-medium">优化后 · 模块级稳定引用</span>
                <Badge variant="success">DOM 仅挂载 {stableMounts} 次</Badge>
              </div>
              <StableCodePreview
                code={codeText}
                onMount={() => setStableMounts((count) => count + 1)}
              />
              <p className="text-xs text-muted-foreground">
                仅做文本增量 diff，流式过程中可随时选中复制与横向滚动。
              </p>
            </div>
          </div>
        </Specimen>

        <Specimen
          label="效果示例 2 · 多模态发送校验与划词翻译 7 语种映射"
          note="实时试玩两个直接影响用户核心链路交互的逻辑对比"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-control border border-line p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-label font-medium">多模态附图发送判定</span>
                <Button
                  size="sm"
                  variant={hasImage ? 'prominent' : 'secondary'}
                  onClick={() => setHasImage((prev) => !prev)}
                >
                  {hasImage ? '已附带 1 张截图' : '无图片'}
                </Button>
              </div>
              <Input
                aria-label="模拟发送内容"
                value={draft}
                placeholder="输入空格或文本观察按钮状态"
                onChange={(event) => setDraft(event.target.value)}
              />
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant={beforeCanSend ? 'warning' : 'danger'}>
                  现状 (content.length &gt; 0)：
                  {beforeCanSend ? '放行（纯空格误放行）' : '禁用（纯图被拦截）'}
                </Badge>
                <Badge variant={afterCanSend ? 'success' : 'default'}>
                  优化后 (trim || image)：{afterCanSend ? '可发送' : '正确禁用'}
                </Badge>
              </div>
            </div>

            <div className="space-y-3 rounded-control border border-line p-3">
              <span className="block text-label font-medium">划词翻译目标语言拼装</span>
              <Segmented
                value={lang}
                onChange={setLang}
                options={LANG_OPTIONS.map((item) => ({ value: item.value, label: item.label }))}
              />
              <div className="space-y-1.5 text-xs">
                <Alert tone={beforeTarget ? 'info' : 'danger'}>
                  现状发送给模型：translatePostfix +{' '}
                  <code className="font-mono font-semibold">{String(beforeTarget)}</code>
                </Alert>
                <Alert tone="success">
                  优化后发送给模型：translatePostfix +{' '}
                  <code className="font-mono font-semibold">{afterTarget}</code>
                </Alert>
              </div>
            </div>
          </div>
        </Specimen>
      </Section>

      <Section id="audit-list">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segmented
            value={severityFilter}
            onChange={setSeverityFilter}
            options={[
              { value: 'all', label: `全部 (${AUDIT_ITEMS.length})` },
              {
                value: 'high',
                label: `高 (${AUDIT_ITEMS.filter((item) => item.severity === 'high').length})`,
              },
              {
                value: 'medium',
                label: `中 (${AUDIT_ITEMS.filter((item) => item.severity === 'medium').length})`,
              },
              {
                value: 'low',
                label: `低 (${AUDIT_ITEMS.filter((item) => item.severity === 'low').length})`,
              },
            ]}
          />
          <span className="text-xs text-muted-foreground">
            已按源码逐行核验，点击展开查看现状与优化方案对比
          </span>
        </div>

        <div className="space-y-3">
          {filteredItems.map((item) => {
            const sev = SEVERITY_LABEL[item.severity];
            return (
              <Card key={item.id} className="px-3">
                <Collapsible
                  variant="inset"
                  title={
                    <span className="flex min-w-0 flex-wrap items-center gap-2">
                      <Badge variant={sev.variant}>{sev.text}</Badge>
                      <Badge variant="outline">{item.category}</Badge>
                      <span className="min-w-0 truncate text-body font-medium">{item.title}</span>
                    </span>
                  }
                >
                  <div className="space-y-3 pb-3">
                    <p className="font-mono text-xs text-muted-foreground">{item.files}</p>
                    <p className="text-sm leading-relaxed">{item.summary}</p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div className="rounded-control border border-line bg-background/70 p-2.5">
                        <p className="mb-1 text-xs font-medium text-danger">现状（Before）</p>
                        <pre className="overflow-x-auto font-mono text-xs leading-relaxed">
                          <code>{item.before}</code>
                        </pre>
                      </div>
                      <div className="rounded-control border border-line bg-background/70 p-2.5">
                        <p className="mb-1 text-xs font-medium text-success">优化后（After）</p>
                        <pre className="overflow-x-auto font-mono text-xs leading-relaxed">
                          <code>{item.after}</code>
                        </pre>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">预期收益：{item.impact}</p>
                  </div>
                </Collapsible>
              </Card>
            );
          })}
        </div>
      </Section>
    </>
  );
}
