import { useEffect, useState } from 'react';
import { CheckIcon } from 'tdesign-icons-react';

import { Button, Card, Collapsible, Field, Input, Segmented, SwitchRow, Textarea } from '@ddrl/ui';
import i18n from '../../../../../packages/chat/src/i18n';
import {
  EditSheet,
  useSheetDraft,
} from '../../../../../packages/chat/src/pages/setting/components/editSheet';
import { Group } from '../../../../../packages/chat/src/pages/setting/components/list';
import { parseHttpUrl } from '../../../../../packages/chat/src/utils/url';

import { Section, Specimen } from './stage';

type Protocol = 'chatCompletions' | 'responses' | 'messages';

const INITIAL_SERVICE = {
  model: 'qwen3-coder-plus',
  endpoint: 'https://api.example.com/v1',
  protocol: 'responses' as Protocol,
  systemPrompt: '回答保持简明准确，代码示例可直接运行。',
  thinking: true,
  webSearch: true,
};

const SAMPLE_JSON = `{
  "mcpServers": {
    "filesystem": {
      "url": "http://127.0.0.1:8788/mcp"
    }
  }
}`;

const EMPTY_DRAFT = { name: '', note: '' };

function useT() {
  const [language, setLanguage] = useState(i18n.language);
  useEffect(() => {
    const onChange = (next: string) => setLanguage(next);
    i18n.on('languageChanged', onChange);
    return () => i18n.off('languageChanged', onChange);
  }, []);
  return (key: string) => i18n.t(key, { lng: language });
}

function AutoParamRow({
  label,
  hint,
  value,
  onCommit,
}: {
  label: string;
  hint?: string;
  value: string;
  onCommit: (next: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <label className="flex items-center gap-3 border-b border-line px-3 py-2.5 last:border-0">
      <span className="min-w-0 flex-1">
        <span className="block text-body">{label}</span>
        {hint ? (
          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{hint}</span>
        ) : null}
      </span>
      <Input
        size="sm"
        inputMode="decimal"
        placeholder="—"
        value={draft}
        className="w-24 shrink-0 text-right"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (draft !== value) onCommit(draft);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
        }}
      />
    </label>
  );
}

export function Forms() {
  const [service, setService] = useState(INITIAL_SERVICE);
  const [touched, setTouched] = useState(false);
  const [savedModel, setSavedModel] = useState('');

  const [params, setParams] = useState({
    temperature: '0.7',
    numCtx: '32768',
    topP: '0.9',
    repeatPenalty: '1.05',
  });
  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [jsonState, setJsonState] = useState<'idle' | 'saved' | 'invalid'>('saved');

  const modelError = touched && !service.model.trim() ? '填写模型标识' : undefined;
  const endpointError = !touched
    ? undefined
    : !service.endpoint.trim()
      ? '填写接口地址'
      : parseHttpUrl(service.endpoint)
        ? undefined
        : '接口地址需以 http:// 或 https:// 开头';

  const submitService = (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (!service.model.trim() || !parseHttpUrl(service.endpoint)) return;
    setSavedModel(service.model.trim());
  };

  const commitJson = () => {
    try {
      const parsed = JSON.parse(jsonText) as unknown;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setJsonState('invalid');
        return;
      }
      setJsonText(JSON.stringify(parsed, null, 2));
      setJsonState('saved');
    } catch {
      setJsonState('invalid');
    }
  };

  return (
    <>
      <Section id="field">
        <Specimen
          label="显式提交校验表单（服务与模型配置）"
          note="首次提交或失焦后显示红色校验；保存结果界面可见，不弹通知"
        >
          <form className="space-y-4" onSubmit={submitService}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="模型标识" hint="显示在模型选择器里的名称" error={modelError}>
                <Input
                  value={service.model}
                  placeholder="例如 qwen3:8b"
                  onChange={(event) => {
                    setSavedModel('');
                    setService({ ...service, model: event.target.value });
                  }}
                  onBlur={() => setTouched(true)}
                />
              </Field>
              <Field label="接口地址" hint="支持本机与兼容推理服务" error={endpointError}>
                <Input
                  type="url"
                  spellCheck={false}
                  autoComplete="off"
                  value={service.endpoint}
                  placeholder="https://"
                  onChange={(event) => {
                    setSavedModel('');
                    setService({ ...service, endpoint: event.target.value });
                  }}
                  onBlur={() => setTouched(true)}
                />
              </Field>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-medium">接口协议</span>
              <Segmented
                value={service.protocol}
                onChange={(protocol) => {
                  setSavedModel('');
                  setService({ ...service, protocol });
                }}
                options={[
                  { value: 'chatCompletions', label: 'Chat Completions' },
                  { value: 'responses', label: 'Responses' },
                  { value: 'messages', label: 'Messages' },
                ]}
              />
            </div>

            <Field label="系统提示词">
              <Textarea
                value={service.systemPrompt}
                placeholder="每次新对话自动附带的指令"
                onChange={(event) => {
                  setSavedModel('');
                  setService({ ...service, systemPrompt: event.target.value });
                }}
              />
            </Field>

            <div className="rounded-card bg-fill px-3 py-1.5">
              <SwitchRow
                label="思考模式"
                hint="开启后输出推理过程卡片"
                checked={service.thinking}
                onCheckedChange={(thinking) => {
                  setSavedModel('');
                  setService({ ...service, thinking });
                }}
                aria-label="思考模式"
              />
              <SwitchRow
                label="联网搜索"
                hint={
                  service.protocol === 'responses'
                    ? '由服务端原生检索工具提供'
                    : '仅 Responses 协议可用'
                }
                checked={service.protocol === 'responses' ? service.webSearch : false}
                disabled={service.protocol !== 'responses'}
                onCheckedChange={(webSearch) => {
                  setSavedModel('');
                  setService({ ...service, webSearch });
                }}
                aria-label="联网搜索"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              {savedModel ? (
                <span className="mr-auto flex items-center gap-1 text-xs text-muted-foreground">
                  <CheckIcon className="size-3.5 text-success" />
                  已保存「{savedModel}」
                </span>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setService(INITIAL_SERVICE);
                  setTouched(false);
                  setSavedModel('');
                }}
              >
                恢复示例
              </Button>
              <Button type="submit" variant="prominent">
                保存配置
              </Button>
            </div>
          </form>
        </Specimen>

        <Specimen
          plain
          label="失焦自动保存参数组与高级折叠（设置页表单模式）"
          note="文本区失焦即校验落盘，用分组标题右侧行内「已保存」反馈"
        >
          <div className="space-y-4">
            <Group label="推理参数" note="离开输入框或按回车自动保存，留空恢复模型默认值。">
              <AutoParamRow
                label="temperature"
                hint="采样温度，数值越低回答越稳定"
                value={params.temperature}
                onCommit={(temperature) => setParams({ ...params, temperature })}
              />
              <AutoParamRow
                label="num_ctx"
                hint="上下文窗口 token 上限"
                value={params.numCtx}
                onCommit={(numCtx) => setParams({ ...params, numCtx })}
              />
            </Group>

            <Card className="px-3">
              <Collapsible
                variant="inset"
                panelClassName="-mx-3 pl-0"
                title={<span className="text-body">高级采样参数</span>}
              >
                <div className="pb-1">
                  <AutoParamRow
                    label="top_p"
                    value={params.topP}
                    onCommit={(topP) => setParams({ ...params, topP })}
                  />
                  <AutoParamRow
                    label="repeat_penalty"
                    value={params.repeatPenalty}
                    onCommit={(repeatPenalty) => setParams({ ...params, repeatPenalty })}
                  />
                </div>
              </Collapsible>
            </Card>

            <Group
              label="MCP 服务配置（JSON）"
              action={
                jsonState === 'saved' ? (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CheckIcon className="size-3.5" />
                    已保存
                  </span>
                ) : jsonState === 'invalid' ? (
                  <span className="text-xs text-danger">未保存：JSON 格式无效</span>
                ) : null
              }
              note="修改内容后点击框外触发自动校验与格式化。"
            >
              <Textarea
                aria-label="MCP 服务配置 JSON"
                rows={6}
                spellCheck={false}
                value={jsonText}
                className="min-h-36 rounded-none border-0 bg-transparent font-mono text-xs leading-relaxed focus-visible:ring-0"
                onChange={(event) => {
                  setJsonState('idle');
                  setJsonText(event.target.value);
                }}
                onBlur={commitJson}
              />
            </Group>
          </div>
        </Specimen>
      </Section>

      <EditSheetBlock />
    </>
  );
}

