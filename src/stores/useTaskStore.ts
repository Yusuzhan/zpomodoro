// ============================================
// 任务列表状态管理
// 任务数据存在 IndexedDB（Dexie）中，这里只做状态缓存和操作方法
// 类似于 Android 的 Repository 模式：ViewModel -> Repository -> Room
// 这里：Store -> Dexie (IndexedDB)
// ============================================

import { create } from 'zustand';
import type { Task } from '@/types';
import { db } from '@/db';

interface TaskState {
  /** 内存中的任务列表 */
  tasks: Task[];
  /** 当前关联的任务 ID */
  currentTaskId: string | null;

  // Actions
  loadTasks: () => Promise<void>;
  addTask: (title: string, estimatedPomodoros: number) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  setCurrentTask: (id: string) => Promise<void>;
  /** 某个任务完成一个番茄钟后调用 */
  incrementTaskPomodoro: (id: string) => Promise<void>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  currentTaskId: null,

  /**
   * 从 IndexedDB 加载所有任务到内存
   * 类似于 Repository.getAllTasks()
   */
  loadTasks: async () => {
    const tasks = await db.tasks.toArray();
    const current = tasks.find((t) => t.isCurrent);
    set({ tasks, currentTaskId: current?.id || null });
  },

  addTask: async (title, estimatedPomodoros) => {
    const task: Task = {
      id: crypto.randomUUID(), // 浏览器内置的 UUID 生成
      title,
      estimatedPomodoros,
      completedPomodoros: 0,
      isCompleted: false,
      isCurrent: false,
      createdAt: Date.now(),
    };
    await db.tasks.add(task);
    await get().loadTasks(); // 添加后重新加载
  },

  toggleTask: async (id) => {
    const task = await db.tasks.get(id);
    if (!task) return;
    await db.tasks.update(id, {
      isCompleted: !task.isCompleted,
      completedAt: !task.isCompleted ? Date.now() : undefined,
    });
    await get().loadTasks();
  },

  deleteTask: async (id) => {
    await db.tasks.delete(id);
    await get().loadTasks();
  },

  setCurrentTask: async (id) => {
    // 先取消其他任务的 current 标记
    await db.tasks.where('isCurrent').equals(1).modify({ isCurrent: false });
    await db.tasks.update(id, { isCurrent: true });
    set({ currentTaskId: id });
    await get().loadTasks();
  },

  incrementTaskPomodoro: async (id) => {
    const task = await db.tasks.get(id);
    if (!task) return;
    await db.tasks.update(id, { completedPomodoros: task.completedPomodoros + 1 });
    await get().loadTasks();
  },
}));
