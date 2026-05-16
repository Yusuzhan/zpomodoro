// ============================================
// 计时器模式切换标签页 — TimerTabs.tsx
// 旧方案：自定义 div + button
// 新方案：shadcn Tabs — 内置键盘导航、焦点管理、ARIA 角色
// ============================================

import { useTimerStore } from '@/stores/useTimerStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useI18n } from '@/i18n/useI18n';
import type { TimerMode } from '@/types';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TimerTabs() {
  const mode = useTimerStore((s) => s.mode);
  const setMode = useTimerStore((s) => s.setMode);
  const resetTimer = useTimerStore((s) => s.resetTimer);
  const durations = useSettingsStore((s) => s.durations);
  const { t } = useI18n();

  const modeConfig = [
    { value: 'pomodoro' as const, label: t('timer.pomodoro') },
    { value: 'short' as const, label: t('timer.short') },
    { value: 'long' as const, label: t('timer.long') },
  ];

  const handleValueChange = (value: string) => {
    const newMode = value as TimerMode;
    setMode(newMode);
    resetTimer(durations[newMode]);
  };

  return (
    <Tabs value={mode} onValueChange={handleValueChange} className="w-full max-w-xs mt-4">
      <TabsList className="grid w-full grid-cols-3">
        {modeConfig.map((config) => (
          <TabsTrigger key={config.value} value={config.value}>
            {config.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
