// ============================================
// 番茄钟计时器状态管理
// 存储倒计时的当前状态：剩余时间、是否运行中、是否超时等
// 这个 Store 纯内存，不持久化 — 页面刷新后重置，符合预期
// 类似于 ViewModel 中管理 UI 状态的 LiveData/StateFlow
// ============================================

import { create } from 'zustand';
import type { TimerMode } from '@/types';

interface TimerState {
  /** 当前模式：pomodoro / short / long */
  mode: TimerMode;
  /** 剩余秒数 */
  timeLeft: number;
  /** 是否正在计时 */
  isRunning: boolean;
  /** 是否已进入超时状态 */
  isOvertime: boolean;
  /** 超时经过的秒数 */
  overtimeSeconds: number;
  /** 各模式已完成次数 */
  completedCount: Record<TimerMode, number>;

  // Actions
  setMode: (mode: TimerMode) => void;
  setTimeLeft: (time: number) => void;
  setIsRunning: (running: boolean) => void;
  setIsOvertime: (overtime: boolean) => void;
  setOvertimeSeconds: (seconds: number) => void;
  incrementCompleted: (mode: TimerMode) => void;
  /** 重置计时器到指定时长 */
  resetTimer: (duration: number) => void;
}

export const useTimerStore = create<TimerState>((set) => ({
  mode: 'pomodoro',
  timeLeft: 25 * 60,
  isRunning: false,
  isOvertime: false,
  overtimeSeconds: 0,
  completedCount: { pomodoro: 0, short: 0, long: 0 },

  setMode: (mode) => set({ mode }),
  setTimeLeft: (timeLeft) => set({ timeLeft }),
  setIsRunning: (isRunning) => set({ isRunning }),
  setIsOvertime: (isOvertime) => set({ isOvertime }),
  setOvertimeSeconds: (overtimeSeconds) => set({ overtimeSeconds }),

  /**
   * 增加某个模式的完成计数
   * 类似于 ViewModel 中对 MutableState 的更新
   */
  incrementCompleted: (mode) =>
    set((state) => ({
      completedCount: {
        ...state.completedCount,
        [mode]: state.completedCount[mode] + 1,
      },
    })),

  /**
   * 重置计时器状态
   * 切换模式或点击停止时调用
   */
  resetTimer: (duration) =>
    set({
      timeLeft: duration,
      isRunning: false,
      isOvertime: false,
      overtimeSeconds: 0,
    }),
}));
