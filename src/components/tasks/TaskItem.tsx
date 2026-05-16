// ============================================
// 单个任务项组件
// 类似于 Android 的 RecyclerView.ViewHolder 或 Flutter 的 ListTile
// 负责展示一条任务的数据，并处理用户的交互（勾选、删除、设为当前）
// ============================================

import type { Task } from '@/types';
import styles from './TaskItem.module.css';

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
  return (
    <div
      className={`${styles.item} ${isCurrent ? styles.currentItem : ''} ${
        task.isCompleted ? styles.completedItem : ''
      }`}
    >
      {/* 左侧复选框 — 用于标记任务完成/未完成 */}
      <label className={styles.checkboxWrapper}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={task.isCompleted}
          onChange={onToggle}
          // 阻止事件冒泡，避免点击复选框时触发卡片的其他点击逻辑
          onClick={(e) => e.stopPropagation()}
        />
        <span className={styles.checkmark} />
      </label>

      {/* 中间内容区：标题 + 番茄钟计数 */}
      <div className={styles.content}>
        <span className={styles.title}>
          {task.title}
        </span>
        <span className={styles.pomodoroCount}>
          {task.completedPomodoros} / {task.estimatedPomodoros} 🍅
        </span>
      </div>

      {/* 右侧操作区 */}
      <div className={styles.actions}>
        {/* 当前任务徽章 — 仅当该任务就是当前任务时显示 */}
        {isCurrent && <span className={styles.currentBadge}>当前任务</span>}

        {/* 设为当前按钮 — 如果不是当前任务且未完成，则显示 */}
        {!isCurrent && !task.isCompleted && (
          <button
            className={styles.setCurrentBtn}
            onClick={(e) => {
              e.stopPropagation();
              onSetCurrent();
            }}
            title="设为当前任务"
          >
            当前
          </button>
        )}

        {/* 删除按钮 */}
        <button
          className={styles.deleteBtn}
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          title="删除任务"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