function EditSheetBlock() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<typeof EMPTY_DRAFT | null>(null);
  const [saved, setSaved] = useState<typeof EMPTY_DRAFT | null>({
    name: '翻译',
    note: '把选中内容译成中文',
  });
  const sheet = useSheetDraft(open, draft, EMPTY_DRAFT);
  const creating = !draft?.name;

  const openNew = () => {
    setDraft({ ...EMPTY_DRAFT });
    setOpen(true);
  };
  const openEdit = () => {
    setDraft(saved?.name ? { ...saved } : { name: '翻译', note: '把选中内容译成中文' });
    setOpen(true);
  };
  const submit = () => {
    sheet.setTouched(true);
    if (!sheet.values.name.trim()) return;
    setSaved({ ...sheet.values });
    setOpen(false);
  };

  return (
    <Section id="edit">
      <Specimen
        label="新建与编辑单条记录"
        note="useSheetDraft 在退场动画期间锁定旧草稿，避免内容提前清空闪烁"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={openNew}>
            新建条目
          </Button>
          <Button variant="secondary" onClick={openEdit}>
            编辑已有条目
          </Button>
          {saved ? (
            <span className="text-label text-muted-foreground">当前条目：「{saved.name}」</span>
          ) : (
            <span className="text-label text-muted-foreground">
              已从弹层内直接删除（无需二次确认）
            </span>
          )}
        </div>
      </Specimen>
      <EditSheet
        open={open}
        title={
          creating ? t('quickCommandSetting.addCommand') : t('quickCommandSetting.editCommand')
        }
        onClose={() => setOpen(false)}
        onSubmit={submit}
        onRemove={
          creating
            ? undefined
            : () => {
                setSaved(null);
                setOpen(false);
              }
        }
      >
        <Field
          label={t('quickCommandSetting.titleLabel')}
          error={
            sheet.touched && !sheet.values.name.trim()
              ? t('quickCommandSetting.commandTitleRequired')
              : undefined
          }
        >
          <Input
            value={sheet.values.name}
            onChange={(event) => sheet.set('name', event.target.value)}
          />
        </Field>
        <Field label={t('quickCommandSetting.contentLabel')}>
          <Textarea
            value={sheet.values.note}
            onChange={(event) => sheet.set('note', event.target.value)}
          />
        </Field>
      </EditSheet>
    </Section>
  );
}
