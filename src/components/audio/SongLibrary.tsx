// ============================================
// SongLibrary 组件 — 歌曲库抽屉内容
// 类似于 Android 的 BottomSheetDialog 中放置一个单选 RecyclerView
// 或 Flutter 的 Drawer + ListView.builder（单选模式）
//
// 功能：
// - 从右侧滑出的抽屉中展示所有可用歌曲
// - 单选行为：点击歌曲选中，再次点击取消选中
// - 选中后展开音量滑块，可独立调节该歌曲音量
// - 空列表时显示友好提示
// ============================================

import { useCallback } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAudioStore } from '@/stores/useAudioStore';
import { songs } from '@/data/songs';
import { useI18n } from '@/i18n/useI18n';

/** SongLibrary 的 Props 定义
 * 类似于 Flutter widget 的构造函数参数
 * 或 Android Fragment 的 newInstance(bundle) 传参
 */
interface SongLibraryProps {
  /** 抽屉是否打开 — 由父组件的 useState 控制
   *  类似于 Compose 的 mutableStateOf<Boolean>()
   */
  isOpen: boolean;
  /** 关闭抽屉的回调 — 类似于 Android 的 dismiss() 或 onBackPressed()
   */
  onClose: () => void;
}

/**
 * 歌曲库抽屉组件
 * 使用 Sheet 容器（side="right"），填充自定义的歌曲列表内容
 * 类似于 Android 中在 NavigationDrawer 里放一个 RecyclerView
 */
export function SongLibrary({ isOpen, onClose }: SongLibraryProps) {
  // 从 Zustand Store 读取歌曲相关的状态和 dispatch 方法
  // 类似于 Android 中通过 ViewModel 的 LiveData/StateFlow 观察状态
  const currentSong = useAudioStore((state) => state.currentSong);
  const setCurrentSong = useAudioStore((state) => state.setCurrentSong);
  const songVolume = useAudioStore((state) => state.songVolume);
  const setSongVolume = useAudioStore((state) => state.setSongVolume);
  const isPlaying = useAudioStore((state) => state.isPlaying);

  const { t } = useI18n();

  /**
   * 处理歌曲点击事件 — 单选逻辑
   * 如果点击的是当前已选中的歌曲，则取消选中（currentSong 设为 null）
   * 如果点击的是另一首歌曲，则切换到新歌曲
   * 类似于 Android RadioGroup 的 checkedChangeListener — 只能单选
   */
  const handleSongClick = useCallback(
    (filename: string) => {
      if (currentSong === filename) {
        // 再次点击已选中的歌曲 → 取消选中
        // 类似于 RadioButton 再次点击取消选中（如果允许的话）
        setCurrentSong(null);
      } else {
        // 点击新歌曲 → 切换到新歌曲
        // AudioBar 中的 useEffect 会监听 currentSong 变化并自动加载播放
        setCurrentSong(filename);
      }
    },
    [currentSong, setCurrentSong]
  );

  /**
   * 处理音量滑块变化
   * 音量范围 0~1，步进 0.01
   * 类似于 Android 的 SeekBar.OnSeekBarChangeListener
   */
  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSongVolume(parseFloat(e.target.value));
    },
    [setSongVolume]
  );

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-sm">
        {/* 抽屉头部 — 标题和状态提示
          类似于 Android 的 Toolbar 或 Flutter 的 AppBar
        */}
        <SheetHeader className="mb-5 pr-8">
          <SheetTitle>{t('songLibrary.title')}</SheetTitle>
          <p className="text-sm text-muted-foreground">
            {isPlaying ? t('songLibrary.playing') : t('songLibrary.paused')} · {songs.length} {t('songLibrary.songCount')}
          </p>
        </SheetHeader>

        {/* 歌曲列表区域
          类似于 Android 的 RecyclerView（纵向列表）
          或 Flutter 的 ListView.builder
        */}
        <ScrollArea className="h-[calc(100vh-180px)]">
          <div className="flex flex-col gap-2.5 pb-6">
            {songs.length === 0 ? (
              // 空列表状态 — 友好提示用户如何添加歌曲
              // 类似于 Android 的 EmptyView 或 Flutter 的 EmptyState widget
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center text-muted-foreground">
                <div className="text-[40px] opacity-60">🎵</div>
                <p className="text-base font-medium text-foreground">{t('songLibrary.noSongs')}</p>
                <p className="max-w-[260px] text-[13px] leading-relaxed">
                  {t('songLibrary.addSongsHint')}
                </p>
              </div>
            ) : (
              songs.map((song) => {
                // 判断当前歌曲是否被选中
                // 类似于 RecyclerView Adapter 中判断 position 是否等于 selectedPosition
                const isSelected = currentSong === song.filename;

                return (
                  <div
                    key={song.id}
                    className={`flex flex-col gap-3 rounded-lg border-2 p-3.5 transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/10'
                        : 'border-transparent bg-secondary hover:bg-accent/50 hover:-translate-y-px'
                    }`}
                  >
                    {/* 可点击的切换区域 — 包含歌曲信息
                      将交互区域与滑块分离，避免 range input 嵌套在 role="button" 内
                      防止键盘事件冒泡导致的 ARIA 违规
                    */}
                    <div
                      className="flex cursor-pointer items-center gap-3"
                      onClick={() => handleSongClick(song.filename)}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSongClick(song.filename);
                        }
                      }}
                    >
                      {/* 播放状态指示器 — 类似于 Android 的 RadioButton */}
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/5">
                        {isSelected ? (
                          <span className="text-sm text-primary">
                            {isPlaying ? '▶' : '⏸'}
                          </span>
                        ) : (
                          <span className="text-base text-muted-foreground">♪</span>
                        )}
                      </div>

                      {/* 文本信息 — 类似于 Android 的 LinearLayout(vertical) */}
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate text-[15px] font-medium text-foreground">
                          {song.title}
                        </span>
                        <span className="truncate text-[13px] text-muted-foreground">
                          {song.artist}
                        </span>
                      </div>

                      {/* 右侧标签 — 当前播放指示器 */}
                      {isSelected && (
                        <span className="shrink-0 rounded-full bg-primary/15 px-2 py-1 text-[11px] font-medium text-primary">
                          {t('songLibrary.nowPlaying')}
                        </span>
                      )}
                    </div>

                    {/* 音量控制区域 — 仅当选中时展开
                      与切换区域为同级元素，避免 ARIA 违规
                      类似于 Android 的 ExpandableLayout 或 Flutter 的 AnimatedContainer
                    */}
                    {isSelected && (
                      <div className="flex items-center gap-2.5 pt-1 animate-in slide-in-from-top-1 duration-200">
                        <span className="w-8 shrink-0 text-xs text-muted-foreground">{t('songLibrary.volume')}</span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.01}
                          value={songVolume}
                          onChange={handleVolumeChange}
                          className="h-1 flex-1 cursor-pointer appearance-none rounded bg-muted accent-primary"
                          aria-label={`${song.title} 音量`}
                        />
                        <span className="w-9 shrink-0 text-right text-xs text-muted-foreground">
                          {Math.round(songVolume * 100)}%
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
