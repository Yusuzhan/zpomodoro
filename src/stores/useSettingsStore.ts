// ============================================
// 设置状态管理 Store
// Zustand 是一个轻量级状态管理库
// 类似于 Android 的 ViewModel + DataStore 或 Flutter 的 Riverpod Provider
// 比 Redux 简单，直接通过 Hook 访问状态
// ============================================

import { create } from 'zustand';
// persist 中间件：自动将状态持久化到 localStorage
// 类似于 Flutter 的 shared_preferences
import { persist } from 'zustand/middleware';
import type { TimerMode } from '@/types';

/** 可选的主题类型
 *  - dracula:  Dracula 官方暗色主题
 *  - alucard:  Alucard 亮色主题（Dracula 的浅色变体）
 *  - system:   跟随操作系统设置（暗色用 Dracula，亮色用 Alucard）
 *
 * 类似于 Android 的 AppCompatDelegate.setDefaultNightMode()
 * 或 Flutter 的 ThemeMode.light / ThemeMode.dark / ThemeMode.system
 */
export type Theme = 'system' | 'dracula' | 'alucard';

function detectLanguage(): 'zh' | 'en' {
  const lang = navigator.language.toLowerCase();
  if (lang.startsWith('zh')) return 'zh';
  return 'en';
}

interface SettingsState {
  /** 三种模式的时长配置（秒） */
  durations: Record<TimerMode, number>;
  /** 提示音音量 0~1 */
  alarmVolume: number;
  /** 全局音频音量 0~1 */
  globalVolume: number;
  /** 当前主题设置 */
  theme: Theme;
  /** 当前语言设置 */
  language: 'zh' | 'en';
  /** 是否开启浏览器通知 */
  notificationsEnabled: boolean;

  // Action 方法
  setDuration: (mode: TimerMode, seconds: number) => void;
  setAlarmVolume: (volume: number) => void;
  setGlobalVolume: (volume: number) => void;
  setTheme: (theme: Theme) => void;
  setLanguage: (language: 'zh' | 'en') => void;
  setNotificationsEnabled: (enabled: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // 默认值：Pomodoro 25分钟，短休5分钟，长休15分钟
      durations: {
        pomodoro: 25 * 60,
        short: 5 * 60,
        long: 15 * 60,
      },
      alarmVolume: 0.5,
      globalVolume: 0.8,
      // 默认使用 Dracula 暗色主题（保持原有暗色体验）
      theme: 'dracula',
      language: detectLanguage(),
      notificationsEnabled: false,

      /**
       * 设置某个模式的时长
       * set 是 Zustand 提供的更新函数，类似于 Compose 的 mutableState 赋值
       */
      setDuration: (mode, seconds) =>
        set((state) => ({
          durations: { ...state.durations, [mode]: seconds },
        })),
      setAlarmVolume: (volume) => set({ alarmVolume: volume }),
      setGlobalVolume: (volume) => set({ globalVolume: volume }),
      /**
       * 设置主题
       * 类似于 Android 的 setTheme() 或 Flutter 的 Theme.of(context).copyWith()
       */
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
    }),
    // localStorage 的 key 名称
    { name: 'pomodoro-settings' }
  )
);
