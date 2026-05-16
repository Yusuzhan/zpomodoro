// ============================================
// 应用根组件 — App.tsx
// 类似于 Android 的 MainActivity 或 Flutter 的 MaterialApp
// 负责整体布局、状态管理、以及将各个子组件（Fragment/Widget）组装在一起
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { TimerRing } from '@/components/timer/TimerRing';
import { TimerControls } from '@/components/timer/TimerControls';
import { TimerTabs } from '@/components/timer/TimerTabs';
import { SoundLibrary } from '@/components/audio/SoundLibrary';
import { SongLibrary } from '@/components/audio/SongLibrary';
import { TaskList } from '@/components/tasks/TaskList';
import { StatsPanel } from '@/components/stats/StatsPanel';
import { AudioBar } from '@/components/audio/AudioBar';
import { useTimerStore } from '@/stores/useTimerStore';
import { useInterval } from '@/hooks/useInterval';
import styles from './App.module.css';

export default function App() {
  // ==========================================
  // 抽屉显隐状态 — useState 相当于 Compose 的 remember { mutableStateOf(false) }
  // 或 Android 中定义 4 个 boolean 标志位来控制各个 Fragment/Dialog 的显示
  // 为什么不用全局 Store？因为抽屉状态只与 UI 交互有关，不需要持久化或跨组件共享，
  // 遵循 " Lift State Up " 原则：状态提升到最近的公共祖先组件（这里就是 App）
  // ==========================================
  const [soundsOpen, setSoundsOpen] = useState(false);
  const [songsOpen, setSongsOpen] = useState(false);
  const [tasksOpen, setTasksOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);

  // 从 Timer Store 获取状态和 actions
  const {
    isRunning,
    isOvertime,
    timeLeft,
    overtimeSeconds,
    setTimeLeft,
    setIsOvertime,
    setOvertimeSeconds,
  } = useTimerStore();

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
    // ==========================================
    // 根容器 — 采用 Flex 纵向布局
    // 类似于 Android 的 CoordinatorLayout + AppBarLayout + Content
    // 或 Flutter 的 Scaffold（AppBar + Body + BottomSheet）
    // ==========================================
    <div className={styles.app}>
      {/*
        顶部导航栏 — 类似于 Android 的 TopAppBar / Flutter 的 AppBar
        传入 4 个回调，点击按钮时打开对应的抽屉
        相当于 FragmentManager.beginTransaction().show(fragment)
      */}
      <Header
        onOpenSounds={() => setSoundsOpen(true)}
        onOpenSongs={() => setSongsOpen(true)}
        onOpenTasks={() => setTasksOpen(true)}
        onOpenStats={() => setStatsOpen(true)}
      />

      {/*
        主内容区域 — 居中显示番茄钟
        类似于 Android 的 FrameLayout 中放置 Fragment 的 content 区域
        或 Flutter 的 Scaffold.body
      */}
      <main className={styles.main}>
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

      {/* 歌曲库抽屉 — 从右侧滑出 */}
      <SongLibrary isOpen={songsOpen} onClose={() => setSongsOpen(false)} />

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
