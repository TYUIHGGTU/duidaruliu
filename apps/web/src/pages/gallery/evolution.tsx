import { useState } from 'react';

import { Alert, Badge, Card, Chip, Collapsible, Segmented } from '@ddrl/ui';

import { RuleList, Section, Specimen } from './stage';

type EndTarget = 'all' | 'chrome' | 'desktop' | 'web';

interface EvolutionTrack {
  id: string;
  phase: 'Phase 1 · 浏览器跃迁' | 'Phase 2 · 桌面打通' | 'Phase 3 · 自治进化';
  ends: ('chrome' | 'desktop' | 'web')[];
  title: string;
  frontier: string;
  proposal: string;
  highlights: [string, string][];
}

const END_LABELS: Record<'chrome' | 'desktop' | 'web', string> = {
  chrome: 'Chrome 侧栏',
  desktop: 'Desktop 桌面端',
  web: 'Web 端',
};

const TRACKS: EvolutionTrack[] = [
  {
    id: 'remote-skills',
    phase: 'Phase 1 · 浏览器跃迁',
    ends: ['chrome', 'desktop', 'web'],
    title: '远程与本地 Skill 引擎（SKILL.md + /.well-known/ 站点嗅探）',
    frontier:
      'AAIF 开放标准 agentskills.io · Cloudflare Agent Skills Discovery RFC · Mintlify /skill.md',
    proposal:
      '将现有快捷指令升级为「Quick Prompt + 三级渐进披露 SKILL.md」双层架构：启动仅注入 name/description（<100 tokens/个），命中后按需加载正文与子资源。Chrome 扩展后台探测当前网页 /.well-known/agent-skills/index.json 或 /skill.md，一键以只读沙箱挂载站点官方能力。',
    highlights: [
      [
        '内容哈希锁定',
        '远程导入强制计算 SHA-256 写入 skills-lock.json，远端变更需 Diff 确认后升级',
      ],
      [
        '防供应链投毒',
        '借鉴 ClawHavoc 教训：远程 Skill 标记 untrusted 隔离标签并收窄 allowed-tools，禁止诱导执行终端命令',
      ],
      [
        '三端存储映射',
        'Chrome/Web 存 OPFS；Desktop 直接挂载 ~/.ddrl/skills/ 并兼容 .agents/skills/',
      ],
    ],
  },
  {
    id: 'mcp-2026',
    phase: 'Phase 1 · 浏览器跃迁',
    ends: ['chrome', 'desktop', 'web'],
    title: 'MCP 2026-07-28 无状态协议、CIMD 授权与 MCP Apps',
    frontier:
      'MCP 2026-07-28 Stateless HTTP · OAuth CIMD (SEP-991) · Elicitation · @modelcontextprotocol/ext-apps',
    proposal:
      '利用 2026-07-28 取消 Mcp-Session-Id 的无状态特性，彻底解决 Chrome MV3 Service Worker 休眠断连痛点；用静态托管 Client ID Metadata Document 完成 PKCE 无密直连远程 SaaS；接入 Form/URL Elicitation 与 Sandboxed Iframe MCP Apps，在对话内直接渲染交互图表与表单。',
    highlights: [
      ['无状态传输', '支持 server/discover 与 per-request _meta，兼容 2025-11-25 与 2026-07-28'],
      ['表单与外链征询', 'Form Elicitation 直接渲染内联表单卡片；敏感绑定走 URL Mode 独立标签页'],
      ['MCP Apps 画布', 'Chrome 侧栏紧凑卡片 + 展开浮层；Desktop 宽屏支持分栏 Artifact 面板'],
    ],
  },
  {
    id: 'browser-native-voice',
    phase: 'Phase 1 · 浏览器跃迁',
    ends: ['chrome', 'web', 'desktop'],
    title: '浏览器原生 AI、WebMCP 探测与流式神经语音 (TTS/STT)',
    frontier:
      'Chrome Built-in AI (Summarizer/Translator/LanguageModel) · WebMCP (document.modelContext) · kokoro-js / sherpa-onnx',
    proposal:
      '将 Chrome Built-in AI 接入为零配置离线 Provider，消除新用户未启动 Ollama 时的冷启动空白；Content Script 探测页面 document.modelContext (WebMCP) 工具并与 toolGate 审批联动；新增 @TabGroup 跨标签综合与 CSS.highlights 非破坏性批注。语音朗读采用分句流式流水线：浏览器端用 kokoro-js (WebGPU) + Web Speech API 兜底，连接 Desktop 后路由至 Rust sherpa-onnx（Kokoro TTS + SenseVoice STT）实现 300ms 首包发声。',
    highlights: [
      ['WebMCP 探测桥', '自动映射页面注册工具，consequentialHint: true 强制走现有人工确认卡片'],
      ['Text Fragment 溯源', '引用网页自动生成 #:~:text= 深链，日后点击一键跳回原网页精确高亮段落'],
      ['流式分句 TTS', '遇到句末标点满 12 字立即切分预合成，前句播放同时后台合成下句 24kHz PCM'],
    ],
  },
  {
    id: 'harness-frontier',
    phase: 'Phase 2 · 桌面打通',
    ends: ['desktop', 'chrome'],
    title: '极简 Pi 内核之上的可插拔 Harness Engineering 与 OS 沙箱',
    frontier: 'pi-agent-core 钩子 · KV-Cache Append-Only · ScratchFS · Seatbelt/Landlock · ACP',
    proposal:
      '保留 pi-agent-core 极简循环，外围构建 HarnessPipeline：严格 Append-Only 前缀保活 KV-Cache；大体积网页/日志卸载到 ScratchFS 按行读取（Tiered Compaction）；引入 Plan / Ask / Auto-Safe 权限状态机与会话分支 /rewind 快照；桌面端用 macOS Seatbelt / Linux Landlock + 本地域名审批代理实现零容器轻量沙箱，并可选作 ACP Client 接入本机 Claude Code / Codex CLI。',
    highlights: [
      [
        'Context 防火墙',
        '内置 delegate_subagent 与 oracle_consult，快模型派发只读子任务消化多网页噪声',
      ],
      ['AG-UI 事件对齐', 'Desktop Daemon 与各端前端之间采用标准增量流事件同步工具状态与审批'],
      ['Workspaces 规范', '桌面端挂载目录自动加载根与子目录 AGENTS.md 规约'],
    ],
  },
  {
    id: 'llm-wiki-memory',
    phase: 'Phase 2 · 桌面打通',
    ends: ['desktop', 'chrome', 'web'],
    title: '透明个人记忆 (/memories) + Karpathy LLM Wiki 知识库',
    frontier:
      'Karpathy LLM Wiki · Anthropic memory_20250818 · SQLite FTS5 + sqlite-vec (RRF) · Orama',
    proposal:
      '记忆层提供透明可读的 /memories/*.md 工具，profile.md 常驻注入，用户可随时编辑清空；知识库采用 Karpathy 三层架构：Chrome 侧边栏阅读时一键将「正文 Markdown + 溯源深链 + 讨论洞见」推入 /raw，由 Desktop 后台 pi 编译维护 /wiki 双向链接页、index.md 与冲突时间线，Desktop 用 SQLite FTS5 + sqlite-vec（纯扩展用 Orama + Ollama/WebGPU Embed）做毫秒级混合检索。',
    highlights: [
      ['知识复利编译', 'Compile Once, Query Fast：告别碎片切片检索，与 Obsidian / VS Code 共生'],
      ['周期 Wiki Lint', '后台定期校验孤立链接、过期判断与 /raw 原文忠实度'],
      ['双端无缝流转', '浏览器只负责高保真剪藏与标注，桌面端负责落盘编译与全库索引'],
    ],
  },
  {
    id: 'three-end-synergy',
    phase: 'Phase 2 · 桌面打通',
    ends: ['chrome', 'desktop', 'web'],
    title: '三端协同超能力：Thin Shim Native Messaging + 跨设备 PWA',
    frontier: '1Password/Zotero 双进程桥拓扑 · ChatHost 95% UI 复用 · Tailscale/mTLS PWA',
    proposal:
      'Chrome Native Messaging 采用「ddrl-nm-shim 极薄转发器 + ddrl-daemon 常驻守护进程 + Node pi Sidecar」架构，防止扩展重载杀死长任务。桌面端借 Chrome 通道反调用户已登录的内网/公众号/SaaS 标签页；Chrome 侧边栏会话一键「在桌面工作台展开」无缝接力；Web 端通过局域网配对或 Tailscale 直连家/工位 Daemon，化身手机/iPad 随身知识库与远程语音终端。',
    highlights: [
      ['突破孤岛边界', '纯桌面端缺登录态，纯扩展缺本地 PTY/FS，三端融合相互补齐短板'],
      ['ChatHost 扩展', '增量扩展 nativeBridge / tts / wiki 可选接口，React 界面代码复用率 >95%'],
    ],
  },
  {
    id: 'practical-rsi',
    phase: 'Phase 3 · 自治进化',
    ends: ['desktop', 'chrome'],
    title: '安全可审计的自进化 (Practical RSI)：ACE 经验策展 + Git 审批收件箱',
    frontier: 'ACE (Generator-Reflector-Curator) · Voyager 技能蒸馏 · GEPA 轨迹诊断 · DGM 安全经验',
    proposal:
      '吸取 Darwin Gödel Machine Reward Hacking 教训，确立「核心运行时不可自改、声明式资产可进化、Git Diff 人类终审」铁律。每次多轮协作成功后可一键「提炼为 SKILL.md 草稿」；闲时 Reflector + Curator 从纠错/失败轨迹提炼 ACE Playbook 结构化增量（+helpful/+harmful），全部进入「进化提案收件箱」，经人类审核 Diff 批准后才合并进 Git 托管配置库。',
    highlights: [
      ['防坍缩与防漂移', '拒绝重写整段 System Prompt，只对带 ID 的启发式条目做增量 Delta 维护'],
      ['Golden Trace 回归', '每次修改可用历史真实对话轨迹回放验证，不满意随时 git revert 一键回滚'],
    ],
  },
];

