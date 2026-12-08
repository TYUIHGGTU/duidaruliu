import { useState } from 'react';
import { AddIcon, ArrowUpIcon, EllipsisIcon, ImageIcon, InternetIcon } from 'tdesign-icons-react';

import {
  Badge,
  Button,
  Chip,
  GlassGroup,
  Input,
  InputBox,
  Segmented,
  Select,
  Switch,
  Textarea,
  ThumbRemoveButton,
} from '@ddrl/ui';
import CapabilityTags from '../../../../../packages/chat/src/components/CapabilityTags';

import { Section, Specimen } from './stage';

export function AtomsControls() {
  const [text, setText] = useState('qwen3:8b');
  const [compactText, setCompactText] = useState('127.0.0.1:11434');
  const [note, setNote] = useState('把选中内容译成平实自然的简体中文');
  const [lang, setLang] = useState('zh-CN');
  const [inputTags, setInputTags] = useState(['翻译', '润色']);
  const [tagDraft, setTagDraft] = useState('');

  const [switchMd, setSwitchMd] = useState(true);
  const [switchSm, setSwitchSm] = useState(false);

  const [density, setDensity] = useState('md');
  const [contextSize, setContextSize] = useState('32k');

  const [pickedChip, setPickedChip] = useState('翻译');
  const [webPressed, setWebPressed] = useState(true);
  const [visionPressed, setVisionPressed] = useState(false);
  const [chips, setChips] = useState(['当前页面', '选中段落', '截图']);

  const [thumbs, setThumbs] = useState(['甲', '乙', '丙']);

  return (
    <>
      <Section id="button">
        <Specimen label="语义种类" note="胶囊形态自带按压微涨；ghost 与 link 仅做颜色过渡">
          <div className="flex flex-wrap items-center gap-2">
            <Button>默认</Button>
            <Button variant="prominent">主操作</Button>
            <Button variant="destructive">删除</Button>
            <Button variant="outline">描边</Button>
            <Button variant="secondary">次要</Button>
            <Button variant="ghost">幽灵</Button>
            <Button variant="link">链接</Button>
            <Button disabled>不可用</Button>
          </div>
        </Specimen>
        <Specimen label="尺寸、图标配对与玻璃胶囊组">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button size="sm">小号 · 32</Button>
            <Button>默认 · 36</Button>
            <Button size="lg">大号 · 44</Button>
            <Button size="sm" variant="prominent">
              <ArrowUpIcon className="size-4" />
              图文发送
            </Button>
            <Button size="icon-sm" variant="secondary" aria-label="更多操作">
              <EllipsisIcon className="size-4" />
            </Button>
            <Button size="icon" variant="secondary" aria-label="新建对话">
              <AddIcon className="size-5" />
            </Button>
            <GlassGroup>
              <Button variant="glass" size="icon" aria-label="新建">
                <AddIcon className="size-5" />
              </Button>
              <Button variant="glass" size="icon" aria-label="更多">
                <EllipsisIcon className="size-5" />
              </Button>
            </GlassGroup>
          </div>
        </Specimen>
      </Section>

      <Section id="input">
        <Specimen
          label="单行输入与尺寸档位"
          note="默认 h-10，紧凑档 h-8，圆角统一取 rounded-control"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              aria-label="默认输入框"
              value={text}
              placeholder="模型名称"
              onChange={(event) => setText(event.target.value)}
            />
            <Input
              size="sm"
              aria-label="紧凑输入框"
              value={compactText}
              placeholder="127.0.0.1:11434"
              onChange={(event) => setCompactText(event.target.value)}
            />
            <Input aria-label="禁用输入框" value="只读或不可编辑状态" disabled />
            <Input aria-label="校验失败输入框" aria-invalid="true" value="invalid-url" readOnly />
          </div>
        </Specimen>
        <Specimen label="多行文本域、胶囊下拉与复合标签框">
          <div className="space-y-3">
            <Textarea
              aria-label="提示词内容"
              value={note}
              placeholder="输入多行文本"
              onChange={(event) => setNote(event.target.value)}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-label text-muted-foreground">
                原生下拉（胶囊外形，与分段控制器同高）
              </span>
              <Select
                aria-label="界面语言"
                value={lang}
                onChange={(event) => setLang(event.target.value)}
              >
                <option value="zh-CN">简体中文</option>
                <option value="en">English</option>
                <option value="ja">日本語</option>
              </Select>
            </div>
            <InputBox>
              <span className="flex flex-wrap items-center gap-1.5">
                {inputTags.map((tag) => (
                  <Chip
                    key={tag}
                    size="sm"
                    onRemove={() => setInputTags(inputTags.filter((item) => item !== tag))}
                  >
                    {tag}
                  </Chip>
                ))}
                <input
                  aria-label="添加标签"
                  className="min-w-24 flex-1 bg-transparent outline-none"
                  placeholder="输入后回车添加标签"
                  value={tagDraft}
                  onChange={(event) => setTagDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter') return;
                    event.preventDefault();
                    const next = tagDraft.trim();
                    if (!next || inputTags.includes(next)) return;
                    setInputTags([...inputTags, next]);
                    setTagDraft('');
                  }}
                />
              </span>
            </InputBox>
          </div>
        </Specimen>
      </Section>

      <Section id="switch">
        <Specimen label="尺寸与状态" note="支持点击切换，也支持按住滑块横向拖拽折射透镜">
          <div className="flex flex-wrap items-center gap-8">
            <div className="flex items-center gap-2.5">
              <Switch checked={switchMd} onCheckedChange={setSwitchMd} aria-label="默认尺寸开关" />
              <span className="text-label text-muted-foreground">默认 md（62×26）</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Switch
                size="sm"
                checked={switchSm}
                onCheckedChange={setSwitchSm}
                aria-label="紧凑尺寸开关"
              />
              <span className="text-label text-muted-foreground">紧凑 sm（46×20）</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Switch checked disabled aria-label="已开启禁用" />
              <Switch size="sm" checked={false} disabled aria-label="已关闭禁用" />
              <span className="text-label text-muted-foreground">不可用</span>
            </div>
          </div>
        </Specimen>
      </Section>

      <Section id="segmented">
        <Specimen
          label="互斥选项组"
          note="按住拖拽滑块会抬升为透明折射透镜，聚焦时可用左右方向键切换"
        >
          <div className="flex flex-wrap items-center gap-4">
            <Segmented
              value={density}
              onChange={setDensity}
              options={[
                { value: 'sm', label: '紧凑' },
                { value: 'md', label: '标准' },
                { value: 'lg', label: '宽松' },
              ]}
            />
            <Segmented
              value={contextSize}
              onChange={setContextSize}
              options={[
                { value: '8k', label: '8K' },
                { value: '32k', label: '32K' },
                { value: '128k', label: '128K' },
                { value: '256k', label: '256K' },
              ]}
            />
          </div>
        </Specimen>
      </Section>

      <Section id="chip">
        <Specimen label="单选快捷入口（selected）">
          <div className="flex flex-wrap items-center gap-2">
            {['翻译', '总结', '润色', '解释代码'].map((item) => (
              <Chip key={item} selected={pickedChip === item} onClick={() => setPickedChip(item)}>
                {item}
              </Chip>
            ))}
          </div>
        </Specimen>
        <Specimen label="行内布尔开关（aria-pressed）与禁用态">
          <div className="flex flex-wrap items-center gap-2">
            <Chip
              icon={<InternetIcon className="size-3.5" />}
              aria-pressed={webPressed}
              onClick={() => setWebPressed((value) => !value)}
            >
              联网搜索
            </Chip>
            <Chip
              size="sm"
              icon={<ImageIcon className="size-3.5" />}
              aria-pressed={visionPressed}
              onClick={() => setVisionPressed((value) => !value)}
            >
              带上网页图片
            </Chip>
            <Chip disabled>当前模型不支持图片</Chip>
          </div>
        </Specimen>
        <Specimen label="可移除标签（onRemove）">
          <div className="flex flex-wrap items-center gap-2">
            {chips.map((tag) => (
              <Chip
                key={tag}
                size="sm"
                onRemove={() => setChips(chips.filter((item) => item !== tag))}
              >
                {tag}
              </Chip>
            ))}
            {chips.length === 0 ? (
              <Button
                size="sm"
                variant="link"
                onClick={() => setChips(['当前页面', '选中段落', '截图'])}
              >
                恢复标签
              </Button>
            ) : null}
          </div>
        </Specimen>
      </Section>

      <Section id="badge">
        <Specimen label="语义徽章">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>默认 · 1.28K token</Badge>
            <Badge variant="outline">v1.0.0</Badge>
            <Badge variant="success">已连接</Badge>
            <Badge variant="warning">待确认</Badge>
            <Badge variant="danger">无法连接</Badge>
          </div>
        </Specimen>
        <Specimen label="连接状态圆点与模型能力标记">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-success" />
                已就绪
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 animate-pulse rounded-full bg-warning" />
                连接中
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-danger" />
                错误
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-muted-foreground" />
                未启用
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-control bg-fill px-3 py-1.5">
              <span className="text-sm font-medium">qwen3-vl:8b</span>
              <CapabilityTags
                marks={{ vision: true, tools: true, thinking: true, web: 'pending' }}
              />
            </div>
          </div>
        </Specimen>
      </Section>

      <Section id="thumb">
        <Specimen label="待发缩略图与暗幕移除按钮" note="单张附件移除直接生效，无需确认弹窗">
          <div className="flex flex-wrap items-center gap-3">
            {thumbs.map((item, index) => (
              <div
                key={item}
                className={`relative rounded-control bg-fill ${index === 2 ? 'size-11' : 'size-14'}`}
              >
                <span className="flex size-full items-center justify-center text-body">{item}</span>
                <ThumbRemoveButton
                  label={`移除${item}`}
                  onClick={() => setThumbs((list) => list.filter((entry) => entry !== item))}
                />
              </div>
            ))}
            {thumbs.length === 0 ? (
              <Button size="sm" variant="secondary" onClick={() => setThumbs(['甲', '乙', '丙'])}>
                恢复缩略图
              </Button>
            ) : null}
          </div>
        </Specimen>
      </Section>
    </>
  );
}
