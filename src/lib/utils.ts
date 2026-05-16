// ============================================
// shadcn/ui 工具函数 — cn()
// 合并 clsx 和 tailwind-merge 的功能
// ============================================

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * 合并多个 class 名，自动处理 Tailwind 冲突
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
