// ============================================
// 统计状态管理
// 负责从 IndexedDB 读取统计数据，并提供记录新会话的方法
// 每次番茄钟完成时，会往 pomodoroHistory 表中插入一条记录
// 同时更新 dailyStats 表的聚合数据
// ============================================

import { create } from 'zustand';
import type { PomodoroSession, DailyStats } from '@/types';
import { db } from '@/db';

interface StatsState {
  todayStats: DailyStats | null;
  sessions: PomodoroSession[];
  loadTodayStats: () => Promise<void>;
  loadSessions: (days: number) => Promise<void>;
  recordSession: (session: PomodoroSession) => Promise<void>;
}

/** 获取今天的日期字符串，格式：YYYY-MM-DD */
function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

/** 创建空的每日统计对象 */
function createEmptyDailyStats(date: string): DailyStats {
  return {
    date,
    totalFocusTime: 0,
    pomodoroCount: 0,
    shortBreakCount: 0,
    longBreakCount: 0,
    totalOvertime: 0,
    tasksCompleted: 0,
    tasksTotal: 0,
    soundUsage: {},
    songListenTime: 0,
  };
}

export const useStatsStore = create<StatsState>((set, get) => ({
  todayStats: null,
  sessions: [],

  loadTodayStats: async () => {
    const today = getTodayKey();
    let stats = await db.dailyStats.get(today);
    if (!stats) {
      // 今天还没有记录，创建一条空的
      stats = createEmptyDailyStats(today);
      await db.dailyStats.add(stats);
    }
    set({ todayStats: stats });
  },

  /**
   * 加载最近 N 天的会话记录
   * @param days 天数
   */
  loadSessions: async (days) => {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    const sessions = await db.pomodoroHistory
      .where('startTime')
      .above(cutoff)
      .toArray();
    set({ sessions });
  },

  /**
   * 记录一次完成的番茄钟会话
   * 会同时写入 pomodoroHistory 和更新 dailyStats
   * 类似于后台同步写入两个关联表
   */
  recordSession: async (session) => {
    // 1. 写入历史明细表
    await db.pomodoroHistory.add(session);

    // 2. 更新今日聚合统计
    const today = getTodayKey();
    let stats = await db.dailyStats.get(today);
    if (!stats) {
      stats = createEmptyDailyStats(today);
      await db.dailyStats.add(stats);
    }

    stats.totalFocusTime += session.actualDuration;
    stats.totalOvertime += session.overtime;
    if (session.mode === 'pomodoro') stats.pomodoroCount++;
    if (session.mode === 'short') stats.shortBreakCount++;
    if (session.mode === 'long') stats.longBreakCount++;

    // 统计每个音效的使用时长
    session.soundIds.forEach((id) => {
      stats!.soundUsage[id] = (stats!.soundUsage[id] || 0) + session.actualDuration;
    });

    await db.dailyStats.put(stats);
    await get().loadTodayStats();
  },
}));
