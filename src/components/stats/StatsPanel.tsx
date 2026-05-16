// ============================================
// 统计面板组件（StatsPanel）
// 类似于 Android 中从右侧滑出的 NavigationDrawer Fragment
// 或 Flutter 中的 StatsPage + Drawer 组合
// 负责展示番茄钟的专注时长、模式分布、音效使用等数据可视化
// ============================================

import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStatsStore } from '@/stores/useStatsStore';
import { useI18n } from '@/i18n/useI18n';
import type { DailyStats } from '@/types';

/** 视图范围类型 —— 类似于 Android 中 TabLayout 的 tab 模式枚举 */
type ViewRange = 'today' | 'week' | 'month';

interface StatsPanelProps {
  /** 是否打开 —— 类似于 Flutter 中 Drawer 的 isOpen 参数 */
  isOpen: boolean;
  /** 关闭回调 —— 类似于 Android 的 onDismissListener */
  onClose: () => void;
}

/** 格式化秒数为 "HH小时MM分钟" */
function formatDuration(seconds: number, t: (key: string) => string): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}${t('stats.hours')}${minutes}${t('stats.minutes')}`;
  }
  return `${minutes}${t('stats.minutes')}`;
}

/** 获取今天的日期字符串，格式：YYYY-MM-DD */
function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

/** 获取 N 天前的日期字符串 */
function getDateBefore(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

/** 获取日期范围内的所有日期（含起止），返回 YYYY-MM-DD 数组 */
function getDateRange(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  const cur = new Date(start);
  while (cur <= end) {
    dates.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

/** 将日期格式化为 MM-DD，用于图表横轴 */
function formatDateLabel(dateStr: string): string {
  const parts = dateStr.split('-');
  return `${parts[1]}-${parts[2]}`;
}

export function StatsPanel({ isOpen, onClose }: StatsPanelProps) {
  const { t } = useI18n();
  /** 当前选中的视图 —— 类似于 Compose 中的 mutableStateOf(ViewRange.TODAY) */
  const [view, setView] = useState<ViewRange>('today');
  const { dailyStatsRange, loadDailyStatsRange } = useStatsStore();

  /**
   * 组件挂载或视图切换时加载数据
   * 类似于 Android 的 onResume 或 Flutter 的 didChangeDependencies
   */
  useEffect(() => {
    if (!isOpen) return;
    const today = getTodayKey();
    let start: string;
    if (view === 'today') {
      start = today;
    } else if (view === 'week') {
      start = getDateBefore(6); // 包含今天共 7 天
    } else {
      start = getDateBefore(29); // 包含今天共 30 天
    }
    loadDailyStatsRange(start, today);
  }, [isOpen, view, loadDailyStatsRange]);

  /**
   * 将查询结果按日期补齐，缺失的日期填充空数据
   * 类似于 Android 中 LiveData 数据映射（Transformations.map）
   * 确保折线图不会因为某天没有数据而出现断点
   */
  const paddedStats: DailyStats[] = useMemo(() => {
    const today = getTodayKey();
    let start: string;
    if (view === 'today') {
      start = today;
    } else if (view === 'week') {
      start = getDateBefore(6);
    } else {
      start = getDateBefore(29);
    }
    const allDates = getDateRange(start, today);
    const statsMap = new Map<string, DailyStats>(dailyStatsRange.map((s) => [s.date, s]));
    return allDates.map((date) => {
      const s = statsMap.get(date);
      return (
        s || {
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
        }
      );
    });
  }, [dailyStatsRange, view]);

  /**
   * 汇总统计（跨所有天数聚合）
   * 类似于 RecyclerView 的 Adapter 中计算 header 数据
   */
  const summary = useMemo(() => {
    let totalFocusTime = 0;
    let pomodoroCount = 0;
    let totalOvertime = 0;
    paddedStats.forEach((s) => {
      totalFocusTime += s.totalFocusTime;
      pomodoroCount += s.pomodoroCount;
      totalOvertime += s.totalOvertime;
    });
    return { totalFocusTime, pomodoroCount, totalOvertime };
  }, [paddedStats]);

  /** 判断当前视图下是否有数据 */
  const hasData = summary.totalFocusTime > 0 || summary.pomodoroCount > 0;

  /** 折线图数据：每日专注分钟数 */
  const lineData = useMemo(() => {
    return paddedStats.map((s) => ({
      date: formatDateLabel(s.date),
      minutes: Math.round(s.totalFocusTime / 60),
    }));
  }, [paddedStats]);

  /** 饼图数据：三种模式的总次数 */
  const pieData = useMemo(() => {
    let pomodoro = 0;
    let short = 0;
    let long = 0;
    paddedStats.forEach((s) => {
      pomodoro += s.pomodoroCount;
      short += s.shortBreakCount;
      long += s.longBreakCount;
    });
    return [
      { name: t('stats.pomodoroMode'), value: pomodoro, color: '#FF6B6B' },
      { name: t('stats.shortMode'), value: short, color: '#4ECDC4' },
      { name: t('stats.longMode'), value: long, color: '#45B7D1' },
    ].filter((d) => d.value > 0);
  }, [paddedStats, t]);

  /** 音效使用 TOP5 数据 */
  const topSounds = useMemo(() => {
    const usage: Record<string, number> = {};
    paddedStats.forEach((s) => {
      Object.entries(s.soundUsage).forEach(([id, seconds]) => {
        usage[id] = (usage[id] || 0) + seconds;
      });
    });
    return Object.entries(usage)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, seconds]) => ({ id, minutes: Math.round(seconds / 60) }));
  }, [paddedStats]);

  return (
    <Sheet open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent side="right" className="w-full sm:max-w-sm overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t('stats.title')}</SheetTitle>
        </SheetHeader>

        {/* 视图切换 Tab —— 类似于 Android 的 TabLayout 或 Flutter 的 TabBar */}
        <Tabs value={view} onValueChange={(v) => setView(v as ViewRange)} className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="today">{t('stats.today')}</TabsTrigger>
            <TabsTrigger value="week">{t('stats.week')}</TabsTrigger>
            <TabsTrigger value="month">{t('stats.month')}</TabsTrigger>
          </TabsList>
        </Tabs>

        {!hasData ? (
          <div className="py-10 text-center text-sm text-muted-foreground">
            <p>{t('stats.noData')}</p>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-5">
            {/* 汇总卡片行 —— 类似于横向滚动的 RecyclerView 里放 CardView */}
            <div className="grid grid-cols-3 gap-3">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-xs text-muted-foreground mb-1">{t('stats.totalFocus')}</div>
                  <div className="text-sm font-bold">{formatDuration(summary.totalFocusTime, t)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-xs text-muted-foreground mb-1">{t('stats.pomodoroCount')}</div>
                  <div className="text-sm font-bold">{summary.pomodoroCount}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-xs text-muted-foreground mb-1">{t('stats.overtime')}</div>
                  <div className="text-sm font-bold">{formatDuration(summary.totalOvertime, t)}</div>
                </CardContent>
              </Card>
            </div>

            {/* 专注趋势折线图 —— 类似于 Android MPAndroidChart 或 Flutter fl_chart */}
            <div>
              <h3 className="mb-3 text-base font-semibold">{t('stats.focusTrend')}</h3>
              <Card className="p-3">
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="#a0a0a0" fontSize={12} />
                    <YAxis stroke="#a0a0a0" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1a1a2e',
                        border: 'none',
                        borderRadius: '8px',
                      }}
                      labelStyle={{ color: '#f0f0f0' }}
                      itemStyle={{ color: '#f0f0f0' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="minutes"
                      stroke="#FF6B6B"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#FF6B6B' }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* 模式分布饼图 */}
            <div>
              <h3 className="mb-3 text-base font-semibold">{t('stats.modeDistribution')}</h3>
              <Card className="p-3">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1a1a2e',
                        border: 'none',
                        borderRadius: '8px',
                      }}
                      labelStyle={{ color: '#f0f0f0' }}
                      itemStyle={{ color: '#f0f0f0' }}
                    />
                    <Legend wrapperStyle={{ color: '#a0a0a0' }} />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* 常用音效 TOP5 */}
            <div>
              <h3 className="mb-3 text-base font-semibold">{t('stats.topSounds')}</h3>
              {topSounds.length === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  <p>{t('stats.noSoundData')}</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {topSounds.map((sound, index) => (
                    <Card key={sound.id} className="p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                          {index + 1}
                        </span>
                        <span className="text-sm font-medium">{sound.id}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-2 rounded-full bg-primary transition-all"
                          style={{
                            width: `${
                              topSounds[0].minutes > 0
                                ? (sound.minutes / topSounds[0].minutes) * 100
                                : 0
                            }%`,
                          }}
                        />
                        <span className="whitespace-nowrap text-xs text-muted-foreground">
                          {sound.minutes}{t('stats.minutes')}
                        </span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
