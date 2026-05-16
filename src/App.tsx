// ============================================
// 应用根组件 — App.tsx
// 类似于 Android 的 MainActivity 或 Flutter 的 MaterialApp
// 负责整体布局、状态管理、以及将各个子组件（Fragment/Widget）组装在一起
// ============================================

import { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from '@/components/layout/Header';
import { TimerRing } from '@/components/timer/TimerRing';
import { TimerControls } from '@/components/timer/TimerControls';
import { TimerTabs } from '@/components/timer/TimerTabs';
import { SoundLibrary } from '@/components/audio/SoundLibrary';
import { TaskList } from '@/components/tasks/TaskList';
import { StatsPanel } from '@/components/stats/StatsPanel';
import { AudioBar } from '@/components/audio/AudioBar';
import { useTimerStore } from '@/stores/useTimerStore';
import { useSettingsStore, type Theme } from '@/stores/useSettingsStore';
import { useInterval } from '@/hooks/useInterval';
import { useNotification } from '@/hooks/useNotification';
import type { TimerMode } from '@/types';
import { useI18n } from '@/i18n/useI18n';

/** 根据 theme 设置和系统偏好，计算出实际应用的 data-theme 值
 *  当 theme='system' 时，读取 matchMedia('prefers-color-scheme: dark') 判断
 *  类似于 Android 的 AppCompatDelegate.getDefaultNightMode() 解析
 *  或 Flutter 的 ThemeMode.system 在 build 时的解析逻辑
 */
function resolveTheme(theme: Theme): string {
  if (theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    // 系统暗色时用 Dracula，亮色时用 Alucard
    return prefersDark ? 'dracula' : 'alucard';
  }
  return theme;
}

export default function App() {
  // ==========================================
  // 抽屉显隐状态 — useState 相当于 Compose 的 remember { mutableStateOf(false) }
  // 或 Android 中定义 4 个 boolean 标志位来控制各个 Fragment/Dialog 的显示
  // 为什么不用全局 Store？因为抽屉状态只与 UI 交互有关，不需要持久化或跨组件共享，
  // 遵循 " Lift State Up " 原则：状态提升到最近的公共祖先组件（这里就是 App）
  // ==========================================
  const [soundsOpen, setSoundsOpen] = useState(false);
  const [tasksOpen, setTasksOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);

  // 从 Timer Store 获取状态和 actions
  const {
    mode,
    isRunning,
    isOvertime,
    timeLeft,
    overtimeSeconds,
    setTimeLeft,
    setIsOvertime,
    setOvertimeSeconds,
  } = useTimerStore();

  const { notify } = useNotification();
  const { t } = useI18n();

  // 主题设置 — 从 Settings Store 订阅
  const theme = useSettingsStore((s) => s.theme);

  /**
   * Effect：主题切换逻辑
   * 当 theme 变化时，设置 document.documentElement 的 data-theme 属性
   * CSS 变量会根据 data-theme 的值自动切换
   *
   * 类似于 Android 中在 Activity.onCreate() 里调用 setTheme(R.style.xxx)
   * 或 Flutter 中在 MaterialApp 的 theme 属性上动态切换 ThemeData
   *
   * 对于 system 模式，需要额外监听 matchMedia 的变化：
   * 当 OS 暗色/亮色偏好改变时，自动重新解析并应用主题
   * 类似于 Android 中注册 UiModeManager 的回调监听系统主题变化
   */
  useEffect(() => {
    // 设置当前实际生效的主题
    document.documentElement.setAttribute('data-theme', resolveTheme(theme));

    // 如果 theme='system'，监听系统主题变化
    let mediaQuery: MediaQueryList | null = null;
    let handler: ((e: MediaQueryListEvent) => void) | null = null;

    if (theme === 'system') {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      handler = () => {
        document.documentElement.setAttribute('data-theme', resolveTheme('system'));
      };
      mediaQuery.addEventListener('change', handler);
    }

    // 清理函数：移除监听器，防止内存泄漏
    return () => {
      if (mediaQuery && handler) {
        mediaQuery.removeEventListener('change', handler);
      }
    };
  }, [theme]);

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

  // Fire notification when timer enters overtime
  const prevIsOvertimeRef = useRef(isOvertime);
  useEffect(() => {
    if (isOvertime && !prevIsOvertimeRef.current) {
      const messages: Record<TimerMode, { title: string; body: string }> = {
        pomodoro: {
          title: t('notification.pomodoroTitle'),
          body: t('notification.pomodoroBody'),
        },
        short: {
          title: t('notification.shortTitle'),
          body: t('notification.shortBody'),
        },
        long: {
          title: t('notification.longTitle'),
          body: t('notification.longBody'),
        },
      };
      const msg = messages[mode];
      notify(msg.title, msg.body);
    }
    prevIsOvertimeRef.current = isOvertime;
  }, [isOvertime, mode, notify, t]);

  return (
    // ==========================================
    // 根容器 — 采用 Flex 纵向布局
    // 类似于 Android 的 CoordinatorLayout + AppBarLayout + Content
    // 或 Flutter 的 Scaffold（AppBar + Body + BottomSheet）
    // ==========================================
    <div className="min-h-screen flex flex-col pb-safe">
      {/*
        顶部导航栏 — 类似于 Android 的 TopAppBar / Flutter 的 AppBar
        传入 4 个回调，点击按钮时打开对应的抽屉
        相当于 FragmentManager.beginTransaction().show(fragment)
      */}
      <Header
        onOpenSounds={() => setSoundsOpen(true)}
        onOpenTasks={() => setTasksOpen(true)}
        onOpenStats={() => setStatsOpen(true)}
      />

      {/*
        主内容区域 — 居中显示番茄钟
        类似于 Android 的 FrameLayout 中放置 Fragment 的 content 区域
        或 Flutter 的 Scaffold.body
      */}
      <main className="flex-1 flex flex-col items-center justify-center px-5 py-10 pb-safe">
        <TimerRing />
        <TimerControls />
        <TimerTabs />
      </main>

      {/*
        ==========================================
        抽屉组件（Drawers）— 从屏幕边缘滑出的面板
        类似于 Android 的 NavigationDrawer / BottomSheetDialog
        或 Flutter 的 Drawer + endDrawer

        注意：这些 Drawer 组件内部已经包含 <Drawer> 容器，z-index 为 101，
        高于底部 AudioBar 的 z-index (50)，确保抽屉浮在音频栏之上。
        类似于 Android 中 dialog.window.setFlags(FLAG_DIM_BEHIND) 保证对话框在最上层。
        ==========================================
      */}

      {/* 音效库抽屉 — 从右侧滑出 */}
      <SoundLibrary isOpen={soundsOpen} onClose={() => setSoundsOpen(false)} />

      {/* 任务列表抽屉 — 从左侧滑出 */}
      <TaskList isOpen={tasksOpen} onClose={() => setTasksOpen(false)} />

      {/* 统计面板抽屉 — 从右侧滑出 */}
      <StatsPanel isOpen={statsOpen} onClose={() => setStatsOpen(false)} />

      {/*
        底部固定音频控制栏 — AudioBar
        使用 position: fixed; bottom: 0; 固定在视口底部
        类似于 Android 的 BottomSheet（persistent 模式）或 Flutter 的 Stack + Positioned(bottom: 0)

        为了防止主内容被 AudioBar 遮挡，我们在 .main 和 .app 上增加了 padding-bottom: 100px
        类似于 Android 中使用 CoordinatorLayout + app:layout_behavior 让内容自动上移
        或 Flutter 中给 Scaffold.body 加 padding 避开 BottomNavigationBar
      */}
      <AudioBar />
    </div>
  );
}
