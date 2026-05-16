// ============================================
// SoundLibrary 组件 — 音效库抽屉内容
// 类似于 Android 的 BottomSheetDialog 或 Flutter 的 Drawer + GridView
// 展示所有环境音效，按分类组织成网格
// 支持多选、随机选择、全部清除
// ============================================

import { useMemo, useCallback } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SoundCard } from './SoundCard';
import { useAudioStore } from '@/stores/useAudioStore';
import { sounds } from '@/data/sounds';
import { useI18n } from '@/i18n/useI18n';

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
 * 使用 Sheet 作为容器（side="right"）
 * 类似于在 Android 中使用 NavigationDrawer 并填充自定义 Fragment
 */
export function SoundLibrary({ isOpen, onClose }: SoundLibraryProps) {
  const { t } = useI18n();

  const CATEGORY_KEY_MAP: Record<string, string> = {
    nature: 'category.nature',
    rain: 'category.rain',
    urban: 'category.urban',
    transport: 'category.transport',
    places: 'category.places',
    animals: 'category.animals',
    things: 'category.things',
    noise: 'category.noise',
    binaural: 'category.binaural',
  };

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
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-[80vw]">
        <SheetHeader className="mb-4">
          <SheetTitle>{t('soundLibrary.title')}</SheetTitle>
          <p className="text-sm text-muted-foreground">
            {t('soundLibrary.selected')} {selectedCount} {t('soundLibrary.count')}
          </p>
        </SheetHeader>

        {/* 操作按钮栏 — 随机选择 + 全部清除
          类似于 Android 的 ActionBar 按钮 或 Flutter 的 Row of Buttons
        */}
        <div className="mb-5 flex gap-2.5">
          <button
            className="flex-1 rounded-md bg-primary px-3.5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:brightness-110 hover:-translate-y-px"
            onClick={handleRandom}
          >
            {t('soundLibrary.random')}
          </button>
          <button
            className="flex-1 rounded-md border border-border bg-secondary px-3.5 py-2.5 text-sm font-medium text-secondary-foreground transition-all hover:bg-destructive/20 hover:border-destructive"
            onClick={handleClearAll}
          >
            {t('soundLibrary.clearAll')}
          </button>
        </div>

        {/* 分类列表 — 滚动区域
          类似于 Android 的 NestedScrollView 内嵌多个 RecyclerView
          或 Flutter 的 ListView.builder
        */}
        <ScrollArea className="h-[calc(100vh-220px)]">
          <div className="flex flex-col gap-6 pb-6">
            {sounds.categories.map((category) => (
              <section key={category.id} className="flex flex-col gap-3">
                {/* 分类标题栏 — 图标 + 标题 */}
                <div className="flex items-center gap-2 border-b border-border/10 pb-2">
                  <span className="flex items-center text-lg text-primary">
                    {category.icon}
                  </span>
                  <h3 className="text-[15px] font-semibold text-foreground">
                    {t(CATEGORY_KEY_MAP[category.id] ?? category.id)}
                  </h3>
                </div>

                {/* 音效网格 — CSS Grid 布局
                  类似于 Android 的 GridLayoutManager(spanCount=3)
                  或 Flutter 的 GridView.count(crossAxisCount: 3)
                */}
                <div className="grid grid-cols-3 gap-2.5 max-[320px]:grid-cols-2">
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
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
