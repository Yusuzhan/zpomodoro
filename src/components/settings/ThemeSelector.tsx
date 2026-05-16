// ============================================
// ThemeSelector 组件 — 主题切换器
// 类似于 Android 的 Theme Switcher 或 Flutter 的 ThemeMode 选择器
// 提供 Light / System / Dracula / Alucard 四种主题选项
//
// 为什么放在 settings 目录？
// 主题切换属于应用级设置，类似于 Android 的 Settings Fragment
// 或 Flutter 中的 SettingsScreen
// ============================================

import { useSettingsStore, type Theme } from '@/stores/useSettingsStore';
import styles from './ThemeSelector.module.css';

/** 主题选项配置
 * 每个选项包含：id（Theme 类型值）、显示标签、emoji 图标
 * 类似于 Android 中 Spinner 的 adapter 数据
 */
const themeOptions: { id: Theme; label: string; emoji: string }[] = [
  { id: 'light', label: '亮色', emoji: '☀️' },
  { id: 'system', label: '跟随系统', emoji: '🖥️' },
  { id: 'dracula', label: 'Dracula', emoji: '🧛' },
  { id: 'alucard', label: 'Alucard', emoji: '🩸' },
];

/**
 * 主题选择器组件
 * 类似于 Android 中的 RadioGroup + RadioButton 组合
 * 或 Flutter 中一组带有 selected 状态的 ChoiceChip
 */
export function ThemeSelector() {
  // 从 Store 订阅当前主题状态
  // 类似于 Android 中观察 ViewModel 的 LiveData<Theme>
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  return (
    <div className={styles.container}>
      <span className={styles.label}>主题</span>
      <div className={styles.options}>
        {themeOptions.map((option) => {
          const isActive = theme === option.id;

          return (
            <button
              key={option.id}
              className={`${styles.option} ${isActive ? styles.active : ''}`}
              onClick={() => setTheme(option.id)}
              title={option.label}
              aria-pressed={isActive}
            >
              <span className={styles.emoji}>{option.emoji}</span>
              <span className={styles.text}>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
