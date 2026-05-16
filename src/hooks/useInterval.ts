// ============================================
// 自定义 Hook：useInterval
// 在 React 中安全地使用 setInterval
// 类似于 Compose 中没有内置的 LaunchedEffect + delay 循环
// 或者 Android 中的 Handler + Runnable 循环
//
// 为什么需要这个？
// React 的 useEffect 直接放 setInterval 会有闭包陷阱
// 这个 Hook 用 useRef 保存最新的 callback，确保每次 tick 都调用最新函数
// ============================================

import { useEffect, useRef } from 'react';

/**
 * 自定义 Interval Hook
 * @param callback 每次间隔执行的回调函数
 * @param delay 间隔毫秒数，传 null 则暂停
 */
export function useInterval(callback: () => void, delay: number | null) {
  // useRef 保存 callback 引用，不触发重新渲染
  // 类似于 MutableState 在 Compose 中不会触发重组
  const savedCallback = useRef(callback);

  // 每次渲染都更新 ref.current
  // 确保 interval 总是调用最新的 callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // 设置和清除 interval
  useEffect(() => {
    if (delay === null) return; // delay 为 null 时暂停
    const id = setInterval(() => savedCallback.current(), delay);
    // 清理函数：组件卸载或 delay 变化时清除旧 interval
    return () => clearInterval(id);
  }, [delay]);
}
