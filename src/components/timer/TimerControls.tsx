// ============================================
// 计时器控制按钮组 — TimerControls.tsx
// 旧方案：自定义 button + CSS Module
// 新方案：shadcn Button（不同 variant 区分主次操作）+ lucide-react 图标
// ============================================

import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { useTimerStore } from '@/stores/useTimerStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/useI18n';

export function TimerControls() {
  const { t } = useI18n();
  const { isRunning, mode, timeLeft, isOvertime, setIsRunning, resetTimer } = useTimerStore();
  const durations = useSettingsStore((s) => s.durations);

  const startTimer = () => {
    if (timeLeft <= 0 && !isOvertime) {
      resetTimer(durations[mode]);
    }
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const skipTimer = () => {
    resetTimer(durations[mode]);
  };

  return (
    <div className="flex items-center gap-4 mt-6">
      <Button
        variant="default"
        size="lg"
        onClick={isRunning ? pauseTimer : startTimer}
        className="gap-2 rounded-full px-8 transition-all active:scale-95"
      >
        {isRunning ? (
          <>
            <Pause className="h-5 w-5" />
            <span>{t('timer.pause')}</span>
          </>
        ) : (
          <>
            <Play className="h-5 w-5" />
            <span>{t('timer.start')}</span>
          </>
        )}
      </Button>

      <Button
        variant="outline"
        size="lg"
        onClick={() => resetTimer(durations[mode])}
        className="gap-2 rounded-full px-6 transition-all active:scale-95"
      >
        <RotateCcw className="h-5 w-5" />
        <span>{t('timer.reset')}</span>
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={skipTimer}
        className="rounded-full transition-all active:scale-95"
        title={t('timer.skip')}
      >
        <SkipForward className="h-5 w-5" />
      </Button>
    </div>
  );
}
