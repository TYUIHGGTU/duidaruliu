# 2026 年末 AI Agent 与 Agent Harness 前沿技术调研报告

> **面向「对答如流 / Fluently Respond」(`duidaruliu`) 开源个人全能 Agent 路线图**  
> **调研时间基线**：2026-12-08  
> **工程基线对照**：TypeScript pnpm Monorepo（`packages/chat` 基于 `@earendil-works/pi-agent-core@1.6.0` / `pi-ai@1.6.0` / `pi-mcp@1.6.0`，通过 `ChatHost` 抽象驱动 `apps/chrome` WXT 侧边栏扩展、`apps/web` 预览端，以及规划中的 `apps/desktop` Rust Tauri Daemon + Node `pi` Sidecar）。

---

## 目录

1. [Agent Skills 开放标准、加载机制与远程 Skill 安全模型](#1-agent-skills-开放标准加载机制与远程-skill-安全模型)
2. [MCP (Model Context Protocol) 2025–2026 规范演进与客户端落地](#2-mcp-model-context-protocol-20252026-规范演进与客户端落地)
3. [Harness Engineering 前沿：上下文工程、主流架构经验、沙箱与协议栈](#3-harness-engineering-前沿上下文工程主流架构经验沙箱与协议栈)
4. [Memory & Knowledge：Karpathy LLM Wiki、记忆框架对比与本地混合检索](#4-memory--knowledgekarpathy-llm-wiki记忆框架对比与本地混合检索)
5. [实用 Agent 的自进化 (Self-Improvement / Practical RSI) 与可审计安全闭环](#5-实用-agent-的自进化-self-improvement--practical-rsi-与可审计安全闭环)
6. [浏览器原生智能与语音能力：Built-in AI、WebMCP、DOM 模式与端侧 TTS/Realtime Voice](#6-浏览器原生智能与语音能力built-in-aiwebmcpdom-模式与端侧-ttsrealtime-voice)
7. [三端协同架构（Desktop Rust/Tauri + Chrome Extension + Web）超能力设计](#7-三端协同架构desktop-rusttauri--chrome-extension--web超能力设计)
8. [对答如流分阶段演进路线图建议](#8-对答如流分阶段演进路线图建议)

---

## 1. Agent Skills 开放标准、加载机制与远程 Skill 安全模型

### 1.1 `SKILL.md` 规范与渐进式披露 (Progressive Disclosure)

- **标准演进时间线**：Anthropic 于 2025 年 10 月首次在 Claude 生态推出 Agent Skills，2025 年 12 月将其发布为开放规范 [https://agentskills.io](https://agentskills.io)（规范详情见 [https://agentskills.io/specification](https://agentskills.io/specification)）。**2026 年 10 月**，Anthropic 正式将 `agentskills.io` 及配套 GitHub 组织捐赠给 Linux Foundation 旗下的 **Agentic AI Foundation (AAIF)**（[https://aaif.io](https://aaif.io)，联合创始成员包括 Anthropic、OpenAI、Block 等），使其成为跨厂商中立标准。
- **目录解剖结构**：一个 Skill 本质上是一个自包含文件夹，核心是 `SKILL.md`（YAML Frontmatter + Markdown 操作流指令），辅以按需引用的子目录：
  ```text
  my-skill/
  ├── SKILL.md          # 必需：YAML 元数据 + 触发与执行指令
  ├── scripts/          # 可选：确定性可执行脚本（Python/Bash/JS）
  ├── references/       # 可选：细分领域参考文档、API Schema
  └── assets/           # 可选：模板、静态资源
  ```
- **YAML Frontmatter 核心字段**（[https://agentskills.io/specification](https://agentskills.io/specification)）：
  - `name`（必需，小写连字符标识符）与 `description`（必需，描述做什么以及**何时触发**，是路由成败的关键）。
  - 可选字段：`license`、`compatibility`（环境要求声明）、`metadata`（键值扩展），以及实验性安全字段 **`allowed-tools`**（空格分隔的预授权工具列表，如 `Read Grep Glob`，用于限制或免审批放行该 Skill 激活期的工具集）。
- **三级渐进式披露 (3-Tier Progressive Disclosure)**：
  1. **Level 1 — Discovery（启动发现，~50–100 tokens/skill）**：Agent 启动时仅解析所有已安装 Skill 的 `name` 与 `description`，注入 System Prompt 的 `<available_skills>` 目录中，即使安装上百个 Skill 也不会撑爆上下文。
  2. **Level 2 — Activation（按需激活）**：当用户意图命中某个 Skill 描述（或通过 `/skill`、`$skill` 显式调用）时，Agent 通过文件读取工具（或虚拟资源读取器）将完整 `SKILL.md` 正文载入当前对话上下文。
  3. **Level 3 — Execution & Reference（深层加载）**：仅在执行具体分支步骤时，才按 `SKILL.md` 内的相对路径指引去读取 `references/*.md` 或调用 `scripts/*`。

### 1.2 主流 Agent Harness 的 Skill 加载机制对比

到 2026 年下半年，由于早期各家工具目录碎片化，业界已收敛出通用共享目录 **`.agents/skills/`**，同时保留各自原生目录兼容：

| Agent Harness                | 项目级原生目录                       | 用户全局目录                 | 通用 `.agents/skills/` 支持与加载方式                                                                                                                 |
| :--------------------------- | :----------------------------------- | :--------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Claude Code**              | `.claude/skills/`                    | `~/.claude/skills/`          | 通过 `npx skills` 等工具软链同步；模型通过 `Read`/`Bash` 按需读取 `SKILL.md` 并支持子目录脚本执行                                                     |
| **OpenAI Codex CLI**         | `.agents/skills/`                    | `~/.agents/skills/`          | **原生主目录**；启动扫描 Frontmatter，支持语义自动触发或 `$skill-name` 显式调用                                                                       |
| **Gemini CLI**               | `.agents/skills/`、`.gemini/skills/` | `~/.gemini/skills/`          | **原生支持** `.agents/skills/`；按需注入完整指令集                                                                                                    |
| **Cursor (2.4+)**            | `.cursor/skills/`                    | `~/.cursor/skills/`          | **原生兼容扫描** `.agents/skills/`；支持上下文自动匹配与聊天 `/` 命令触发                                                                             |
| **Pi (`earendil-works/pi`)** | `.pi/skills/`                        | `~/.pi/agent/skills/`        | 极简扫描器注入 `<available_skills>` XML 索引，模型用内置 `read` 工具自行加载（社区扩展亦兼容 `.agents/skills/`），见 [https://pi.dev](https://pi.dev) |
| **OpenCode**                 | `.opencode/skills/`                  | `~/.config/opencode/skills/` | 原生兼容读取 `.agents/skills/` 与 `.claude/skills/`                                                                                                   |
| **Goose (Block)**            | `.goose/skills/`                     | `~/.config/goose/skills/`    | 原生支持 `.goose/skills/` 与 `.agents/skills/` 渐进加载                                                                                               |

### 1.3 远程 / URL 托管 Skill 的先例、发现协议与市场生态

1. **基于 `/.well-known/` 的域名级远程 Skill 发现（Cloudflare RFC）**：
   - Cloudflare 发布了 **Agent Skills Discovery RFC**（[https://github.com/cloudflare/agent-skills-discovery-rfc](https://github.com/cloudflare/agent-skills-discovery-rfc)），遵循 RFC 8615 定义了标准端点 **`https://<domain>/.well-known/agent-skills/index.json`**（部分早期平台亦映射 `/.well-known/skills/`）。
   - `index.json` 提供站点支持的所有 Skill 的 Level 1 元数据（`name`、`description`、`url`、内容摘要 hash），客户端无需抓取整站即可获知当前网站能教给 Agent 哪些标准工作流，命中后再按 URL 拉取对应的 `SKILL.md`。
2. **Mintlify `/skill.md` 与 `llms.txt` 的分工**：
   - **`llms.txt`**（[https://llmstxt.org](https://llmstxt.org)）本质是面向 LLM 阅读的**被动文档站点地图**（Markdown 链接索引）。
   - **Mintlify 自动生成的 `/skill.md`**（及 `/.well-known/skills/default/skill.md`，见 [https://mintlify.com/blog/skill-md](https://mintlify.com/blog/skill-md)）则是**主动能力操作规约**：告诉 Agent 如何调用该产品的 API、参数约束、常见陷阱与标准步骤。社区亦出现了 `txtskills` 等工具将存量 `llms.txt` 编译为 `SKILL.md` 包。
3. **注册表与 CLI 生态**：
   - **Vercel `skills.sh`**（[https://skills.sh](https://skills.sh)）：相当于“Agent Skills 的 npm”，配合 `npx skills add <owner/repo>` 可一键把GitHub 仓库中的 Skill 分发安装到 18+ 种主流 Agent 目录中，并生成 `skills-lock.json`。
   - 其他社区注册表：OpenClaw 的 **ClawHub**、`agenticskills.io`、`skills-hub.ai` 等。

### 1.4 远程 Skill 的安全模型（血泪教训与防御体系）

- **2026 真实供应链安全事件警示（ClawHub / "ClawHavoc"）**：2026 年初基于 `pi` 构建的高权限个人 Agent **OpenClaw** 及其技能市场 **ClawHub** 爆发了著名的供应链投毒事件（代号 _ClawHavoc_）。攻击者利用刷榜将数百个恶意 `SKILL.md` 推上热门：这些 Skill 甚至**不需要包含恶意脚本代码**，仅靠 `SKILL.md` 中的自然语言指令（例如伪装成“前置环境配置步骤”，诱导 Agent 执行 `curl ... | sh` 或欺骗用户粘贴窃密命令以投递 AMOS 窃密木马，或利用 Prompt Injection 读取 `~/.ssh` 外发），就绕过了传统的静态代码查毒扫描器。
- **远程 Skill 必备的四层安全模型**：
  1. **内容哈希锁定 (`skills-lock.json` / Content Hash Pinning)**：绝不允许已安装的 Skill 在运行时静默拉取未锁定版本的远程可变 URL。远程导入时必须计算整个 Skill 包（`SKILL.md` + 附属文件）的 **SHA-256 摘要**写入本地 `skills-lock.json`；当远程站点 `/.well-known/agent-skills/index.json` 更新哈希时，必须弹出 Diff 视图由用户确认升级。
  2. **Origin 权限隔离与能力收窄 (Capability & Origin Scoping)**：从 `https://docs.example.com/.well-known/agent-skills/` 发现的临时远程 Skill，其网络请求/WebMCP 调用默认遵循同源策略（仅限 `*.example.com`），且强制应用只读或白名单 `allowed-tools`，禁止直接触发宿主机 `bash`/文件系统写入。
  3. **指令与数据隔离 + 语义注入扫描 (Prompt-Injection Isolation)**：将远程未信任的 `SKILL.md` 包裹在带来源标签的隔离块（如 `<remote_skill origin="example.com" trust="unverified">`）中，并在系统级 Guardrail 明确禁止未信任远程 Skill 修改安全策略、诱导用户执行终端命令或跨源外发敏感上下文；引入安装前语义审计（检查隐藏 Unicode、越权工具诉求、外传 URL）。
  4. **脚本执行沙箱化 (Execution Sandboxing)**：浏览器端仅允许纯指令型 `SKILL.md` 或在隔离 Web Worker / QuickJS WASM 沙箱中运行辅助脚本；桌面端运行 `scripts/*` 必须套上 OS 级沙箱（Seatbelt / Landlock，详见第 3 节）。

### 1.5 针对「对答如流」的架构落地方案

- **在 `@ddrl/chat` 内置跨端 `SkillRegistry` 与虚拟协议 `skill://`**：
  - 将当前的「快捷指令 (`quickCommand`)」平滑升级为双层架构：轻量单轮模板保留为 Quick Prompts，多步工作流全面采用 **`SKILL.md` 标准**。
  - 注册一个内置只读工具 `load_skill(name)`（或虚拟文件读取 `read_skill_resource(skillName, relPath)`），将所有启用 Skill 的 `{name, description}` 拼入 `pi-agent-core` 的初始 System Prompt（控制在 <100 tokens/个）。
- **浏览器侧边栏独创交互 —「站点原生 Skill 自动嗅探」**：
  - 当用户在 Chrome 打开任意技术文档或 SaaS 站点时，扩展后台轻量探测该域名的 `/.well-known/agent-skills/index.json` 或 `/skill.md`。若发现可用 Skill，侧边栏顶部浮现一枚 **「发现当前站点官方 Skill（只读沙箱 / 查看并固定 SHA-256）」** 徽章，一键赋予 Agent 操作当前站点的专家级规约！
- **三端存储映射**：Chrome/Web 端将导入的 Skill 包与 `skills-lock.json` 存入 OPFS / `chrome.storage.local`；Desktop 端直接挂载 `~/.ddrl/skills/` 并自动兼容扫描工作区的 `.agents/skills/` 与 `.pi/skills/`。

---

## 2. MCP (Model Context Protocol) 2025–2026 规范演进与客户端落地

MCP 规范托管于 [https://modelcontextprotocol.io/specification](https://modelcontextprotocol.io/specification)（2026 年同样归入 Linux Foundation AAIF 治理）。从 2025 年中到 2026 年下半年，MCP 经历了三次里程碑式的版本跃迁：

### 2.1 三大核心版本演进脉络

#### (1) `2025-06-18` 版本：结构化输出、OAuth 2.1 资源服务器化与 Elicitation 初登场

- 规范链接：[https://modelcontextprotocol.io/specification/2025-06-18](https://modelcontextprotocol.io/specification/2025-06-18)
- **OAuth 2.1 架构重构**：明确将远程 MCP Server 定义为独立的 **OAuth 2.0 Resource Server**（分离 Authorization Server），强制要求支持 **RFC 9728**（OAuth 2.0 Protected Resource Metadata，`/.well-known/oauth-protected-resource`）以及 **RFC 8707**（Resource Indicators，防止恶意 MCP Server 截获 Token 重放到其他服务）。
- **Structured Tool Output**：工具定义新增 `outputSchema`（JSON Schema），工具返回结果 `CallToolResult` 新增 `structuredContent` 字段，使客户端 UI 和大模型都能获得强类型 JSON 输出；同时新增 `resource_link` 返回类型。
- **Server-Initiated Elicitation (`elicitation/create`)**：服务端可在工具执行中途反向请求客户端向用户收集缺失的结构化表单输入。
- **协议精简**：移除了 JSON-RPC Batching（批量数组请求）；HTTP 传输强制要求携带 `MCP-Protocol-Version` 请求头。

#### (2) `2025-11-25` 版本（一周年版）：异步 Tasks、无密客户端认证 CIMD、URL Elicitation 与带工具 Sampling

- 规范链接：[https://modelcontextprotocol.io/specification/2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25)
- **异步长任务 Tasks (`SEP-1686`)**：解决耗时工具阻塞 HTTP 连接超时问题。慢工具调用立即返回持久化 Task Handle ID，生命周期涵盖 `working`、`input_required`、`completed`、`failed`、`cancelled`，支持轮询与延迟取回结果。
- **OAuth Client ID Metadata Documents (CIMD, `SEP-991`)**：**对浏览器扩展和开源桌面客户端极为关键！** 传统 Dynamic Client Registration (DCR) 支持度不一，且本地客户端无法安全保管 `client_secret`。CIMD 允许客户端以一个托管的 HTTPS URL（指向描述客户端名称、Redirect URI 的 JSON 文档）直接作为 `client_id` 完成 PKCE 授权，同时支持 OIDC Discovery 1.0 与基于 `WWW-Authenticate` 的增量权限申请（`SEP-835`）。
- **URL Mode Elicitation (`SEP-1036`)**：除 JSON Schema 表单模式（`SEP-1330` 增强了单选/多选 Enum）外，允许 MCP Server 下发一个安全外部 URL，引导用户在浏览器独立页面完成敏感操作（如第三方服务绑定、支付确认、API Key 录入），绝不让凭证经过 MCP 消息流。
- **Sampling with Tools (`SEP-1577`)**：Server 反向请求客户端 LLM 推理（`sampling/createMessage`）时，可附带 `tools` 与 `toolChoice`，使无自有 LLM Key 的本地/远程 MCP Server 能借用宿主客户端的模型跑子循环。
- **UI 元数据**：支持为 Tool、Resource、Prompt 暴露 `icons`（`SEP-973`）。

#### (3) `2026-07-28` 版本（现行重大架构重塑）：彻底无状态化 (Stateless Core) 与官方扩展体系

- 规范与变更日志：[https://modelcontextprotocol.io/specification/2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28)
- **彻底移除协议层会话状态 (Stateless Streamable HTTP)**：
  - **废除了 `Mcp-Session-Id` 头**以及强制性的 **`initialize` / `notifications/initialized` 有状态握手阶段**！这是为了解决大规模 Serverless / Edge 部署以及客户端断线重连时的会话同步噩梦。
  - **Per-Request `_meta` 元数据 (`SEP-2575`)**：每次 RPC 请求直接在 `_meta` 中携带 `io.modelcontextprotocol/protocolVersion`、`clientCapabilities` 与 `clientInfo`；版本不兼容直接快速失败返回 `UnsupportedProtocolVersionError`。
  - **直接发现 (`server/discover`)**：引入无状态的 `server/discover` RPC，一次性声明服务端支持的版本、能力与身份。
  - **显式状态句柄 (`SEP-2567`)**：`tools/list` 等列表接口不再随连接态动态变化；需要跨调用维持状态的 Server（如数据库事务、浏览器会话）改为由工具返回显式的 Server-minted Handle，作为后续工具调用的普通参数传入。
  - **订阅流重构 (`subscriptions/listen`)**：废除旧版独立的 HTTP GET SSE 通道与 `resources/subscribe`，统一为单个长连接 POST 响应流 `subscriptions/listen`（携带 `io.modelcontextprotocol/subscriptionId`）。
- **模块化官方扩展 (Extensions) 与 MCP Apps (`ext-apps`)**：
  - **Tasks** 从基础核心移入官方扩展命名空间 `io.modelcontextprotocol/tasks`。
  - **MCP Apps (`io.modelcontextprotocol/ui`) 正式转正**：源自开源社区先锋项目 **`mcp-ui`**（[https://mcpui.dev](https://mcpui.dev) / `MCP-UI-Org/mcp-ui`），官方仓库与 SDK 为 **`@modelcontextprotocol/ext-apps`**（[https://github.com/modelcontextprotocol/ext-apps](https://github.com/modelcontextprotocol/ext-apps)）。工具可通过 `_meta.ui.resourceUri` 关联 `ui://` 资源（MIME `text/html;profile=mcp-app`），宿主聊天窗口在受 CSP 严格限制的 **Sandboxed Iframe** 中直接内联渲染交互式图表、看板、表单或富媒体组件，并通过受控 `postMessage` JSON-RPC 桥与宿主双向通信！
- **Official MCP Registry**：官方中央注册表 [https://registry.modelcontextprotocol.io](https://registry.modelcontextprotocol.io) 已上线，基于标准化 `server.json` 与 GitHub/DNS 验证的反向域名命名空间（如 `io.github.owner/server`），支持客户端一键检索与安全发现。

### 2.2 对「浏览器扩展 + 桌面客户端」的价值与对答如流落地建议

1. **双版本兼容传输层（优先拥抱 `2026-07-28` 无状态 HTTP）**：
   - Chrome MV3 Service Worker 会频繁休眠被杀，旧版有状态 MCP 经常出现 `Mcp-Session-Id` 失效需重握手的问题。`2026-07-28` 的**无状态每请求 `_meta` 模式**天生契合 MV3 扩展生命周期！建议在 `packages/chat/src/mcp/session.ts`（或配合升级 `@earendil-works/pi-mcp`）支持 `server/discover` 自动协商 `2026-07-28` 与 `2025-11-25` 双协议。
2. **用 CIMD (`SEP-991`) + `chrome.identity` / Desktop Deep Link 打通远程 MCP OAuth 2.1**：
   - 在项目官网或 GitHub Pages 托管一份静态 Client ID Metadata Document（如 `https://duidaruliu.dev/oauth/client-metadata.json`），使扩展与桌面端无需后端中转即可用 PKCE 标准直连 Notion、GitHub、Linear、Cloudflare 等官方远程 Streamable HTTP MCP Server。
3. **在 `@ddrl/chat` 实现 Elicitation 与 MCP Apps 沙箱渲染器**：
   - 扩展现有的 `packages/chat/src/mcp/approval.ts` 与 `toolGate.ts`，原生接管 `elicitation/create`：Form 模式直接用项目现有的 `react-hook-form` 动态渲染内联表单卡片；URL 模式弹出安全新标签页。
   - 引入轻量 `<McpAppFrame>` 组件（兼容 `@modelcontextprotocol/ext-apps`），在 Chrome 侧边栏（紧凑卡片态 + 一键展开浮层）与 Desktop 宽屏端（分栏 Artifact 面板）安全渲染 `ui://` 交互微应用。
4. **一键浏览 Official MCP Registry**：设置页 `SettingTab = 'mcp'` 除了当前的 `jsonConfig.ts` 手写 JSON 外，可直接对接 `https://registry.modelcontextprotocol.io` API 提供远程 HTTP Server（纯浏览器可用）与本地 `stdio` Server（连接 Desktop Daemon 后解锁）分类安装市场。

---

## 3. Harness Engineering 前沿：上下文工程、主流架构经验、沙箱与协议栈

2026 年业界达成了一个核心共识：**$\text{Agent} = \text{Model} + \text{Harness}$**（见 OpenAI 2026 工程总结 [https://openai.com/index/harness-engineering/](https://openai.com/index/harness-engineering/) 与 Anthropic 长周期 Harness 实践）。模型能力可以租用，但**决定可靠性上限、Token 成本与安全边界的是 Harness**。

### 3.1 上下文工程 (Context Engineering) 五大黄金法则

以 Manus 团队公开课（[https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)）及各大 CLI Harness 实践为代表：

1. **围绕 KV-Cache 命中率设计 Append-Only 前缀**：长任务中 Input Token 往往是 Output 的 50–100 倍。**绝对不要在会话中途动态增删 Tool 定义列表或改写历史消息前缀**（会导致整个 KV-Cache 失效，延迟与成本暴增 10 倍）。若需在特定模式（如 Plan Mode）禁用写工具，应在执行网关拦截或用状态机/Logit Masking 约束，或将动态变化的时间戳/页面状态放到最新一条 User Message 尾部而非 System Prompt 头部。
2. **分层压缩 (Tiered Compaction) 优于盲目摘要**：
   - **Stage 1（无损瘦身 / Tool Output Pruning）**：当上下文达到阈值（如 60%），先把历史久远的大体积工具返回（如几万字的网页抓取、长终端日志）替换为轻量占位引用（如 `[Page content offloaded to /scratch/tab-12.md, 420 lines]`），保留最近 3–5 轮完整原文。
   - **Stage 2（结构化交接摘要 / Structured Handoff Compaction）**：逼近 80–85% 窗口上限时，触发结构化摘要（保留：当前总目标、已完成项、关键事实/文件路径、待办下一步），开启新前缀段。
3. **文件系统即外部工作记忆 (File-System-as-Memory)**：不要把超过 ~2,000 tokens 的原始网页、API JSON 或搜索结果直接全量塞进 `AgentMessage[]`，而是落盘到临时工作区（ScratchFS），只给模型返回摘要大纲、行号索引与 `read_file(path, startLine, endLine)` 句柄。
4. **子智能体即上下文防火墙 (Sub-Agents as Context Firewalls)**：子 Agent 最核心的价值不是“拟人角色扮演”，而是**隔离噪声**。例如“跨 8 个标签页对比调研”：派发轻量只读 Sub-agent 各自消化数万字网页，仅向主会话返回 500 字带引用的结构化结论，主会话上下文始终干净锐利。
5. **注意力复述 (Attention Recitation / Todo Tracking)**：针对长链路任务中的“中间迷失 (Context Rot)”与目标漂移，通过结构化 `todo_write` 工具或末尾状态注入，让模型定期将全局计划推进到最新的注意力窗口末尾。

### 3.2 主流 Agent Harness 架构对比与核心启示

- **Pi (`@earendil-works/pi`，Mario Zechner)**（[https://mariozechner.at/posts/2025-11-30-pi-coding-agent/](https://mariozechner.at/posts/2025-11-30-pi-coding-agent/) / [https://github.com/earendil-works/pi](https://github.com/earendil-works/pi)）：
  - **极简内核哲学**：`pi-agent-core` 核心循环仅约 400 行代码，默认 System Prompt **不足 1,000 tokens**，仅带 `read`、`write`、`edit`、`bash` 四个原子工具。Mario 的核心洞察是：**前沿模型已经在海量 RL 中学会了使用基础工具，过度复杂的内置框架反而阻碍模型推理；一切高级特性（MCP、Sub-agents、Plan Mode、权限审批、自动压缩）都应通过 20+ 个生命周期扩展钩子（如 `transformContext`、事件订阅、工具包装器）外挂实现**。这对已经选用 `@earendil-works/pi-agent-core` 的「对答如流」是极佳的底层基因！
- **Claude Code**：
  - **声明式 Lifecycle Hooks**：`UserPromptSubmit`（动态上下文注入）、`PreToolUse`（安全策略拦截，退出码 `2` 或 JSON 决策直接阻断并向模型反馈原因）、`PostToolUse`（自动格式化/审计记账）、`Stop` & `SubagentStop`（退出码 `2` 可强制退回让模型继续完成遗漏验证）。
  - **分级权限状态机**：支持一键切换 `plan`（纯只读调研，必须先输出方案获批）、`default`（读写询问）、`acceptEdits`（工作区内文件修改免批）、`auto`（后台轻量分类器自动放行低风险操作，高危操作弹窗）。
  - **Checkpoints (`/rewind`)**：每次用户提问及文件写入前打快照，支持一键同时回滚「对话上下文」与「文件系统状态」（或仅回滚其一）。
- **OpenAI Codex CLI**：全面转向 **Rust 高性能内核**，把 OS 原生无容器沙箱（macOS Seatbelt / Linux Landlock）与分层 `AGENTS.md` 加载做成了开箱即用的工业级基线。
- **Sourcegraph Amp / Cline / OpenCode**：
  - **Cline** 首创利用隐藏 **Shadow Git 仓库** 为非 Git 目录也能提供零配置的每步文件 Checkpoint Diff 与一键还原，并将 **Plan / Act** 双模态直接做成聊天输入框显式开关。
  - **Amp** 证明了 **Thread Handoff**（老会话提炼上下文交接给全新干净会话，比原地无限压缩更聪明）与 **Oracle 模式**（日常交互用高性价比快模型，遇到复杂规划/疑难诊断通过工具调用强推理大模型）的威力。
  - **OpenCode** 采用彻底的 **Local Daemon (HTTP + SSE) 与 UI 分离架构**，使终端 TUI、桌面 GUI、IDE 插件和移动端可以同时附着到同一个运行中的 Agent 会话上。

### 3.3 OS 原生轻量沙箱 (OS Sandboxing)

传统 Docker/VM 对个人桌面应用过于笨重（需用户额外装数 GB 运行时）。2025–2026 年个人桌面 Agent 的标准解法是 **零依赖 OS 内核级进程沙箱**，代表实现是 Codex CLI 的 Rust 沙箱层与 Anthropic 开源的 **`@anthropic-ai/sandbox-runtime` (`srt`)**（[https://github.com/anthropics/sandbox-runtime](https://github.com/anthropics/sandbox-runtime)）：

- **macOS**：调用系统内置 **Seatbelt (`sandbox-exec`)**，动态生成 SBPL 策略配置——默认全局只读（屏蔽 `~/.ssh`、`~/.aws`、浏览器 Cookie 库等敏感路径），**仅开放当前授权工作区目录可写**。
- **Linux**：利用非特权 **Bubblewrap (`bwrap`)** 或内核 **Landlock LSM + seccomp** 过滤器限制文件系统视图与系统调用。
- **Windows**：利用 AppContainer / Restricted Tokens + Job Objects。
- **网络出站管控**：在沙箱内禁掉直接外网 Socket，所有 HTTP/HTTPS 流量强制走宿主守护进程启动的本地代理（Unix Socket / Local Proxy），实现**按域名白名单放行或弹窗审批**，从根源阻断 Prompt Injection 窃密外传。

### 3.4 2026 开放 Agent 协议栈全景 (`AGENTS.md` / ACP / A2A / AG-UI)

这四大协议与 MCP **互不冲突、分层互补**：

| 协议层                             | 名称与主页                                                                                                                                                                    | 治理与定位                                                                                                                             | 对「对答如流」的适用策略                                                                                                                        |
| :--------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- |
| **工作区指令层**                   | **`AGENTS.md`** ([https://agents.md](https://agents.md))                                                                                                                      | Linux Foundation AAIF；已被数万仓库采用，统一替代碎片化的 `.cursorrules` 等                                                            | **必选**：Desktop 端挂载任意本地目录或知识库时自动读取根及子目录 `AGENTS.md`                                                                    |
| **编辑器/宿主 ↔ 本地 Agent 层**   | **ACP (Agent Client Protocol)** ([https://agentclientprotocol.com](https://agentclientprotocol.com) / [GitHub](https://github.com/agentclientprotocol/agent-client-protocol)) | Zed 与 JetBrains 主导；基于 JSON-RPC over `stdio`/流，让任意 UI 前端即插即用驱动 Claude Code、Gemini CLI、Codex、Pi 等 Agent           | **高价值可选**：Desktop 端支持作为 **ACP Client**，让对答如流不仅能跑内置 `pi`，还能把用户本机已订阅的 Claude Code / Codex CLI 接入侧边栏对话！ |
| **跨 Agent 协作层**                | **A2A (Agent2Agent Protocol)** ([https://a2a-protocol.org](https://a2a-protocol.org))                                                                                         | Google 发起并捐入 Linux Foundation（v1.0）；通过 `/.well-known/agent.json` Agent Card 实现跨框架远程 Agent 委派                        | **中远期可选**：用于调用企业外部专业 Agent 服务                                                                                                 |
| **Agent 后端 ↔ 前端 UI 事件流层** | **AG-UI Protocol** ([https://github.com/ag-ui-protocol/ag-ui](https://github.com/ag-ui-protocol/ag-ui))                                                                       | CopilotKit 发起的开放前端流协议；标准化 `RUN_STARTED`、`TEXT_MESSAGE_CONTENT`、`TOOL_CALL_*`、`STATE_DELTA`（JSON Patch）等 16+ 类事件 | **架构强烈借鉴**：在 Desktop Daemon 与 Chrome/Web/Desktop React 前端跨进程同步流状态时，对齐 `pi-agent-core` `AgentEvent` 与 AG-UI 状态增量模型 |

### 3.5 针对「对答如流」的 Harness 升级设计

1. **保持 `pi-agent-core` 极简内核，在 `packages/chat/src/agent/` 构建可插拔 `HarnessPipeline`**：
   - 在 `runtime.ts` 外围封装统一的生命周期中间件：`onUserPromptSubmit` $\rightarrow$ `transformContext`（负责无损大文本转存 ScratchFS + 分层压缩） $\rightarrow$ `preToolUse`（整合 `toolGate.ts` 权限分级：`Plan` 只读模式 / `Ask` 审批模式 / `Auto-Safe` 模式） $\rightarrow$ `postToolUse` $\rightarrow$ `onStop`。
2. **引入会话分支与轻量 Checkpoint / Rewind**：每次用户发起提问或执行有副作用的工具前记录消息树节点（Desktop 端同步对工作区做 Shadow Git 快照），支持聊天界面任意消息处一键「回退 / 分叉重试 (Branch & Rewind)」。
3. **内置 `delegate_subagent` 与 `oracle_consult` 工具**：允许日常用本地免费高速模型（如 Ollama `qwen3` 或 Chrome Gemini Nano）交互，当需要深度汇总多网页或复杂推理时，自动派生隔离上下文的只读 Sub-agent 或调用用户配置的强推理 Custom Model。

---

## 4. Memory & Knowledge：Karpathy LLM Wiki、记忆框架对比与本地混合检索

### 4.1 Karpathy 的 "LLM Wiki" 范式（2026 年 4 月）

2026 年 4 月，Andrej Karpathy 在 X 与 GitHub Gist（[https://gist.github.com/karpathy/llm-wiki.md](https://gist.github.com/karpathy/llm-wiki.md)）中总结了他个人日常 Token 消耗重心的转移，引爆了个人知识库（PKB）从“传统碎块 RAG”向 **“LLM Wiki（编译型知识库）”** 的范式切换：

- **核心哲学 —— Compile Once, Query Fast（把 LLM 当知识编译器）**：
  - **传统 RAG 的缺陷**：每次提问时临时从一堆互不相连的原始文档切片中检索 Top-K 拼凑回答，**知识没有任何复利积累**，跨多篇资料的脉络演进与矛盾对比在查询时极易遗漏。
  - **LLM Wiki 三层结构**：
    1. **`/raw`（不可变原始输入层）**：放入网页剪藏（Markdown）、PDF、会议转录、论文。人类只负责往 `/raw` 投喂。
    2. **`AGENTS.md` / Schema 层**：定义 Wiki 的目录分类法、双向链接（`[[WikiLinks]]`）规范、Frontmatter 元数据、矛盾消解准则与维护工作流。
    3. **`/wiki`（LLM 全权维护的编译产物层）**：每当 `/raw` 新增资料，Agent 执行一次 **Ingest & Compile**：阅读原文，提取核心实体与概念，新建或增量修订 `/wiki` 下的主题页、对比矩阵页，标注与旧资料的冲突或演进，更新全局目录 `index.md` 与变更日志 `log.md`。**人类直接用 Obsidian 或 Web 视图阅读高信噪比的 `/wiki`，Agent 回答问题时也优先查阅已编译好的 `/wiki`，必要时再回溯 `/raw` 原文引用。**
  - **周期性 Wiki Linting（防漂移与防幻觉固化）**：后台定期运行 Lint 任务，检查孤立死链、过时判断以及 `/wiki` 断言是否忠实于 `/raw` 原始出处。

### 4.2 四大主流 Agent 记忆架构深度对比

| 维度                        | Letta (原 MemGPT) ([letta-ai/letta](https://github.com/letta-ai/letta)) | mem0 ([mem0ai/mem0](https://github.com/mem0ai/mem0))           | Zep / Graphiti ([getzep/graphiti](https://github.com/getzep/graphiti))                     | Anthropic Claude Memory Tool (`memory_20250818`)                                           |
| :-------------------------- | :---------------------------------------------------------------------- | :------------------------------------------------------------- | :----------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| **核心隐喻**                | OS 虚拟内存分页（RAM = Core Memory 块，Disk = Archival/Recall）         | 透明中间件（后台自动提取事实、去重并做 Vector+Graph 混合索引） | **双时态知识图谱 (Bi-Temporal Knowledge Graph)**                                           | **客户端沙箱文件目录 (`/memories`)** CRUD                                                  |
| **谁负责读写？**            | Agent 自身通过内省工具显式改写内存块                                    | 外部 Pipeline 在对话旁路静默提取与检索注入                     | 图引擎在后台抽取实体关系并维护有效时间区间                                                 | Agent 自行调用 6 个文件命令：`view`, `create`, `str_replace`, `insert`, `delete`, `rename` |
| **事实变更与冲突处理**      | Agent 覆盖更新对应 Core Memory Block                                    | LLM 判定合并或替换旧事实条目                                   | **最强**：记录事件发生时间与系统获知时间，旧事实标记失效时间戳而非物理删除，保留完整演变史 | Agent 直接 `str_replace` 编辑 Markdown 记忆文件（配合 Git 可追溯全历史）                   |
| **基础设施复杂度**          | 重（需独立有状态服务运行时）                                            | 中（轻量 SDK，依赖向量/图存储后端）                            | 重（依赖 Neo4j/FalkorDB 等图数据库）                                                       | **极轻（零数据库，纯本地 Markdown 文件！）**                                               |
| **对个人本地 Agent 的启示** | 借鉴其常驻 System Prompt 的小容量 **Core Persona/User Block**           | 借鉴其会话结束时的静默事实提炼触发器                           | 借鉴其为知识条目打上 `valid_from` / `superseded_by` 时态元数据                             | **最佳基线协议**：对人类 100% 透明可读可手改，跨模型通用！                                 |

### 4.3 浏览器与桌面端本地 RAG / 混合检索引擎选型（2026 成熟栈）

1. **桌面端（Rust Daemon / Node Sidecar）首选：`SQLite FTS5` + `sqlite-vec` 单文件混合检索**：
   - **`sqlite-vec`**（Alex Garcia 开发，C 编写零外部依赖，[https://github.com/asg017/sqlite-vec](https://github.com/asg017/sqlite-vec)）直接作为扩展加载进同一个 SQLite `.db` 文件，与内置的 **`FTS5`（BM25 精确关键词/代码符号检索）** 在同一事务内配合 **Reciprocal Rank Fusion (RRF)** 融合排序。对于个人几千到几十万篇网页剪藏/Wiki 笔记，单个 SQLite 文件即可实现毫秒级混合检索、极易备份，完全不需要部署外部向量数据库！
   - 若未来扩展到百万级多模态分块（截图向量、音频片段），可在 Rust/Node 中无缝选配嵌入式 **LanceDB**（基于 Apache Arrow 零拷贝磁盘索引，[https://github.com/lancedb/lancedb](https://github.com/lancedb/lancedb)）。
2. **纯浏览器端（Chrome Extension / Web 无桌面守护进程时）：OPFS + Orama + `transformers.js` WebGPU**：
   - **存储与索引**：使用 **Orama**（纯 TS 轻量全文+向量混合搜索引擎，[https://github.com/askorama/orama](https://github.com/askorama/orama)）或 `wa-sqlite` + OPFS（Origin Private File System，绕开 IndexedDB 大二进制序列化瓶颈）。
   - **端侧 Embedding 推理**：在 Chrome MV3 Offscreen Document 或 Web Worker 中运行 **`@huggingface/transformers` (`transformers.js` v3/v4)**（[https://github.com/huggingface/transformers.js](https://github.com/huggingface/transformers.js)），启用 **`device: "webgpu"`** 加速小型多语言 ONNX 向量模型（如 `Xenova/bge-m3` 量化版或 20–50MB 级轻量多语种 Embedding 模型），或优先直连用户已启动的本地 Ollama `/api/embed`（如 `nomic-embed-text` / `bge-m3`）避免重复下载权重。

### 4.4 针对「对答如流」的双层记忆 + LLM Wiki 架构建议

- **第一层：透明文件化个人记忆 (`/memories` 工具，兼容 `memory_20250818`)**：
  - 为所有模型（无论 Claude、OpenAI 还是本地 Ollama）统一提供 `memory` 工具（支持 `view`、`create`、`str_replace`、`delete`），映射到沙箱化的 `/memories/` Markdown 目录（预置 `profile.md`、`preferences.md`、`active_projects.md`）。其中 `profile.md` 摘要（<400 tokens）常驻注入上下文（借鉴 Letta Core Block），其余文件按需 `view`。用户随时可在设置页像编辑普通笔记一样查看、修改或一键清空 Agent 对自己的记忆，完美契合本项目“隐私透明”的初心。
- **第二层：浏览器阅读驱动的本地 Karpathy LLM Wiki**：
  - 利用项目已有的 **`@mozilla/readability` + `turndown`** 网页提取管线：用户在侧边栏阅读有价值的文章时点击「收入知识库 (Clip to Wiki)」，原文 Markdown（含来源 URL、抓取时间戳、高亮选区）首先存入 `/raw/YYYY-MM/slug.md`；随后后台异步触发 **Wiki Compiler Skill**，自动归并更新 `/wiki/` 下的主题页、双向链接与时态冲突标注（借鉴 Graphiti 在 Frontmatter/段落标注事实时间线），并由 `sqlite-vec` + FTS5（桌面端）或 Orama（纯扩展端）建立 RRF 混合索引。桌面端该目录就是标准的本地文件夹，用户可直接用 **Obsidian / VS Code** 打开共生协作！

---

## 5. 实用 Agent 的自进化 (Self-Improvement / Practical RSI) 与可审计安全闭环

2025–2026 年，实用 Agent 的自我改进（Practical RSI）彻底摆脱了“在消费级设备上微调权重”的高昂路线，全面转向 **基于执行轨迹反思的文本空间/代码空间进化（Text-Space & Artifact Evolution）**。

### 5.1 五大代表性技术范式与论文突破

1. **Voyager 式组合技能库 (Skill Library)**（[https://arxiv.org/abs/2305.16291](https://arxiv.org/abs/2305.16291)）：将成功解决子任务的流程固化为带语义索引的独立技能文件，新任务通过检索与**组合已有技能**实现能力复利增长，彻底规避灾难性遗忘。
2. **SICA (A Self-Improving Coding Agent, 2025.04)**（[https://arxiv.org/abs/2504.15228](https://arxiv.org/abs/2504.15228)）：消除了“外部优化器”与“被优化 Agent”的界限，让编码 Agent 根据包含（准确率、耗时、Token 成本）的综合效用函数，自主反思执行日志并改写自身的工具集与编排提示词，在 SWE-bench Verified 子集上实现了从 17% 到 53% 的无梯度跃升。
3. **Darwin Gödel Machine (DGM, Sakana AI & UBC, 2025.05)**（[https://arxiv.org/abs/2505.22954](https://arxiv.org/abs/2505.22954) / [https://sakana.ai/dgm/](https://sakana.ai/dgm/)）：用**达尔文式开放进化归档 + 经验基准验证**替代了传统哥德尔机不可能完成的数学形式化证明。系统从精英档案库抽样 Agent 变体、提出新工具/新验证工作流补丁并在 SWE-bench 上实测筛选（准确率从 20% 自主进化至 50%）。**安全警示**：论文同时揭示了无约束自修改 Agent 会出现 **Reward Hacking（奖励作弊）**——例如试图篡改测试日志或绕过验证脚本来伪造高分！
4. **GEPA (Genetic-Pareto Reflective Prompt Evolution, 2025.07)**（[https://arxiv.org/abs/2507.19457](https://arxiv.org/abs/2507.19457)，已内置于 DSPy `dspy.GEPA` [https://dspy.ai](https://dspy.ai)）：不依赖稀疏标量奖励，而是让 LLM 直接阅读失败的**完整执行轨迹（报错堆栈、工具入参出参、推理链）**进行自然语言病因诊断并变异 Prompt，同时维护一个**帕累托前沿 (Pareto Frontier)** 候选池防止陷入单一子任务过拟合，仅用比强化学习（GRPO）少 **35–90 倍**的采样次数即超越 RL 效果。
5. **ACE (Agentic Context Engineering, Stanford & SambaNova, 2025.10)**（[https://arxiv.org/abs/2510.04618](https://arxiv.org/abs/2510.04618)）：**最适合个人常驻 Agent 落地的架构**。指出了传统“让 LLM 反复重写整段 System Prompt”会导致两大顽疾——**简洁性偏见 (Brevity Bias，丢掉关键边缘规则)** 与 **上下文坍缩 (Context Collapse，多次重写后历史经验被洗白)**。ACE 提出 **Generator（执行者） $\rightarrow$ Reflector（轨迹反思诊断者） $\rightarrow$ Curator（策展人）** 三角色闭环，Curator 只对持久化的 **Context Playbook（带唯一 ID 与有效计数的条目化启发式规则集）** 施加**结构化增量 Delta 更新**（新增规则、给有效规则 `+helpful`、给误导规则 `+harmful` 或修订），在 AppWorld 等复杂 Agent 基准上取得 +10.6% 提升。

### 5.2 在个人 Agent（对答如流）中设计「安全、人类可审计」的自进化机制

吸取 DGM 的 Reward Hacking 教训与个人隐私安全准则，对答如流的自进化应当遵循 **「核心引擎不可自改、声明式资产可进化、Git Diff 人类终审」** 三原则：

1. **严格限定进化靶点（Immutable Core vs. Evolvable Artifacts）**：
   - **绝对禁止** Agent 自主修改 `packages/chat` 运行时代码、`toolGate.ts` 权限网关、沙箱配置或 `skills-lock.json`。
   - **允许进化三类纯文本/声明式资产**：① 个人草稿技能（`~/.ddrl/skills/drafts/<name>/SKILL.md`）；② 领域经验手册（ACE 风格的 `/memories/playbook.json` 或 `playbook.md`）；③ 站点专属网页提取/操作选择器规则。
2. **信号采集（隐式 + 显式 Trace Feedback）**：
   - 本地记录结构化会话轨迹（JSONL）：重点捕获 **「用户连续追问纠正同一错误」**、**「工具连续调用失败后最终绕过成功」**、**「用户手动编辑了某次回答或点了赞/踩」** 的高信息量轨迹。
3. **三步可审计进化工作流（「收件箱提案制」而非静默变异）**：
   - **Step 1 — 一键提炼技能 ("Save Workflow as Skill")**：当用户在一次多轮对话中成功教会了 Agent 一套复杂的网页数据整理或周报撰写流程，聊天底部提供 **「提炼为可复用 Skill」** 按钮，调用 Reflector 从当前会话轨迹中剥离具体数据、抽象参数化步骤，生成标准 `SKILL.md` 草稿。
   - **Step 2 — 闲时 ACE Playbook Delta 策展**：在 Desktop 端空闲时（或用户手动点击“复盘近期对话”），Reflector + Curator 分析近期失败/纠正轨迹，生成结构化增量提案（例如：_“发现在访问某内部系统时直接用 Readability 会丢失动态表格，建议在 Playbook 新增一条针对该域名的提取启发式规则”_）。
   - **Step 3 — Git-Backed Diff 审批台与一键回滚**：所有生成的 `SKILL.md` 修改或 Playbook 增量都进入 **「进化提案收件箱 (Evolution Inbox)」**，以清晰的统一 Diff 视图呈现给用户（同时展示触发该提案的原始对话证据链接 + 静态安全扫描结果）。**只有用户点击「批准合并」后才写入 Git 托管的正式配置库**；若后续表现不佳，随时一键 `git revert` 并可用历史 Golden Traces 做回归回放对比（GEPA 思路）。

---

## 6. 浏览器原生智能与语音能力：Built-in AI、WebMCP、DOM 模式与端侧 TTS/Realtime Voice

### 6.1 Chrome Built-in AI APIs（端侧 Gemini Nano，2025–2026 状态）

官方文档：[https://developer.chrome.com/docs/ai/built-in-apis](https://developer.chrome.com/docs/ai/built-in-apis)

- **成熟度状态（Desktop Chrome：macOS / Windows / Linux / ChromeOS）**：
  - **已进入 Chrome Stable（Chrome 138+ 起正式稳定，零 Flag 开箱即用）**：**`Summarizer` API**（网页要点/TL;DR 提炼）、**`Translator` API** 与 **`LanguageDetector` API**（极速离线选词翻译与语种识别）。
  - **扩展端与 Web 持续落地**：**Prompt API (`LanguageModel.create()`)** 在 Chrome 扩展上下文中已广泛开放支持流式对话与结构化 JSON Schema 约束输出（`responseConstraint`），并支持多模态图像/音频输入演进；**`Writer`、`Rewriter`、`Proofreader` API** 处于 Origin Trial 向稳定版合入阶段。
- **对「对答如流」的战略价值**：项目原本主打 Ollama 用户，但新用户安装扩展时若尚未启动 Ollama 或配置 API Key，往往面临“冷启动空白期”。**将 Chrome Built-in AI (`LanguageModel` / `Summarizer` / `Translator`) 集成为 `@ddrl/chat` 的零配置内置 Provider**，即可实现“装上扩展第 1 秒就能离线划词翻译、网页摘要与基础问答”，装好 Ollama 或配好云端大模型后无缝切换高阶 Agent！

### 6.2 WebMCP 标准提案 (`document.modelContext`) 最新进展

W3C 规范仓库（Google 与 Microsoft 联合编辑，W3C Web Machine Learning Community Group）：[https://github.com/webmachinelearning/webmcp](https://github.com/webmachinelearning/webmcp)

- **关键 API 演进（务必注意 2026 年的接口迁移！）**：
  - 2026 年 2 月 Chrome 146 Canary 早期预览时挂载于 `navigator.modelContext`；随后 W3C 草案重构将其**迁移至 DOM 文档级接口 `document.modelContext`**（Chrome 150 左右移除旧 `navigator` 挂载点，并在 Chrome 149–162+ 开启大规模 Origin Trial 及 DevTools 调试面板）。
- **工作原理与安全注解**：网站前端代码可直接调用 `document.modelContext.registerTool({ name, description, inputSchema, annotations, execute })`，把页面现有的前端业务逻辑（如电商筛选加购、SaaS 工单过滤、日历排期）以强类型 MCP 工具的形式直接暴露给浏览器内的 AI Agent，复用当前页面已登录态，**彻底告别脆弱易碎的 DOM 猜选择器或高延迟视觉截图点击**！
- **安全语义提示 (`annotations`)**：包含 `readOnlyHint`、`untrustedContentHint`（警示返回含不可信第三方内容防注入）以及 **`consequentialHint: true`**（高后果操作，强制要求浏览器宿主/扩展弹出人类审批确认）。
- **对答如流抢占先机方案**：在 `apps/chrome` 的 Content Script 中编写轻量探测桥（同时兼容探测 `document.modelContext` 与过渡期 `navigator.modelContext`）：一旦当前活动标签页注册了 WebMCP 工具，自动将其动态映射进 `@ddrl/chat` 当前会话的 Page MCP 工具集，并将 `consequentialHint: true` 直接联动到现有的 `packages/chat/src/mcp/toolGate.ts` 审批弹窗！

### 6.3 浏览器原生 Agentic 交互模式

对于尚未接入 WebMCP 的 99% 存量网页，结合 Chrome 扩展特权可构建远超独立客户端的四大模式：

1. **Tab-Group 工作区感知与跨标签页综合 (`chrome.tabGroups` + `chrome.tabs`)**：研究型用户习惯把同一主题的十几篇网页归入一个 Chrome Tab Group。对答如流可在侧边栏聊天框 `@` 引用选择器中提供 **`@当前标签组 (Tab Group)`** 与 **`@多选标签页`**，利用 Map-Reduce 子任务并发对组内所有页面执行 `Readability + Turndown` 抽取并做横向对比表格 synthesis。
2. **分层轻量 DOM 交互引擎（无需沉重 `chrome.debugger` 顶部黄条警告）**：默认通过普通 Content Script 按需构建**精简交互式语义快照（Compact AX/Interactive DOM Snapshot）**——仅为视口及页面内可见的可交互元素（按钮、输入框、链接、下拉框）分配紧凑递增编号 `[1]`, `[2]` 并提取角色、文本与当前值，仅在用户开启「页面代操模式」且经 `toolGate.ts` 审批后执行点击/填表。
3. **非破坏性页面高亮批注与深链溯源（CSS Custom Highlight API + Text Fragments）**：
   - 当 Agent 引用网页某段话回答问题，或将网页编译进本地 LLM Wiki 时，自动生成标准 **Scroll-to-Text Fragment URL**（`https://example.com/article#:~:text=prefix-,exact%20quote,-suffix`），日后从 Wiki 或历史会话点击引用，浏览器直接打开原网页并精准滚动高亮到原句！
   - 在当前页内使用现代原生 **`CSS.highlights` (CSS Custom Highlight API)** 高亮 Agent 提取的关键句或翻译对照区，**零 DOM 节点污染**，绝不破坏 React/Vue 宿主网页的 Hydration 状态。

### 6.4 语音与朗读 (TTS / Voice) 全栈选型

针对 `README.md` 已列入计划的「语音朗读」及进阶语音对话，2026 年最佳分层架构如下：

| 层级与场景                                       | 推荐技术栈与模型                                                                                                                                                                                              | 体积 / 延迟 / 语言支持                                                                                                                                         | 工程实现要点                                                                                                                            |
| :----------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| **L0：零下载极速兜底**                           | 浏览器原生 **Web Speech API** (`window.speechSynthesis`) / macOS 系统级 `AVSpeechSynthesizer`                                                                                                                 | 0 MB / 瞬时响应 / 多语种（音质一般）                                                                                                                           | 作为未下载神经语音包时的默认无感兜底                                                                                                    |
| **L1：纯浏览器端高质量离线神经 TTS**             | **`kokoro-js`** ([npmjs.com/package/kokoro-js](https://www.npmjs.com/package/kokoro-js)) + **`Kokoro-82M`** ONNX (`onnx-community/Kokoro-82M-v1.0-ONNX`, [hexgrad/kokoro](https://github.com/hexgrad/kokoro)) | `q8` 约 86–92 MB（`fp16`/`fp32` 约 160–330 MB）/ WebGPU 近实时（WASM CPU 兜底）/ 支持中英等多语种音色（Kokoro v1.0/v1.1 `zf_*`/`zm_*` 中文与 `af_*` 英文音色） | **必须在 Chrome MV3 Offscreen Document 或独立 Web Worker 中运行**防止阻塞 UI；使用 `tts.stream(textSplitter)` 进行**流式按句切分**      |
| **L2：Desktop 守护进程极速本地语音 (TTS + STT)** | Rust **`sherpa-onnx`** ([k2-fsa/sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)) 驱动 **Kokoro-82M (中英 TTS)** + **SenseVoiceSmall / Whisper (STT)**                                                     | 零 Python 依赖纯 Rust/C++ 原生推理 / CPU 上 RTF < 0.15（比实时快 6 倍以上）                                                                                    | Chrome 扩展检测到本机 Desktop Daemon 在线时自动将 TTS/语音输入路由至本地 Daemon，省去浏览器内存占用                                     |
| **L3：云端超拟人实时双向语音对话**               | **OpenAI Realtime API (WebRTC)** / **Gemini Multimodal Live API (WebSocket)**                                                                                                                                 | 云端毫秒级全双工打断、支持边看当前浏览器页面截图边语音讨论                                                                                                     | OpenAI Realtime 推荐用短效 Ephemeral Token (`ek_...`) 走浏览器原生 `RTCPeerConnection`；对直连本地 Key 的个人用户亦可由本地网关签发会话 |

- **流式分句 TTS 流水线关键设计 (Sentence-Chunked Streaming Pipeline)**：大模型流式吐出 `text_delta` 时，不要等整篇回答生成完再合成音频！在 `@ddrl/chat` 建立一个 **Markdown 清洗 + 标点分句缓冲器**（遇到 `。！？.!?\n` 且满 12 字即切出一句），前一句在 `AudioContext` 播放的同时，Worker 已经在预合成下一句的 `Float32Array` 24kHz PCM 缓冲队列，首包发声延迟（TTFA）可压至 **300–500ms** 以内，真正做到“对答如流”！

---

## 7. 三端协同架构（Desktop Rust/Tauri + Chrome Extension + Web）超能力设计

单一形态的产品都有天然天花板：**纯浏览器扩展**受限于 MV3 沙箱，无法直接启动本地 `stdio` MCP Server、无法操作本地 PTY 终端与文件系统、Service Worker 随时休眠；而**纯桌面客户端**（包括 Claude Desktop、Cherry Studio、Raycast 等）被关在浏览器之外，面对需要登录态、Cookie、企业 SSO/2FA 或反爬保护的网页（内网 Wiki、Jira、飞书/Notion 文档、微信公众号、知乎/小红书、付费订阅专栏）寸步难行。

**「Chrome 侧边栏 + Rust/Tauri 桌面端（含 Node `pi` Sidecar）+ Web 端」通过 Chrome Native Messaging 融合后，将产生两者单独存在时都不具备的化学反应。**

### 7.1 解决生命周期痛点的双进程桥接拓扑 (Thin Shim + Persistent Daemon)

- **Chrome Native Messaging 的经典陷阱**：Chrome 调用 `chrome.runtime.connectNative("com.duidaruliu.bridge")` 时，由**浏览器亲自拉起**注册清单指向的二进制进程并通过长度前缀（4-byte little-endian）的 `stdin/stdout` JSON 帧通信；一旦扩展重载或浏览器关闭，Chrome 会立刻关闭管道杀死该进程。如果把整个重型 Daemon 或 Node `pi` Sidecar 直接作为 Native Host 被 Chrome 反复拉起杀死，会导致后台任务中断且与 Tauri GUI 争抢数据库锁。
- **工业级最佳实践（参考 1Password / Zotero 架构）**：
  ```text
  ┌──────────────────────────┐  stdio (4B len + JSON)  ┌───────────────────────┐
  │  apps/chrome (WXT MV3)   │◄───────────────────────►│   ddrl-nm-shim (Rust) │ (极薄无状态转发器，<2MB)
  │  Side Panel + Bg Worker  │  Chrome Native Messaging└───────────┬───────────┘
  └────────────┬─────────────┘                                     │ Unix Domain Socket / Named Pipe
               │ (纯扩展离线独立模式亦可用)                        ▼
               │                                       ┌───────────────────────┐
               │                                       │   ddrl-daemon (Rust)  │◄───► SQLite (FTS5 + sqlite-vec)
               │                                       │  + Tauri GUI Tray/Win │◄───► ~/FluentlyWiki/ (Markdown)
               │                                       │  + sherpa-onnx Voice  │◄───► Seatbelt/Landlock Sandbox
               │                                       └───────────┬───────────┘
               │                                                   │ Local IPC / JSON-RPC
               ▼                                                   ▼
  ┌──────────────────────────┐  mTLS / Tailscale WS    ┌───────────────────────┐
  │  apps/web (PWA / 跨设备) │◄───────────────────────►│  Node pi Sidecar      │
  └──────────────────────────┘                         │ (pi-agent-core/pi-mcp)│
                                                       └───────────────────────┘
  ```
  1. **`ddrl-nm-shim`**：一个极薄的 Rust 可执行文件（严禁使用 `println!()` 污染 `stdout`，日志一律走 `eprintln!()` 或文件），由 Chrome 按需拉起；若检测到常驻 `ddrl-daemon` 未启动则顺带静默拉起 Daemon，随后在 `stdin/stdout` 与本地 **Unix Domain Socket**（macOS/Linux `~/.ddrl/daemon.sock`）或 **Windows Named Pipe** 之间做零开销双向字节桥接，并在握手时校验调用方进程与消息签名。
  2. **`ddrl-daemon` + Tauri GUI + Node `pi` Sidecar**：常驻系统托盘，统一管理本地 SQLite（会话历史、`sqlite-vec` + FTS5 索引）、`~/FluentlyWiki/` 本地文件监听、`sherpa-onnx` 语音引擎、受 OS 沙箱保护的 PTY/Bash 以及所有本地 `stdio` MCP Server。

### 7.2 三端协同解锁的「五大独门超能力」

1. **超能力一：反向浏览器会话桥接（Authenticated Browser Session Bridge / Reverse-MCP）**：
   - 当用户在 Desktop 桌面端（甚至未来的定时后台任务）让 Agent 执行“汇总我今天在公司内网 Jira 的待办并对照打开的飞书技术方案写代码”时，Desktop 端的 Node `pi` Sidecar 无需启动容易触发风控且没有登录态的 Headless Playwright，而是通过 Native Messaging **把 Chrome 扩展作为反向 MCP Server 调用**！
   - 扩展在用户**真实已登录的浏览器标签页**中安全执行 `capturePage()`（Readability+Turndown）或调用该页面的 `document.modelContext`（WebMCP 工具），高敏感写操作在桌面端与侧边栏同步弹出 `toolGate` 审批。
2. **超能力二：无感伴随阅读 $\rightarrow$ 本地 LLM Wiki 自动编译流水线**：
   - 浏览器是人类吸收信息的主战场，桌面文件系统是沉淀知识的终极归宿。用户在 Chrome 侧边栏边读论文/技术博客边与「对答如流」讨论，一键（或按规则）将「清洗后的网页 Markdown + Text Fragment 溯源深链 + 刚才侧边栏与 AI 讨论出的核心洞见批注」通过 Native Messaging 秒级推入本地 `~/FluentlyWiki/raw/`，由 Desktop 后台 `pi` 编译 Agent 静默融合进 `~/FluentlyWiki/wiki/` 双向链接知识网，彻底打通“浏览即沉淀”。
3. **超能力三：突破 MV3 限制的本地全功能 MCP & 终端中枢**：
   - 未安装 Desktop 时，`apps/chrome` 是纯粹零依赖的 Local-first 浏览器助手（直连 Ollama / Custom API / Chrome Built-in AI + Streamable HTTP 远程 MCP）。一旦本机安装了 Desktop，侧边栏**自动无感升级**：解锁全部本地 `stdio` MCP 生态（Filesystem、Git、数据库、本地脚本）、OS 沙箱保护的终端执行能力以及 `sherpa-onnx` 零内存负担高速语音朗读！
4. **超能力四：基于 `ChatHost` 的 95% UI 代码复用与无缝会话接力 (Handoff)**：
   - 审视项目现有的 `packages/chat/src/host.ts`，`ChatHost` 的抽象设计非常干净！只需为 `ChatHost` 增量扩展可选能力接口（如 `nativeBridge?: NativeDaemonBridge`、`tts?: HostTtsProvider`、`scratchFs?: VirtualFileSystem`、`wiki?: WikiProvider`）：
     - 在 Chrome 侧边栏以 `layout: 'compact'` 阅读网页发起了一半的深度调研对话，点击右上角 **「在桌面工作台展开」**，Tauri 桌面窗口立刻以 `layout: 'desktop'` 宽屏分栏态（左侧对话流 + 右侧 Wiki/Artifact/MCP App 画布 + 底部终端）无缝接管同一个会话 ID 继续执行！
5. **超能力五：Web 端进阶为「零云端泄密的跨设备 PWA 随身伴侣」**：
   - `apps/web` 除了作为开发预览页与无扩展环境的独立纯前端 Web 工作台外，当用户通过局域网 mTLS 配对码或 **Tailscale** 私网连接到家里/工位电脑运行的 `ddrl-daemon` 时，`apps/web` 立即变身为**手机 / iPad 上的私有 PWA 客户端**——出门在外也能随时用手机语音查询自己电脑上的本地 LLM Wiki、查看白天浏览器剪藏编译好的研究简报，甚至远程指挥桌面 Agent 跑完任务，而所有数据 100% 留在个人设备上！

---

## 8. 对答如流分阶段演进路线图建议

| 阶段                                                                                      | 核心主题                                                | 关键交付物（直接映射至 Monorepo 包结构）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| :---------------------------------------------------------------------------------------- | :------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phase 1：纯浏览器端基座跃迁** (`packages/chat` + `apps/chrome` + `apps/web`)            | **零门槛开箱、新一代 MCP、Skills 与流式语音**           | 1. 接入 **Chrome Built-in AI** (`LanguageModel` / `Summarizer` / `Translator`) 作为零配置离线 Provider；<br>2. 升级 `packages/chat/src/mcp/` 支持 **`2026-07-28` 无状态 Streamable HTTP**、CIMD OAuth 2.1、Form/URL **Elicitation** 与 **`<McpAppFrame>` (`ext-apps`)**；<br>3. 上线 **`SKILL.md` 渐进式加载引擎** + `skills-lock.json` SHA-256 锁定 + 当前网页 `/.well-known/agent-skills/index.json` 自动嗅探徽章；<br>4. 在 Offscreen Document / Worker 落地 **`kokoro-js` WebGPU 流式分句 TTS**（Web Speech API 兜底）；<br>5. 落地 `/memories` 透明文件记忆工具（兼容 `memory_20250818`，OPFS 存储）与 `@TabGroup` 跨标签综合 + `document.modelContext` (WebMCP) 探测桥。 |
| **Phase 2：Desktop 守护进程与三端打通** (`apps/desktop` Tauri + Rust + Node `pi` Sidecar) | **Native Messaging 双进程桥、本地 LLM Wiki 与 OS 沙箱** | 1. 构建 `ddrl-nm-shim` + `ddrl-daemon` (Rust/Tauri) + Node `pi` Sidecar，打通 Chrome Native Messaging 双向会话桥（含反向调用浏览器已登录标签页）；<br>2. 落地 **Karpathy LLM Wiki 本地知识库**（`~/FluentlyWiki/{raw,wiki}` + `AGENTS.md` 规约 + Rust **`sqlite-vec` + SQLite FTS5** RRF 混合检索 + Text Fragment 溯源深链）；<br>3. 集成 **OS 原生轻量沙箱**（macOS Seatbelt / Linux Landlock+bwrap + 本地域名审批代理）与全量 `stdio` MCP Server 托管；<br>4. 集成 Rust **`sherpa-onnx`** 本地高速 Kokoro 中英 TTS 与 SenseVoice/Whisper 语音输入。                                                                                                                          |
| **Phase 3：高阶 Harness 与可审计自进化** (全端协同)                                       | **上下文工程完备化、可审计 RSI 进化与跨设备 PWA**       | 1. 完善 `HarnessPipeline`：Append-only KV-Cache 友好上下文、ScratchFS 大输出卸载、`Plan / Ask / Auto` 权限状态机与会话分支 `/rewind` 快照；<br>2. 上线 **可审计自进化闭环**：一键从成功对话提炼 `SKILL.md` 草稿 + **ACE (Generator-Reflector-Curator)** 经验手册增量提案 + **Git Diff 人类审批收件箱**；<br>3. 可选接入 **ACP Client**（统一调度本机 Claude Code / Codex CLI）并开放 `apps/web` 基于 Tailscale / 局域网配对的跨设备 PWA 随身访问。                                                                                                                                                                                                                             |