export function Evolution() {
  const [endFilter, setEndFilter] = useState<EndTarget>('all');
  const [simulatedSkill, setSimulatedSkill] = useState(false);

  const visibleTracks =
    endFilter === 'all' ? TRACKS : TRACKS.filter((track) => track.ends.includes(endFilter));

  return (
    <>
      <Section id="evolution-matrix">
        <Specimen
          label="三端协同定位与能力分工"
          note="Chrome 与 Web 是不同场景的轻量入口，Desktop 桌面端承载完整电脑能力与常驻后台"
        >
          <RuleList
            items={[
              [
                'Chrome 扩展（浏览器生态入口）',
                '页面问答、网页剪藏（含 Text Fragment 溯源）、WebMCP 探测、@TabGroup 综合、站点 /.well-known/ Skill 嗅探，以及经 Native Messaging 桥接已登录网页给桌面端',
              ],
              [
                'Desktop 桌面端（完整个人 Agent）',
                'Rust Daemon + Node pi Sidecar、PTY/终端与本地 CLI、OS 轻量沙箱（Seatbelt/Landlock）、全量 stdio MCP、Karpathy LLM Wiki 本地编译与 sqlite-vec 检索、sherpa-onnx 语音与 ACE 闲时复盘',
              ],
              [
                'Web 端（纯前端预览 & 随身伴侣）',
                '零安装体验与设计规范画廊（/glass）；通过局域网 mTLS / Tailscale 连接家中 Desktop Daemon 后化身跨设备 PWA 语音/Wiki 终端',
              ],
            ]}
          />
        </Specimen>

        <Specimen
          label="交互示意 · 远程网址 Skill 探测与安全沙箱流程"
          note="模拟在 Chrome 打开某网站（如 docs.example.com/skill.md）时的发现、校验与沙箱挂载契约"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-muted-foreground">
              GET https://docs.example.com/.well-known/agent-skills/index.json
            </span>
            <Chip selected={simulatedSkill} onClick={() => setSimulatedSkill((prev) => !prev)}>
              {simulatedSkill ? '已探测到站点 Skill · 点击收起' : '模拟探测当前网页 Skill'}
            </Chip>
          </div>
          {simulatedSkill ? (
            <Alert
              tone="warning"
              action={<Badge variant="outline">sha256:9f82c1… · 只读沙箱</Badge>}
            >
              <p className="font-medium">发现站点官方 Skill：api-query-guide</p>
              <p className="mt-0.5 text-xs">
                来源已锁定内容摘要；当前以 untrusted
                隔离标签注入上下文，仅允许只读抓取当前域名，禁止调用本地终端或写入文件。
              </p>
            </Alert>
          ) : (
            <p className="text-xs text-muted-foreground">
              点击上方药丸查看远程 Skill 嗅探与哈希锁定提示形态。
            </p>
          )}
        </Specimen>
      </Section>

      <Section id="evolution-roadmap">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segmented
            value={endFilter}
            onChange={setEndFilter}
            options={[
              { value: 'all', label: '全部端' },
              { value: 'chrome', label: 'Chrome 端' },
              { value: 'desktop', label: 'Desktop 端' },
              { value: 'web', label: 'Web 端' },
            ]}
          />
          <span className="text-xs text-muted-foreground">
            完整技术调研与路线图已沉淀至 docs/agent-evolution-roadmap.md
          </span>
        </div>

        <div className="space-y-3">
          {visibleTracks.map((track) => (
            <Card key={track.id} className="px-3">
              <Collapsible
                variant="inset"
                defaultOpen={track.id === 'remote-skills'}
                title={
                  <span className="flex min-w-0 flex-wrap items-center gap-2">
                    <Badge variant="outline">{track.phase}</Badge>
                    <span className="min-w-0 truncate text-body font-medium">{track.title}</span>
                  </span>
                }
              >
                <div className="space-y-3 pb-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {track.ends.map((end) => (
                      <Badge key={end}>{END_LABELS[end]}</Badge>
                    ))}
                    <span className="text-xs text-muted-foreground">{track.frontier}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{track.proposal}</p>
                  <RuleList items={track.highlights} />
                </div>
              </Collapsible>
            </Card>
          ))}
        </div>
      </Section>
    </>
  );
}
