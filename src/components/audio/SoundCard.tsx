// ============================================
// SoundCard 组件 — 单个音效卡片
// 类似于 Android 中的 RecyclerView Item 或 Flutter 中的 ListTile/Card
// 每个卡片显示一个音效的图标和名称，点击可切换选中状态
// 选中后展开音量滑块，类似于 Android 的 ExpandableListItem
// ============================================

import type { Sound } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/useI18n';

/** SoundCard 的 Props 定义
 * 类似于 Flutter widget 的构造函数参数 或 Android 自定义 View 的自定义属性
 */
interface SoundCardProps {
  /** 音效数据对象，包含图标、id、名称、音频路径 */
  sound: Sound;
  /** 当前是否被选中 — 类似于 Android 的 isChecked 状态 */
  isSelected: boolean;
  /** 当前音量 0~1 — 类似于 Android 的 SeekBar progress */
  volume: number;
  /** 点击卡片切换选中的回调 — 类似于 Android 的 OnClickListener */
  onToggle: () => void;
  /** 音量变化回调 — 类似于 Android 的 OnSeekBarChangeListener */
  onVolumeChange: (vol: number) => void;
}

/**
 * 单个音效卡片组件
 * 在 Compose 中的等价物大概是一个带有 clickable modifier 的 Card composable
 */
export function SoundCard({
  sound,
  isSelected,
  volume,
  onToggle,
  onVolumeChange,
}: SoundCardProps) {
  const { t } = useI18n();

  return (
    <Card
      className={`relative flex flex-col items-center justify-center gap-2 border-2 p-3 pt-4 transition-all hover:-translate-y-0.5 hover:bg-accent/50 min-h-[100px] ${
        isSelected
          ? 'border-primary bg-primary/10'
          : 'border-transparent bg-card'
      }`}
    >
      {/* 可点击的切换区域 — 包含图标、名称和选中指示器
        将交互区域与滑块分离为同级元素，避免 range input 嵌套在 role="button" 内
        防止键盘事件冒泡导致的 ARIA 违规
      */}
      <div
        className="flex w-full cursor-pointer flex-col items-center justify-center gap-2"
        onClick={onToggle}
        role="button"
        tabIndex={0}
        aria-pressed={isSelected}
        onKeyDown={(e) => {
          // 键盘无障碍支持：Enter 或 Space 触发切换
          // 类似于 Android 的 accessibility 点击事件
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
      >
        {/* 图标区域 — 使用 Button 包装以统一交互样式 */}
        <Button
          variant="ghost"
          size="icon"
          className={`h-10 w-10 text-2xl ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          aria-label={sound.label}
        >
          {sound.icon}
        </Button>

        {/* 音效名称 — 类似于 Android TextView 或 Flutter Text widget */}
        <span className="text-center text-[13px] leading-tight text-muted-foreground">
          {sound.label}
        </span>

        {/* 选中指示器小圆点 — 类似于 Android 的 RadioButton 选中状态 */}
        {isSelected && (
          <div className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_6px_rgba(233,69,96,0.6)]" />
        )}
      </div>

      {/* 音量滑块 — 仅选中时显示，与切换区域为同级元素
        避免将 range input 嵌套在 role="button" 内部，防止键盘事件冒泡导致 ARIA 违规
        类似于 Android 的 SeekBar 或 Flutter 的 Slider widget
        使用条件渲染（&&）相当于 Compose 中的 if (isSelected) { Slider(...) }
      */}
      {isSelected && (
        <CardContent className="flex w-full flex-col items-center gap-1 p-0 pt-1 animate-in slide-in-from-top-1 duration-200">
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-full h-1 cursor-pointer appearance-none rounded bg-muted accent-primary"
            aria-label={`${sound.label} ${t('soundLibrary.volume')}`}
          />
          {/* 音量百分比显示 */}
          <span className="text-[11px] text-muted-foreground">
            {Math.round(volume * 100)}%
          </span>
        </CardContent>
      )}
    </Card>
  );
}
