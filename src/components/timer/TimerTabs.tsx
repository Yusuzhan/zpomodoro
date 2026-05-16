// ============================================
// 计时器模式切换标签页 — TimerTabs.tsx
// 旧方案：自定义 div + button
// 新方案：shadcn Tabs — 内置键盘导航、焦点管理、ARIA 角色
// ============================================

import { useTimerStore } from '@/stores/useTimerStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import type { TimerMode } from '@/types';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const MODE_CONFIG = [
  { value: 'pomodoro' as const, label: '番茄' },
  { value: 'short' as const, label: '短休' },
  { value: 'long' as const, label: '长休' },
] as const;

export function TimerTabs() {
  const mode = useTimerStore((s) => s.mode);
  const setMode = useTimerStore((s) => s.setMode);
  const resetTimer = useTimerStore((s) => s.resetTimer);
  const durations = useSettingsStore((s) => s.durations);

  const handleValueChange = (value: string) => {
    const newMode = value as TimerMode;
    setMode(newMode);
    resetTimer(durations[newMode]);
  };

  return (
    <Tabs value={mode} onValueChange={handleValueChange} className="w-full max-w-xs mt-4">
      <TabsList className="grid w-full grid-cols-3">
        {MODE_CONFIG.map((config) => (
          <TabsTrigger key={config.value} value={config.value}>
            {config.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
