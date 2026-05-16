// ============================================
// 顶部导航栏组件
// 类似于 Android 的 TopAppBar 或 Flutter 的 AppBar
// 显示 Logo 和功能入口按钮
// ============================================

import { useTaskStore } from '@/stores/useTaskStore';
import { ThemeSelector } from '@/components/settings/ThemeSelector';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Headphones, Music, ClipboardList, BarChart3 } from 'lucide-react';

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
    <header className="flex justify-between items-center px-6 py-4 gap-4 bg-card border-b">
      <div className="text-xl font-bold text-foreground flex-shrink-0">Pomodoro</div>
      <nav className="flex gap-3 flex-1 justify-center">
        <Button variant="ghost" size="sm" onClick={onOpenSounds}>
          <Headphones className="h-4 w-4 mr-1.5" />
          音效
        </Button>
        <Button variant="ghost" size="sm" onClick={onOpenSongs}>
          <Music className="h-4 w-4 mr-1.5" />
          歌曲
        </Button>
        <Button variant="ghost" size="sm" onClick={onOpenTasks}>
          <ClipboardList className="h-4 w-4 mr-1.5" />
          任务
          <Badge variant="secondary" className="ml-1.5">
            {completedCount}/{tasks.length}
          </Badge>
        </Button>
        <Button variant="ghost" size="sm" onClick={onOpenStats}>
          <BarChart3 className="h-4 w-4 mr-1.5" />
          统计
        </Button>
      </nav>
      {/**
        主题选择器 — 放在导航栏右侧
        类似于 Android Toolbar 最右侧的 overflow menu 或设置图标
        或 Flutter AppBar 的 actions 列表中的 IconButton
      */}
      <div className="flex-shrink-0">
        <ThemeSelector />
      </div>
    </header>
  );
}
