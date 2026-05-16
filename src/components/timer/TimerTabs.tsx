// ============================================
// 番茄钟模式切换标签
// 三个按钮：Pomodoro / Short Break / Long Break
// 类似于 Android 的 TabLayout 或 Flutter 的 TabBar
// ============================================

import { useTimerStore } from '@/stores/useTimerStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import type { TimerMode } from '@/types';

const tabs: { id: TimerMode; label: string }[] = [
  { id: 'pomodoro', label: 'Pomodoro' },
  { id: 'short', label: 'Short Break' },
  { id: 'long', label: 'Long Break' },
];

export function TimerTabs() {
  const mode = useTimerStore((s) => s.mode);
  const setMode = useTimerStore((s) => s.setMode);
  const resetTimer = useTimerStore((s) => s.resetTimer);
  const durations = useSettingsStore((s) => s.durations);

  /**
   * 切换模式时：
   * 1. 更新当前模式
   * 2. 重置计时器到该模式的默认时长
   */
  const handleSelect = (m: TimerMode) => {
    setMode(m);
    resetTimer(durations[m]);
  };

  return (
    <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => handleSelect(t.id)}
          style={{
            padding: '8px 16px',
            borderRadius: '20px',
            // 选中状态高亮
            background: mode === t.id ? 'var(--text-primary)' : 'var(--bg-tertiary)',
            color: 'var(--text-light)',
            fontSize: '14px',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
