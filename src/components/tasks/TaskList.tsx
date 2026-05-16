// ============================================
// 任务列表抽屉组件
// 类似于 Android 的 NavigationDrawer 中填充的 Fragment
// 或 Flutter 中 Drawer 里的 ListView + Form
// 负责：加载任务、展示列表、添加新任务、空状态处理
// ============================================

import { useEffect, useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useTaskStore } from '@/stores/useTaskStore';
import { useI18n } from '@/i18n/useI18n';
import { TaskItem } from './TaskItem';

/**
 * TaskList 组件的 Props
 * 由父组件（App）传入，控制抽屉的显隐
 * 类似于 Flutter 中 StatefulWidget 的构造函数参数
 */
interface TaskListProps {
  /** 抽屉是否打开 */
  isOpen: boolean;
  /** 关闭抽屉的回调 */
  onClose: () => void;
}

/**
 * 任务列表抽屉内容组件
 * 包含：标题、统计、添加表单、任务列表
 */
export function TaskList({ isOpen, onClose }: TaskListProps) {
  // ==========================================
  // 从 Zustand Store 获取状态和 actions
  // 类似于 Android ViewModel 中的 LiveData + ViewModelScope
  // 或 Flutter 中的 ChangeNotifier / Riverpod provider
  // ==========================================
  const { tasks, loadTasks, addTask, toggleTask, deleteTask, setCurrentTask } =
    useTaskStore();
  const { t } = useI18n();

  // ==========================================
  // 本地表单状态 — useState 相当于 Compose 的 remember { mutableStateOf(...) }
  // 或 Android 中 EditText 的 TextWatcher 保存的值
  // ==========================================
  const [title, setTitle] = useState('');
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1);

  /**
   * 组件挂载时加载任务数据
   * useEffect 相当于 Android 的 onCreate / onResume
   * 或 Flutter 的 initState()
   * 依赖数组 [] 表示只在挂载时执行一次
   */
  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  /**
   * 处理添加新任务
   * 先校验输入，再调用 Store 的 addTask
   * 类似于 Android 中点击按钮后的 ViewModel 方法调用
   */
  const handleAddTask = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      // 标题为空时不做任何操作
      return;
    }

    await addTask(trimmedTitle, estimatedPomodoros);

    // 重置表单 — 类似于用户点击提交后清空 EditText
    setTitle('');
    setEstimatedPomodoros(1);
  };

  /**
   * 处理键盘回车事件 — 在输入框中按回车直接添加
   * 类似于 Android EditText 的 setOnEditorActionListener
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddTask();
    }
  };

  // 统计已完成的任务数和总任务数
  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const totalCount = tasks.length;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent side="left" className="w-full sm:max-w-[80vw] flex flex-col">
        <SheetHeader>
          <SheetTitle>{t('taskList.title')}</SheetTitle>
        </SheetHeader>

        <div className="mt-4 flex flex-1 flex-col gap-5 min-h-0">
          {/* ========== 统计栏 ========== */}
          <div className="text-sm text-muted-foreground">
            {t('taskList.completed')} {completedCount} / {t('taskList.total')} {totalCount}
          </div>

          {/* ========== 添加任务表单 ========== */}
          <div className="flex flex-col gap-2.5">
            <Input
              placeholder={t('taskList.placeholder')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <div className="flex items-center justify-between gap-3">
              <label className="flex flex-1 items-center gap-2 text-sm text-muted-foreground">
                {t('taskList.estimated')}:
                <input
                  type="number"
                  className="h-9 w-16 rounded-md border border-input bg-background px-2 text-center text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  min={1}
                  max={10}
                  value={estimatedPomodoros}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!Number.isNaN(val)) {
                      // 限制范围在 1~10，类似于 Android NumberPicker 的 setMinValue/setMaxValue
                      setEstimatedPomodoros(Math.min(Math.max(val, 1), 10));
                    }
                  }}
                />
              </label>
              <Button onClick={handleAddTask}>{t('taskList.add')}</Button>
            </div>
          </div>

          {/* ========== 任务列表 ========== */}
          {tasks.length === 0 ? (
            // 空状态 — 类似于 Android 的 EmptyView 或 Flutter 中的 if (list.isEmpty) 分支
            <div className="flex items-center justify-center py-10 text-center text-sm text-muted-foreground">
              <p>{t('taskList.empty')}</p>
            </div>
          ) : (
            <ScrollArea className="flex-1 min-h-0">
              <div className="flex flex-col gap-2.5 pb-4 pr-3">
                {tasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    isCurrent={task.isCurrent}
                    onToggle={() => toggleTask(task.id)}
                    onDelete={() => deleteTask(task.id)}
                    onSetCurrent={() => setCurrentTask(task.id)}
                  />
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
