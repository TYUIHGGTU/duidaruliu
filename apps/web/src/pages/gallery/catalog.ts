/**
 * 侧栏导航、层级筛选和正文区块共用同一份三层目录：
 * 1. 设计规范（guidelines）：视觉 token、液态玻璃材质、空间渐隐与动效反馈契约
 * 2. 原子组件（atoms）：职责单一、不可再拆的最小交互控件与反馈原语
 * 3. 块级组件（blocks）：由多个原子按固定布局与交互契约组合而成的功能模块
 */
export const GROUPS = [
  {
    id: 'guidelines',
    label: '设计规范',
    summary: '全站共享的色彩语义、字号阶梯、圆角同心几何、液态玻璃材质与动效反馈契约。',
    items: [
      {
        id: 'color',
        label: '深浅色与色系',
        source: 'globals.css',
        note: '冷灰语义底色、深浅色同屏映射、填充与遮罩阶梯、状态色及四种画布背景',
      },
      {
        id: 'typography',
        label: '字号与排版',
        source: 'globals.css',
        note: '严格受限的六档字号、图标与圆形按钮尺寸配对、平实文案约定与 Markdown 排版',
      },
      {
        id: 'radius',
        label: '圆角规范',
        source: 'GLASS_RADIUS',
        note: '按胶囊、固定、同心三种形状取圆角，禁止手写任意像素或通用圆角档位',
      },
      {
        id: 'surface',
        label: '液态玻璃',
        source: 'GlassSurface',
        note: '磨砂、边缘高光与位移折射三层合成，单层不叠透，减透明与高对比自动实色降级',
      },
      {
        id: 'scroll-edge',
        label: '滚动边缘',
        source: 'ScrollEdge',
        note: '内容滚入悬浮顶栏下方时经四层递进模糊柔化过渡，不形成生硬裁切线',
      },
      {
        id: 'motion',
        label: '动效与交互反馈',
        source: 'MOTION_MS',
        note: '三档动效时长、胶囊按压弹性、浮层退场编排，以及二次确认与通知的触发边界',
      },
    ],
  },
  {
    id: 'atoms',
    label: '原子组件',
    summary: '@ddrl/ui 与共享层中职责单一、不可再分的最小控件、状态标记与轻量浮层原语。',
    items: [
      {
        id: 'button',
        label: '按钮',
        source: '@ddrl/ui · Button',
        note: '胶囊与纯文字八种语义变体、五档尺寸，以及共用一块玻璃胶囊的按钮组',
      },
      {
        id: 'input',
        label: '输入框与选择',
        source: '@ddrl/ui · Input',
        note: '单行输入、多行文本域、胶囊原生下拉，以及容纳标签的复合输入框',
      },
      {
        id: 'switch',
        label: '开关',
        source: '@ddrl/ui · Switch',
        note: '支持点击与按住拖拽的液态透镜开关，分设置默认档与浮层紧凑档',
      },
      {
        id: 'segmented',
        label: '分段控制器',
        source: '@ddrl/ui · Segmented',
        note: '弹簧滑块与拖拽玻璃透镜抬升的互斥单选器，支持方向键与首尾键导航',
      },
      {
        id: 'chip',
        label: '药丸标签',
        source: '@ddrl/ui · Chip',
        note: '同一套胶囊几何承载快捷入口、单选选中、行内开关与可移除标签四态',
      },
      {
        id: 'badge',
        label: '徽章与标记',
        source: '@ddrl/ui · Badge',
        note: '版本号、五态语义徽章、连接状态圆点与模型能力纯文字标记',
      },
      {
        id: 'thumb',
        label: '缩略图角标',
        source: 'ThumbRemoveButton',
        note: '待发图片与网页附图右上角的暗幕移除角标，单张移除立即生效',
      },
      {
        id: 'card',
        label: '卡片容器',
        source: '@ddrl/ui · Card',
        note: '内容流里的无框填充卡片，以及输入区上方的带边浮起附件卡',
      },
      {
        id: 'collapsible',
        label: '折叠面板',
        source: '@ddrl/ui · Collapsible',
        note: '独立圆角折叠行、铺满卡片边缘的内嵌折叠行，以及待处理提醒态',
      },
      {
        id: 'alert',
        label: '行内提示',
        source: '@ddrl/ui · Alert',
        note: '嵌入页面流的状态说明、能力提醒与附带恢复操作的错误横幅',
      },
      {
        id: 'tooltip',
        label: '工具提示',
        source: '@ddrl/ui · Tooltip',
        note: '悬停或键盘聚焦在图标按钮与受限控件上时的简短动作说明',
      },
      {
        id: 'menu',
        label: '下拉菜单',
        source: '@ddrl/ui · Menu',
        note: '从触发器水滴生长展开的玻璃菜单，支持分组、单选勾选、副标题与危险项',
      },
      {
        id: 'popover',
        label: '气泡浮层',
        source: '@ddrl/ui · Popover',
        note: '非打断式的轻量玻璃气泡，承载模型摘要、用量明细与局部设置',
      },
      {
        id: 'notify',
        label: '轻量通知',
        source: '@ddrl/ui · notify',
        note: '仅用于复制、导入、导出等界面上看不出结果的瞬时反馈，自动避让顶栏',
      },
    ],
  },
  {
    id: 'blocks',
    label: '块级组件',
    summary: '由原子组件按统一间距、同心圆角与状态契约组合而成的表单、导航、对话块与模态流程。',
    items: [
      {
        id: 'field',
        label: '表单与校验',
        source: 'Field · SwitchRow',
        note: '必填校验配置表单、布尔开关行，以及失焦自动保存并带行内「已保存」的参数组',
      },
      {
        id: 'edit',
        label: '编辑表单弹层',
        source: 'EditSheet',
        note: '新增与编辑单条记录的底部表单弹层，左删右存，删除单条不再二次弹窗',
      },
      {
        id: 'settings',
        label: '设置分组列表',
        source: 'Group · Row',
        note: '页首说明、分组卡片、键值行、二级导航行、行内操作与批量删除确认联动',
      },
      {
        id: 'composer',
        label: '对话输入区',
        source: 'ChatSender 模式',
        note: '浮动玻璃输入框、斜杠快捷指令面板、模型与会话开关气泡，以及待发网页引用卡',
      },
      {
        id: 'bar',
        label: '顶栏与导航栏',
        source: 'ChatBar · BarHeader',
        note: '对话页向下滚动收起标题与顶边渐隐、只留两端胶囊；二级页返回与标题常驻',
      },
      {
        id: 'work',
        label: '执行过程',
        source: 'WorkGroup',
        note: '思考、联网搜索和工具调用收在同一张卡片里，进行中固定展开，结束后自动折叠',
      },
      {
        id: 'approval',
        label: '工具调用确认',
        source: 'ToolApproval',
        note: '等待用户放行时外层切为提醒态，展开只写状态，折叠后透出待确认的工具调用',
      },
      {
        id: 'status',
        label: '空状态与异常引导',
        source: 'ModelStatusCard 模式',
        note: '无可用模型或本地服务不可达时的全屏居中引导与输入区上方行内状态条',
      },
      {
        id: 'quote',
        label: '消息、引用与收尾',
        source: 'SentImageFrame · UsageInfo',
        note: '用户气泡、文章与历史线框引用、单图与多图九宫预览，以及生成结束后的收尾操作栏',
      },
      {
        id: 'sheet',
        label: '抽屉与整屏弹层',
        source: '@ddrl/ui · Sheet',
        note: '底部半屏玻璃弹层、左侧无暗幕工作侧栏，以及阅读全文用的整屏实色弹层',
      },
      {
        id: 'confirm',
        label: '确认对话框',
        source: '@ddrl/ui · ConfirmDialog',
        note: '删除或覆盖整组内容前的居中玻璃模态框，区分常规确认与破坏性红色确认',
      },
      {
        id: 'images',
        label: '图片预览器',
        source: '@ddrl/ui · ImagePreview',
        note: '整屏深色暗幕看图，控制区外置，支持左右按钮、方向键切换与加载失败兜底',
      },
    ],
  },
  {
    id: 'insights',
    label: '工程与演进',
    summary: '全仓代码审查发现的优化清单（含现状与优化后交互对比）及三端 Personal Agent 演化蓝图。',
    items: [
      {
        id: 'audit-demos',
        label: '优化效果对比',
        source: 'Before / After',
        note: '流式 Markdown DOM 重建、多模态纯图发送、划词翻译 7 语种修复的实时交互对比',
      },
      {
        id: 'audit-list',
        label: '代码优化清单',
        source: '17 项逐行核验',
        note: '按高/中/低优先级梳理的架构、安全、持久化、性能与工程化改进方案',
      },
      {
        id: 'evolution-matrix',
        label: '三端协同与远程 Skill',
        source: 'Web · Chrome · Desktop',
        note: 'Chrome 侧栏、Desktop 桌面端、Web 伴侣端能力分工与远程 /.well-known/ Skill 探测示意',
      },
      {
        id: 'evolution-roadmap',
        label: 'Agent 演化蓝图',
        source: '2026 前沿调研',
        note: 'MCP 2026-07-28、Harness Engineering、Karpathy LLM Wiki、流式 TTS 与可审计自进化路径',
      },
    ],
  },
] as const;

export type GroupId = (typeof GROUPS)[number]['id'];
export type SectionId = (typeof GROUPS)[number]['items'][number]['id'];

export const SECTION_IDS: SectionId[] = GROUPS.flatMap((group) =>
  group.items.map((item) => item.id)
);

const ALIASES: Record<string, SectionId> = {
  form: 'field',
  forms: 'field',
  guidelines: 'color',
  tokens: 'color',
  glass: 'surface',
};

export function resolveSectionId(raw: string): SectionId | undefined {
  if (SECTION_IDS.some((item) => item === raw)) return raw as SectionId;
  return ALIASES[raw];
}

export function sectionOf(id: SectionId) {
  for (const group of GROUPS) {
    const item = group.items.find((entry) => entry.id === id);
    if (item) return { ...item, groupId: group.id, groupLabel: group.label };
  }
  return undefined;
}
