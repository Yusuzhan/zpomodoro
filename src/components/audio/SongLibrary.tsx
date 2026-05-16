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
import { Drawer } from '@/components/layout/Drawer';
import { useAudioStore } from '@/stores/useAudioStore';
import { songs } from '@/data/songs';
import styles from './SongLibrary.module.css';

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
 * 复用现有的 Drawer 容器（position="right"），填充自定义的歌曲列表内容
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
    <Drawer isOpen={isOpen} onClose={onClose} position="right">
      {/* 抽屉头部 — 标题和状态提示
        类似于 Android 的 Toolbar 或 Flutter 的 AppBar
      */}
      <div className={styles.header}>
        <h2 className={styles.title}>歌曲库</h2>
        <span className={styles.subtitle}>
          {isPlaying ? '播放中' : '已暂停'} · {songs.length} 首歌曲
        </span>
      </div>

      {/* 歌曲列表区域
        类似于 Android 的 RecyclerView（纵向列表）
        或 Flutter 的 ListView.builder
      */}
      <div className={styles.list}>
        {songs.length === 0 ? (
          // 空列表状态 — 友好提示用户如何添加歌曲
          // 类似于 Android 的 EmptyView 或 Flutter 的 EmptyState widget
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>🎵</div>
            <p className={styles.emptyTitle}>还没有歌曲</p>
            <p className={styles.emptyDesc}>
              将 mp3 文件放入 public/music/ 目录，然后在 src/data/songs.ts 中注册即可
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
                className={`${styles.item} ${isSelected ? styles.selected : ''}`}
              >
                {/* 可点击的切换区域 — 包含歌曲信息
                  将交互区域与滑块分离，避免 range input 嵌套在 role="button" 内
                  防止键盘事件冒泡导致的 ARIA 违规
                */}
                <div
                  className={styles.itemMain}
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
                  <div className={styles.indicator}>
                    {isSelected ? (
                      <span className={styles.playingIcon}>
                        {isPlaying ? '▶' : '⏸'}
                      </span>
                    ) : (
                      <span className={styles.idleIcon}>♪</span>
                    )}
                  </div>

                  {/* 文本信息 — 类似于 Android 的 LinearLayout(vertical) */}
                  <div className={styles.info}>
                    <span className={styles.songTitle}>{song.title}</span>
                    <span className={styles.songArtist}>{song.artist}</span>
                  </div>

                  {/* 右侧标签 — 当前播放指示器 */}
                  {isSelected && (
                    <span className={styles.badge}>当前播放</span>
                  )}
                </div>

                {/* 音量控制区域 — 仅当选中时展开
                  与切换区域为同级元素，避免 ARIA 违规
                  类似于 Android 的 ExpandableLayout 或 Flutter 的 AnimatedContainer
                */}
                {isSelected && (
                  <div className={styles.volumeRow}>
                    <span className={styles.volumeLabel}>音量</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={songVolume}
                      onChange={handleVolumeChange}
                      className={styles.slider}
                      aria-label={`${song.title} 音量`}
                    />
                    <span className={styles.volumeValue}>
                      {Math.round(songVolume * 100)}%
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </Drawer>
  );
}
