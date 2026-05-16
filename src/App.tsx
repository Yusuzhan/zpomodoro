// ============================================
// 应用根组件
// 类似于 Android 的 MainActivity 或 Flutter 的 MaterialApp
// 负责整体布局和将各个子组件组装在一起
// ============================================

import { useEffect, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { Drawer } from '@/components/layout/Drawer';
import { TimerRing } from '@/components/timer/TimerRing';
import { TimerControls } from '@/components/timer/TimerControls';
import { TimerTabs } from '@/components/timer/TimerTabs';
import { useTimerStore } from '@/stores/useTimerStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useInterval } from '@/hooks/useInterval';
import styles from './App.module.css';

export default function App() {
  // 从 Timer Store 获取状态和 actions
  const {
    isRunning,
    isOvertime,
    timeLeft,
    overtimeSeconds,
    mode,
    setTimeLeft,
    setIsRunning,
    setIsOvertime,
    setOvertimeSeconds,
  } = useTimerStore();

  const durations = useSettingsStore((s) => s.durations);

  /**
   * 每秒执行一次的 tick 逻辑
   * useCallback 确保函数引用稳定，避免不必要的 effect 重新执行
   * 类似于在 ViewModel 中用一个固定的方法处理定时器回调
   */
  const tick = useCallback(() => {
    if (isOvertime) {
      // 超时状态：正计时递增
      setOvertimeSeconds(overtimeSeconds + 1);
      return;
    }
    if (timeLeft > 0) {
      // 正常倒计时递减
      setTimeLeft(timeLeft - 1);
    } else {
      // 时间到，进入超时状态
      setIsOvertime(true);
      setOvertimeSeconds(1);
    }
  }, [isOvertime, timeLeft, overtimeSeconds, setTimeLeft, setIsOvertime, setOvertimeSeconds]);

  // 使用自定义的 useInterval Hook 实现每秒 tick
  // delay 传 null 时暂停，传 1000 时每秒执行
  useInterval(tick, isRunning ? 1000 : null);

  // useEffect 监听 timeLeft 变化
  // 当倒计时到 0 且正在运行时，触发超时状态切换
  useEffect(() => {
    if (timeLeft === 0 && !isOvertime && isRunning) {
      setIsOvertime(true);
      setOvertimeSeconds(0);
    }
  }, [timeLeft, isOvertime, isRunning, setIsOvertime, setOvertimeSeconds]);

  return (
    <div className={styles.app}>
      <Header onOpenSounds={() => {}} onOpenSongs={() => {}} onOpenTasks={() => {}} onOpenStats={() => {}} />
      <main className={styles.main}>
        <TimerRing />
        <TimerControls />
        <TimerTabs />
      </main>
    </div>
  );
}
