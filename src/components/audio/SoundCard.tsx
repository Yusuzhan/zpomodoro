// ============================================
// SoundCard 组件 — 单个音效卡片
// 类似于 Android 中的 RecyclerView Item 或 Flutter 中的 ListTile/Card
// 每个卡片显示一个音效的图标和名称，点击可切换选中状态
// 选中后展开音量滑块，类似于 Android 的 ExpandableListItem
// ============================================

import type { Sound } from '@/types';
import styles from './SoundCard.module.css';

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
  return (
    <div className={`${styles.card} ${isSelected ? styles.selected : ''}`}>
      {/* 可点击的切换区域 — 包含图标、名称和选中指示器
        将交互区域与滑块分离为同级元素，避免 range input 嵌套在 role="button" 内
        防止键盘事件冒泡导致的 ARIA 违规
      */}
      <div
        className={styles.toggleSurface}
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
        {/* 图标区域 — 类似于 Android ImageView 或 Flutter Icon widget */}
        <div className={styles.iconWrapper}>{sound.icon}</div>

        {/* 音效名称 — 类似于 Android TextView 或 Flutter Text widget */}
        <span className={styles.label}>{sound.label}</span>

        {/* 选中指示器小圆点 — 类似于 Android 的 RadioButton 选中状态 */}
        {isSelected && <div className={styles.indicator} />}
      </div>

      {/* 音量滑块 — 仅选中时显示，与切换区域为同级元素
        避免将 range input 嵌套在 role="button" 内部，防止键盘事件冒泡导致 ARIA 违规
        类似于 Android 的 SeekBar 或 Flutter 的 Slider widget
        使用条件渲染（&&）相当于 Compose 中的 if (isSelected) { Slider(...) }
      */}
      {isSelected && (
        <div className={styles.sliderWrapper}>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className={styles.slider}
            aria-label={`${sound.label} 音量`}
          />
          {/* 音量百分比显示 */}
          <span className={styles.volumeText}>{Math.round(volume * 100)}%</span>
        </div>
      )}
    </div>
  );
}
