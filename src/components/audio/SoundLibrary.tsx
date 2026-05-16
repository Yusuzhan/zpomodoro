// ============================================
// SoundLibrary 组件 — 音效库抽屉内容
// 类似于 Android 的 BottomSheetDialog 或 Flutter 的 Drawer + GridView
// 展示所有 84 个环境音效，按分类组织成网格
// 支持多选、随机选择、全部清除
// ============================================

import { useMemo, useCallback } from 'react';
import { Drawer } from '@/components/layout/Drawer';
import { SoundCard } from './SoundCard';
import { useAudioStore } from '@/stores/useAudioStore';
import { sounds } from '@/data/sounds';
import styles from './SoundLibrary.module.css';

/** SoundLibrary 的 Props 定义
 * 类似于 Flutter 的构造函数参数
 */
interface SoundLibraryProps {
  /** 抽屉是否打开 — 由父组件的 state 控制 */
  isOpen: boolean;
  /** 关闭抽屉的回调 — 类似于 Android 的 dismiss() */
  onClose: () => void;
}

/**
 * 音效库抽屉组件
 * 使用现有的 Drawer 作为容器（position="right"）
 * 类似于在 Android 中使用 NavigationDrawer 并填充自定义 Fragment
 */
export function SoundLibrary({ isOpen, onClose }: SoundLibraryProps) {
  // 从 Zustand Store 读取音效状态和操作方法
  // 类似于 Android 中通过 ViewModel 的 LiveData/StateFlow 观察状态
  const soundStates = useAudioStore((state) => state.sounds);
  const selectSound = useAudioStore((state) => state.selectSound);
  const unselectSound = useAudioStore((state) => state.unselectSound);
  const setSoundVolume = useAudioStore((state) => state.setSoundVolume);
  const unselectAll = useAudioStore((state) => state.unselectAll);

  /**
   * 计算所有音效的扁平列表
   * useMemo 相当于 Compose 的 remember { ... }
   * 避免每次渲染都重新扁平化数组
   */
  const allSounds = useMemo(
    () => sounds.categories.flatMap((category) => category.sounds),
    []
  );

  /**
   * 计算当前选中的音效数量
   * 类似于 Android 中观察 LiveData<List<Sound>> 的 size
   */
  const selectedCount = useMemo(
    () =>
      Object.values(soundStates).filter((state) => state.isSelected).length,
    [soundStates]
  );

  /**
   * 切换音效选中状态
   * 如果已选中则取消，未选中则选中并设置默认音量 0.5
   * 类似于 Android 的 ToggleButton 点击逻辑
   */
  const handleToggle = useCallback(
    (id: string) => {
      const current = soundStates[id];
      if (current?.isSelected) {
        unselectSound(id);
      } else {
        selectSound(id);
        // 如果是第一次选中，设置默认音量
        if (!current) {
          setSoundVolume(id, 0.5);
        }
      }
    },
    [soundStates, selectSound, unselectSound, setSoundVolume]
  );

  /**
   * 随机选择 3~5 个音效
   * 先全部清除，再随机选取
   * 类似于 Android 中 Random.shuffle() 后取前 N 个
   */
  const handleRandom = useCallback(() => {
    // 先清除所有选中
    unselectAll();

    // 随机决定选几个（3 到 5 个）
    const count = Math.floor(Math.random() * 3) + 3; // 3, 4, 5

    // 使用 Fisher-Yates 洗牌算法进行均匀随机排列
    // 类似于 Kotlin 的 Collections.shuffle()
    const shuffled = [...allSounds];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const picked = shuffled.slice(0, Math.min(count, shuffled.length));

    picked.forEach((sound) => {
      selectSound(sound.id);
      setSoundVolume(sound.id, 0.5);
    });
  }, [allSounds, unselectAll, selectSound, setSoundVolume]);

  /**
   * 清除所有选中音效
   * 类似于 Android 中调用 adapter.clearSelection()
   */
  const handleClearAll = useCallback(() => {
    unselectAll();
  }, [unselectAll]);

  return (
    <Drawer isOpen={isOpen} onClose={onClose} position="right">
      {/* 抽屉头部区域 — 标题 + 操作按钮
        类似于 Android Toolbar 或 Flutter AppBar
      */}
      <div className={styles.header}>
        <h2 className={styles.title}>音效库</h2>
        <span className={styles.counter}>已选择 {selectedCount} 个音效</span>
      </div>

      {/* 操作按钮栏 — 随机选择 + 全部清除
        类似于 Android 的 ActionBar 按钮 或 Flutter 的 Row of Buttons
      */}
      <div className={styles.actions}>
        <button className={styles.btnRandom} onClick={handleRandom}>
          🎲 随机选择
        </button>
        <button className={styles.btnClear} onClick={handleClearAll}>
          🗑️ 全部清除
        </button>
      </div>

      {/* 分类列表 — 滚动区域
        类似于 Android 的 NestedScrollView 内嵌多个 RecyclerView
        或 Flutter 的 ListView.builder
      */}
      <div className={styles.content}>
        {sounds.categories.map((category) => (
          <section key={category.id} className={styles.categorySection}>
            {/* 分类标题栏 — 图标 + 标题 */}
            <div className={styles.categoryHeader}>
              <span className={styles.categoryIcon}>{category.icon}</span>
              <h3 className={styles.categoryTitle}>{category.title}</h3>
            </div>

            {/* 音效网格 — CSS Grid 布局
              类似于 Android 的 GridLayoutManager(spanCount=3)
              或 Flutter 的 GridView.count(crossAxisCount: 3)
            */}
            <div className={styles.grid}>
              {category.sounds.map((sound) => {
                const state = soundStates[sound.id];
                const isSelected = state?.isSelected ?? false;
                const volume = state?.volume ?? 0.5;

                return (
                  <SoundCard
                    key={sound.id}
                    sound={sound}
                    isSelected={isSelected}
                    volume={volume}
                    onToggle={() => handleToggle(sound.id)}
                    onVolumeChange={(vol) => setSoundVolume(sound.id, vol)}
                  />
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Drawer>
  );
}
