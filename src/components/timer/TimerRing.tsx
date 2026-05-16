// ============================================
// 番茄钟倒计时圆环组件
// 使用 SVG <circle> 的 stroke-dasharray 技巧实现进度环
// 类似于 Compose 中的 Canvas + drawArc 或 Flutter 的 CustomPaint
//
// SVG 进度环原理：
// 1. 计算圆的周长 circumference = 2 * PI * r
// 2. 用 stroke-dasharray 设置虚线模式为 "周长 周长"
// 3. 用 stroke-dashoffset 控制显示多少 — 越大显示越少
// 4. 配合 CSS transition 实现平滑动画
// ============================================

import { useMemo } from 'react';
import { useTimerStore } from '@/stores/useTimerStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useI18n } from '@/i18n/useI18n';

/** 三种模式 + 超时状态的颜色映射 */
const MODE_COLORS: Record<string, string> = {
  pomodoro: '#FF6B6B',
  short: '#4ECDC4',
  long: '#45B7D1',
  overtime: '#FFB347',
};

export function TimerRing() {
  // 从 Store 获取计时器状态
  // 类似于在 Compose 中观察 ViewModel 的 state
  const { mode, timeLeft, isOvertime, overtimeSeconds } = useTimerStore();
  const { durations } = useSettingsStore();
  const { t } = useI18n();

  // 当前模式的总时长（用于计算进度百分比）
  const totalDuration = durations[mode];

  /**
   * 计算显示时间和进度
   * useMemo 类似于 Compose 的 remember { derivedStateOf { ... } }
   * 只在依赖变化时重新计算
   */
  const { displayTime, progress, color } = useMemo(() => {
    if (isOvertime) {
      // 超时状态：显示正计时，进度从零递增
      const mins = Math.floor(overtimeSeconds / 60);
      const secs = overtimeSeconds % 60;
      return {
        displayTime: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
        // 以 5 分钟为满环计算进度
        progress: Math.min(overtimeSeconds / 300, 1),
        color: MODE_COLORS.overtime,
      };
    }
    // 正常倒计时状态
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return {
      displayTime: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
      // 剩余时间 / 总时长 = 剩余进度比例
      progress: timeLeft / totalDuration,
      color: MODE_COLORS[mode],
    };
  }, [timeLeft, totalDuration, mode, isOvertime, overtimeSeconds]);

  // SVG 圆环的几何参数
  const radius = 120;          // 圆环半径
  const stroke = 10;           // 圆环线条粗细
  const normalizedRadius = radius - stroke / 2; // 内半径（减去线条宽度的一半）
  const circumference = normalizedRadius * 2 * Math.PI; // 周长
  // strokeDashoffset: 越大显示越少。progress 为 1 时 offset 为 0（满环）
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      {/* 圆环 + 时间文字的相对定位容器 */}
      <div className="relative">
        {/* SVG 画布：宽高 = 半径*2 + 边距 */}
        <svg height={radius * 2 + 20} width={radius * 2 + 20} className="block">
          {/* 背景圆环（灰色轨道） */}
          <circle
            stroke="rgba(255,255,255,0.1)"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius + 10}
            cy={radius + 10}
          />
          {/* 进度圆环（彩色） */}
          <circle
            stroke={color}
            fill="transparent"
            strokeWidth={stroke}
            strokeLinecap="round" /* 圆角端点 */
            r={normalizedRadius}
            cx={radius + 10}
            cy={radius + 10}
            style={{
              strokeDasharray: `${circumference} ${circumference}`,
              strokeDashoffset,
              transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease',
              // 从顶部开始（默认从右侧开始，所以旋转 -90 度）
              transform: 'rotate(-90deg)',
              transformOrigin: '50% 50%',
            }}
          />
        </svg>
        {/* 居中显示的时间文字 — absolute 覆盖范围仅限圆环容器 */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl font-light tracking-widest text-foreground">
            {displayTime}
          </span>
        </div>
      </div>
      {/* 模式标签 */}
      <div className="mt-2 text-sm uppercase tracking-wider text-muted-foreground">
        {isOvertime ? t('timer.overtime') : mode}
      </div>
    </div>
  );
}
