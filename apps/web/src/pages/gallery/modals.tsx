import { useState } from 'react';

import { Button, ConfirmDialog, ImagePreview, Sheet, type ImagePreviewItem } from '@ddrl/ui';

import { Section, Specimen } from './stage';

function swatch(label: string, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640"><rect width="100%" height="100%" fill="${color}"/><text x="50%" y="52%" fill="white" font-size="96" font-family="sans-serif" text-anchor="middle">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const FIGURES: ImagePreviewItem[] = [
  { src: swatch('一', '#3b6cff'), alt: '第一张示意图' },
  { src: swatch('二', '#7a4dff'), alt: '第二张示意图' },
  { src: 'data:image/gif;base64,invalid', alt: '失效图片示例' },
];

export function Modals() {
  const [sheetSide, setSheetSide] = useState<'bottom' | 'left' | 'full'>('bottom');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmMode, setConfirmMode] = useState<'plain' | 'danger'>('plain');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmResult, setConfirmResult] = useState('');
  const [imageIndex, setImageIndex] = useState<number | null>(null);

  const openSheet = (side: 'bottom' | 'left' | 'full') => {
    setSheetSide(side);
    setSheetOpen(true);
  };

  const openConfirm = (mode: 'plain' | 'danger') => {
    setConfirmMode(mode);
    setConfirmOpen(true);
  };

  return (
    <>
      <Section id="sheet">
        <Specimen
          label="三种空间形态"
          note="侧栏工作面板可设 dim={false} 不压暗背景；整屏阅读弹层自动改用实色底板"
        >
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => openSheet('bottom')}>
              底部半屏（regular 玻璃）
            </Button>
            <Button variant="secondary" onClick={() => openSheet('left')}>
              左侧侧栏（thick 厚玻璃 · 无暗幕）
            </Button>
            <Button variant="secondary" onClick={() => openSheet('full')}>
              整屏弹层（实色阅读面）
            </Button>
          </div>
        </Specimen>
        <Sheet
          open={sheetOpen}
          side={sheetSide}
          dim={sheetSide !== 'left'}
          title={
            sheetSide === 'full'
              ? '抓取后的网页全文'
              : sheetSide === 'left'
                ? '历史会话'
                : '本次回答用量'
          }
          description={
            sheetSide === 'left'
              ? '侧栏不遮暗正文，方便边看边切换'
              : sheetSide === 'full'
                ? 'developer.apple.com'
                : 'qwen3:8b · 32K 上下文'
          }
          closeLabel="关闭"
          footer={
            sheetSide === 'full' ? (
              <Button size="sm" variant="secondary" onClick={() => setSheetOpen(false)}>
                完成阅读
              </Button>
            ) : undefined
          }
          onOpenChange={setSheetOpen}
        >
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>输入 128 token，缓存命中 64 token，输出 256 token。</p>
            {sheetSide === 'left' ? (
              <div className="space-y-1 pt-2 text-foreground">
                {['今天 · 液态玻璃规范梳理', '昨天 · Ollama 端口代理排查'].map((item, idx) => (
                  <div
                    key={item}
                    className={`rounded-(--inner-radius) px-3 py-2 text-sm ${
                      idx === 0 ? 'bg-fill-hover font-medium' : 'hover:bg-fill'
                    }`}
                  >
                    {item}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </Sheet>
      </Section>

      <Section id="confirm">
        <Specimen
          label="常规覆盖确认与破坏性批量删除确认"
          note="GLASS_RADIUS.dialog（32px）+ pad 16 同心圆角"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => openConfirm('plain')}>
              覆盖当前会话
            </Button>
            <Button variant="destructive" onClick={() => openConfirm('danger')}>
              清空全部历史对话
            </Button>
            {confirmResult ? (
              <span className="text-label text-muted-foreground">{confirmResult}</span>
            ) : null}
          </div>
        </Specimen>
        <ConfirmDialog
          open={confirmOpen}
          destructive={confirmMode === 'danger'}
          title={confirmMode === 'danger' ? '清空全部历史对话？' : '导入并覆盖当前记录？'}
          description={
            confirmMode === 'danger'
              ? '此操作会移除本地保存的所有会话，删除后无法恢复。'
              : '重名的历史会话将被导入文件中的版本替换。'
          }
          confirmLabel={confirmMode === 'danger' ? '清空' : '覆盖'}
          cancelLabel="取消"
          onOpenChange={setConfirmOpen}
          onConfirm={() => setConfirmResult(confirmMode === 'danger' ? '已确认清空' : '已确认覆盖')}
        />
      </Section>

      <Section id="images">
        <Specimen
          label="多图画廊与加载失败兜底"
          note="操作区固定在画面之外；点击第三张可查看失效图片的兜底提示"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            {FIGURES.map((image, index) => (
              <button
                key={image.alt}
                type="button"
                className="size-14 overflow-hidden rounded-control border border-line bg-fill text-xs text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                aria-label={`预览${image.alt}`}
                onClick={() => setImageIndex(index)}
              >
                {index < 2 ? (
                  <img src={image.src} alt="" className="size-full object-cover" />
                ) : (
                  <span>失效图</span>
                )}
              </button>
            ))}
          </div>
        </Specimen>
        <ImagePreview
          open={imageIndex != null}
          images={FIGURES}
          index={imageIndex ?? 0}
          onIndexChange={setImageIndex}
          onOpenChange={(open) => {
            if (!open) setImageIndex(null);
          }}
          label="图片预览"
          closeLabel="关闭"
          previousLabel="上一张"
          nextLabel="下一张"
          positionLabel={`${(imageIndex ?? 0) + 1} / ${FIGURES.length}`}
          unavailableLabel="无法显示图片"
        />
      </Section>
    </>
  );
}
