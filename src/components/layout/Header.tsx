// ============================================
// 顶部导航栏组件
// 类似于 Android 的 TopAppBar 或 Flutter 的 AppBar
// 显示 Logo 和功能入口按钮
// ============================================

import { useTaskStore } from '@/stores/useTaskStore';
import { ThemeSelector } from '@/components/settings/ThemeSelector';
import styles from './Header.module.css';

interface HeaderProps {
  /** 打开音效库的回调 */
  onOpenSounds: () => void;
  /** 打开歌曲库的回调 */
  onOpenSongs: () => void;
  /** 打开任务面板的回调 */
  onOpenTasks: () => void;
  /** 打开统计面板的回调 */
  onOpenStats: () => void;
}

export function Header({ onOpenSounds, onOpenSongs, onOpenTasks, onOpenStats }: HeaderProps) {
  // 从 Task Store 订阅任务列表
  // 类似于 ViewModel 的 LiveData 观察
  const tasks = useTaskStore((s) => s.tasks);
  const completedCount = tasks.filter((t) => t.isCompleted).length;

  return (
    <header className={styles.header}>
      <div className={styles.logo}>Pomodoro</div>
      <nav className={styles.nav}>
        <button onClick={onOpenSounds}>🎧 音效</button>
        <button onClick={onOpenSongs}>🎵 歌曲</button>
        <button onClick={onOpenTasks}>
          📋 任务 {completedCount}/{tasks.length}
        </button>
        <button onClick={onOpenStats}>📊 统计</button>
      </nav>
      {/**
        主题选择器 — 放在导航栏右侧
        类似于 Android Toolbar 最右侧的 overflow menu 或设置图标
        或 Flutter AppBar 的 actions 列表中的 IconButton
      */}
      <div className={styles.themeSelector}>
        <ThemeSelector />
      </div>
    </header>
  );
}
