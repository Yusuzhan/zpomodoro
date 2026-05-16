// ============================================
// 番茄钟控制按钮组
// 开始/暂停、停止、完成
// 完成时会记录一次番茄钟会话到数据库
// ============================================

import { useCallback } from 'react';
import { Howl } from 'howler';
import { useTimerStore } from '@/stores/useTimerStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useStatsStore } from '@/stores/useStatsStore';
import { useAudioStore } from '@/stores/useAudioStore';
import { useTaskStore } from '@/stores/useTaskStore';
import styles from './TimerControls.module.css';

export function TimerControls() {
  // 从各个 Store 中提取状态和 actions
  // 类似于在 ViewModel 中注入多个 Repository
  const {
    isRunning,
    isOvertime,
    mode,
    timeLeft,
    overtimeSeconds,
    setIsRunning,
    resetTimer,
    incrementCompleted,
  } = useTimerStore();

  const durations = useSettingsStore((s) => s.durations);
  const alarmVolume = useSettingsStore((s) => s.alarmVolume);
  const recordSession = useStatsStore((s) => s.recordSession);
  const currentTaskId = useTaskStore((s) => s.currentTaskId);
  const incrementTaskPomodoro = useTaskStore((s) => s.incrementTaskPomodoro);
  const sounds = useAudioStore((s) => s.sounds);
  const currentSong = useAudioStore((s) => s.currentSong);

  /** 播放提示音 */
  const playAlarm = useCallback(() => {
    const alarm = new Howl({ src: ['/sounds/alarm.mp3'], volume: alarmVolume });
    alarm.play();
  }, [alarmVolume]);

  /**
   * 点击"完成"按钮时调用
   * 记录本次番茄钟会话到数据库
   */
  const handleComplete = useCallback(async () => {
    const planned = durations[mode];
    const actual = planned + overtimeSeconds;

    // 构建会话记录对象
    await recordSession({
      id: crypto.randomUUID(),
      startTime: Date.now() - actual * 1000, // 推算开始时间
      endTime: Date.now(),
      mode,
      actualDuration: actual,
      plannedDuration: planned,
      overtime: overtimeSeconds,
      taskId: currentTaskId || undefined,
      // 过滤出当前选中的音效 ID 列表
      soundIds: Object.entries(sounds)
        .filter(([, v]) => v.isSelected)
        .map(([k]) => k),
      songName: currentSong || undefined,
    });

    // 如果关联了任务，增加该任务的已完成番茄数
    if (currentTaskId) {
      await incrementTaskPomodoro(currentTaskId);
    }

    // 增加全局完成计数
    incrementCompleted(mode);

    // 重置计时器
    resetTimer(durations[mode]);
  }, [
    durations, mode, overtimeSeconds, recordSession, currentTaskId,
    sounds, currentSong, incrementTaskPomodoro, incrementCompleted, resetTimer,
  ]);

  /** 开始/暂停切换 */
  const handleToggle = () => {
    if (isRunning) {
      setIsRunning(false);
    } else {
      // 如果时间为 0 且不在超时状态，先重置
      if (timeLeft <= 0 && !isOvertime) {
        resetTimer(durations[mode]);
      }
      setIsRunning(true);
    }
  };

  /** 停止计时 */
  const handleStop = () => {
    resetTimer(durations[mode]);
  };

  return (
    <div className={styles.controls}>
      <button className={styles.btn} onClick={handleToggle}>
        {isRunning ? '⏸ 暂停' : '▶ 开始'}
      </button>
      <button className={styles.btn} onClick={handleStop}>
        ⏹ 停止
      </button>
      <button className={styles.btn} onClick={handleComplete}>
        ✓ 完成
      </button>
    </div>
  );
}
