// ============================================
// 任务列表抽屉组件
// 类似于 Android 的 NavigationDrawer 中填充的 Fragment
// 或 Flutter 中 Drawer 里的 ListView + Form
// 负责：加载任务、展示列表、添加新任务、空状态处理
// ============================================

import { useEffect, useState } from 'react';
import { Drawer } from '@/components/layout/Drawer';
import { useTaskStore } from '@/stores/useTaskStore';
import { TaskItem } from './TaskItem';
import styles from './TaskList.module.css';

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
    <Drawer isOpen={isOpen} onClose={onClose} position="left">
      <div className={styles.container}>
        {/* ========== 标题栏 ========== */}
        <div className={styles.header}>
          <h2 className={styles.title}>任务列表</h2>
          <span className={styles.stats}>
            已完成 {completedCount} / 共 {totalCount}
          </span>
        </div>

        {/* ========== 添加任务表单 ========== */}
        <div className={styles.form}>
          <input
            type="text"
            className={styles.input}
            placeholder="输入任务名称..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className={styles.formRow}>
            <label className={styles.numberLabel}>
              预估番茄钟：
              <input
                type="number"
                className={styles.numberInput}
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
            <button className={styles.addBtn} onClick={handleAddTask}>
              添加
            </button>
          </div>
        </div>

        {/* ========== 任务列表 ========== */}
        {tasks.length === 0 ? (
          // 空状态 — 类似于 Android 的 EmptyView 或 Flutter 中的 if (list.isEmpty) 分支
          <div className={styles.emptyState}>
            <p>还没有任务，添加一个开始专注吧！</p>
          </div>
        ) : (
          <div className={styles.list}>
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
        )}
      </div>
    </Drawer>
  );
}
