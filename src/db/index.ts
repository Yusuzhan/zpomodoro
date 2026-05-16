// ============================================
// Dexie.js 数据库定义
// Dexie 是 IndexedDB 的封装库
// IndexedDB 类似于 Android 的 SQLite 或 Flutter 的 Hive/sembast
// 它是浏览器内置的 NoSQL 数据库，容量大（数百 MB），适合存储历史记录
// ============================================

import Dexie, { type Table } from 'dexie';
import type { Task, PomodoroSession, DailyStats } from '@/types';

/**
 * Pomodoro 应用数据库类
 * 继承 Dexie，定义数据库结构和版本
 * 类似于 Android Room 的 @Database 注解
 */
export class PomodoroDB extends Dexie {
  // 任务表 — 存储用户的任务列表
  tasks!: Table<Task>;
  // 番茄钟历史表 — 每次完成的番茄钟会话
  pomodoroHistory!: Table<PomodoroSession>;
  // 每日统计表 — 预聚合的每日数据
  dailyStats!: Table<DailyStats>;

  constructor() {
    // 数据库名称，浏览器中可以看到
    super('pomodoro-db');

    // 数据库版本和表结构定义
    // 类似于 Room 的 migration
    this.version(1).stores({
      // primary key 是 id，其余是索引字段
      tasks: 'id, isCompleted, isCurrent, createdAt',
      pomodoroHistory: 'id, startTime, mode, taskId',
      dailyStats: 'date',
    });
  }
}

// 单例模式导出数据库实例
// 类似于 Android 的 Singleton Repository 或 Flutter 的 GetIt service
export const db = new PomodoroDB();
