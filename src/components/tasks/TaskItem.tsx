// ============================================
// 单个任务项组件
// 类似于 Android 的 RecyclerView.ViewHolder 或 Flutter 的 ListTile
// 负责展示一条任务的数据，并处理用户的交互（勾选、删除、设为当前）
// ============================================

import type { Task } from '@/types';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/i18n/useI18n';

/**
 * TaskItem 组件的 Props 定义
 * 类似于 Flutter 中 Widget 的构造函数参数，或 Android 中自定义 View 的 attrs
 */
interface TaskItemProps {
  /** 任务数据对象 — 相当于 RecyclerView adapter 中的 data item */
  task: Task;
  /** 是否为当前正在进行的任务 — 由父组件传入，避免子组件直接访问全局状态 */
  isCurrent: boolean;
  /** 切换完成状态的回调 — 类似于 Android 的 OnClickListener 或 Flutter 的 onTap */
  onToggle: () => void;
  /** 删除任务的回调 */
  onDelete: () => void;
  /** 设为当前任务的回调 */
  onSetCurrent: () => void;
}

/**
 * 单个任务行组件
 * 设计思路：纯展示 + 回调，不直接操作 Store
 * 类似于 Compose 中的纯函数式 UI：数据进，UI 出，事件通过 lambda 向上传递
 */
export function TaskItem({
  task,
  isCurrent,
  onToggle,
  onDelete,
  onSetCurrent,
}: TaskItemProps) {
  const { t } = useI18n();
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg border border-transparent bg-secondary px-4 py-3 transition-colors',
        isCurrent && 'border-l-4 border-l-primary bg-muted',
        task.isCompleted && 'opacity-60'
      )}
      onClick={() => {
        if (!isCurrent && !task.isCompleted) onSetCurrent();
      }}
    >
      {/* 左侧复选框 — 用于标记任务完成/未完成 */}
      <div onClick={(e) => e.stopPropagation()}>
        <Checkbox
          checked={task.isCompleted}
          onCheckedChange={onToggle}
        />
      </div>

      {/* 中间内容区：标题 + 番茄钟计数 */}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className={cn(
            'truncate text-sm font-medium',
            task.isCompleted && 'line-through text-muted-foreground'
          )}
        >
          {task.title}
        </span>
        <span className="text-xs text-muted-foreground">
          {task.completedPomodoros} / {task.estimatedPomodoros} 🍅
        </span>
      </div>

      {/* 右侧操作区 */}
      <div className="flex flex-shrink-0 items-center gap-2">
        {/* 当前任务徽章 — 仅当该任务就是当前任务时显示 */}
        {isCurrent && (
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            {t('taskItem.currentTask')}
          </span>
        )}

        {/* 设为当前按钮 — 如果不是当前任务且未完成，则显示 */}
        {!isCurrent && !task.isCompleted && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onSetCurrent();
            }}
            title={t('taskItem.setCurrent')}
          >
            {t('taskItem.setCurrent')}
          </Button>
        )}

        {/* 删除按钮 */}
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          title={t('taskItem.delete')}
        >
          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
        </Button>
      </div>
    </div>
  );
}
