// ============================================
// 全局类型定义文件
// 类似于 Android 中的 data class 或 Flutter 中的 model class
// 这里定义了应用中使用到的所有数据结构
// ============================================

import type { ReactNode } from 'react';

/**
 * 单个音效的数据结构
 * 类似于 Flutter 中的 SoundModel 或 Android Kotlin data class
 */
export interface Sound {
  /** 音效图标 — React 节点，类似 Compose 的 Icon composable */
  icon: ReactNode;
  /** 音效唯一标识符 */
  id: string;
  /** 显示名称 */
  label: string;
  /** 音频文件路径 */
  src: string;
}

/** 音效列表 */
export type Sounds = Array<Sound>;

/**
 * 音效分类
 * 类似于 Android 中的 Category 数据类
 */
export interface Category {
  icon: ReactNode;
  id: string;
  sounds: Sounds;
  title: string;
}

export type Categories = Array<Category>;

/**
 * 任务数据结构
 * 类似于 Android Room 中的 @Entity 或 Flutter Hive model
 */
export interface Task {
  id: string;
  title: string;
  /** 预估需要的番茄钟数量 */
  estimatedPomodoros: number;
  /** 已完成的番茄钟数量 */
  completedPomodoros: number;
  isCompleted: boolean;
  /** 是否标记为当前正在做的任务 */
  isCurrent: boolean;
  createdAt: number;
  completedAt?: number;
}

/** 番茄钟的三种模式 */
export type TimerMode = 'pomodoro' | 'short' | 'long';

/**
 * 一次番茄钟会话记录
 * 每次完成一个番茄钟就会产生一条记录，存入 IndexedDB
 */
export interface PomodoroSession {
  id: string;
  startTime: number;
  endTime: number;
  mode: TimerMode;
  /** 实际专注时长（秒），包含超时 */
  actualDuration: number;
  /** 计划时长（秒） */
  plannedDuration: number;
  /** 超时时间（秒） */
  overtime: number;
  /** 关联的任务 ID */
  taskId?: string;
  /** 这次会话播放的音效列表 */
  soundIds: string[];
  /** 播放的歌曲名 */
  songName?: string;
}

/**
 * 每日统计数据
 * 预聚合的数据，方便统计面板快速展示
 */
export interface DailyStats {
  date: string;
  totalFocusTime: number;
  pomodoroCount: number;
  shortBreakCount: number;
  longBreakCount: number;
  totalOvertime: number;
  tasksCompleted: number;
  tasksTotal: number;
  soundUsage: Record<string, number>;
  songListenTime: number;
  mostPlayedSong?: string;
}
