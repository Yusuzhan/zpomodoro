// ============================================
// 抽屉组件（侧边滑出面板）
// 类似于 Android 的 NavigationDrawer 或 Flutter 的 Drawer widget
// 从左侧或右侧滑入，带半透明遮罩层
// ============================================

import type { ReactNode } from 'react';
import styles from './Drawer.module.css';

interface DrawerProps {
  /** 是否打开 */
  isOpen: boolean;
  /** 关闭回调 */
  onClose: () => void;
  /** 滑出方向 */
  position: 'left' | 'right';
  /** 抽屉内容 */
  children: ReactNode;
}

export function Drawer({ isOpen, onClose, position, children }: DrawerProps) {
  return (
    <>
      {/* 半透明遮罩层 — 点击可关闭抽屉 */}
      {isOpen && <div className={styles.overlay} onClick={onClose} />}
      {/* 抽屉本体 — CSS transform 控制滑入滑出 */}
      <div
        className={`${styles.drawer} ${styles[position]} ${isOpen ? styles.open : ''}`}
      >
        <button className={styles.closeBtn} onClick={onClose}>✕</button>
        {children}
      </div>
    </>
  );
}
