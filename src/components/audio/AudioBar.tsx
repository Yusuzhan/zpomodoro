// ============================================
// 底部全局音频控制栏
// 类似于 Android 的 BottomSheet 中的媒体控制 或 Flutter 的 persistent footer
// 始终固定在底部，显示当前播放的音效和歌曲，以及全局音量控制
//
// Howler.js 使用要点：
// - Howl 代表一个音频实例，对应一个文件
// - 每个音效创建一个 Howl，loop: true 循环播放
// - 歌曲也创建一个 Howl，切换时 unload() 旧的
// - Howler.volume() 可以设置全局音量
// ============================================

import { useEffect, useRef, useMemo, useState } from 'react';
import { Howl } from 'howler';
import { useAudioStore } from '@/stores/useAudioStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { getSoundSrc } from '@/data/sounds';
import styles from './AudioBar.module.css';

export function AudioBar() {
  const {
    sounds,
    isPlaying,
    currentSong,
    songVolume,
    togglePlay,
    setCurrentSong,
  } = useAudioStore();

  const globalVolume = useSettingsStore((s) => s.globalVolume);
  const setGlobalVolume = useSettingsStore((s) => s.setGlobalVolume);

  /** 歌曲播放进度 0~1 */
  const [songProgress, setSongProgress] = useState(0);

  /**
   * useRef 保存 Howler 实例
   * 类似于在 ViewModel 中持有 MediaPlayer 实例
   * 这些实例不触发 UI 更新，所以用 ref 而非 state
   */
  const soundInstances = useRef<Record<string, Howl>>({});
  const songInstance = useRef<Howl | null>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  /** 当前选中的音效列表 */
  const selectedSounds = useMemo(
    () => Object.entries(sounds).filter(([, v]) => v.isSelected),
    [sounds]
  );

  /**
   * Effect：管理音效播放
   * 当 isPlaying、选中的音效或全局音量变化时执行
   * 类似于 Compose 中 LaunchedEffect(key1, key2) { ... }
   */
  useEffect(() => {
    if (!isPlaying) {
      // 全部暂停
      Object.values(soundInstances.current).forEach((h) => h.pause());
      return;
    }

    // 播放选中的音效
    selectedSounds.forEach(([id, config]) => {
      let howl = soundInstances.current[id];
      if (!howl) {
        // 通过注册表查找音效的真实文件路径
        // 不能硬编码 /sounds/${id}.mp3，因为文件分布在子目录中且部分为 .wav
        const src = getSoundSrc(id);
        if (!src) {
          // 如果找不到对应路径（注册表漏配），跳过该音效
          console.warn(`[AudioBar] 找不到音效路径: ${id}`);
          return;
        }
        // 第一次播放这个音效，创建 Howl 实例
        howl = new Howl({
          src: [src],
          loop: true, // 环境音循环播放
          volume: 0,  // 初始音量为 0，下面会设置实际音量
        });
        soundInstances.current[id] = howl;
      }
      // 实际音量 = 音效独立音量 × 全局音量
      const targetVol = config.volume * globalVolume;
      howl.volume(targetVol);
      if (!howl.playing()) howl.play();
    });

    // 取消选中已停用的音效（fade out 后暂停）
    Object.keys(soundInstances.current).forEach((id) => {
      if (!selectedSounds.find(([sid]) => sid === id)) {
        const howl = soundInstances.current[id];
        howl.fade(howl.volume(), 0, 200); // 200ms 淡出
        setTimeout(() => howl.pause(), 200);
      }
    });
  }, [isPlaying, selectedSounds, globalVolume]);

  /**
   * Effect：管理歌曲播放
   * 当 currentSong 变化时切换歌曲
   */
  useEffect(() => {
    if (!currentSong) return;

    // 先淡出并卸载旧歌曲
    if (songInstance.current) {
      songInstance.current.fade(songInstance.current.volume(), 0, 200);
      setTimeout(() => songInstance.current?.unload(), 200);
    }

    // 创建新歌曲 Howl 实例
    const howl = new Howl({
      src: [`/music/${currentSong}`],
      volume: songVolume * globalVolume,
      html5: true, // 对大文件使用 HTML5 Audio 而非 Web Audio
      onend: () => setCurrentSong(null), // 播放结束自动清空
    });
    songInstance.current = howl;

    if (isPlaying) howl.play();

    // 定时更新进度条
    progressInterval.current = setInterval(() => {
      if (howl.playing()) {
        setSongProgress(howl.seek() / howl.duration());
      }
    }, 1000);

    // 清理函数：组件卸载或歌曲切换时清除定时器
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [currentSong, songVolume, globalVolume, isPlaying, setCurrentSong]);

  /** 全部暂停/播放切换 */
  const handleToggleAll = () => {
    togglePlay();
  };

  return (
    <div className={styles.bar}>
      {/* 全局音量行 */}
      <div className={styles.row}>
        <span className={styles.label}>🔊 主音量</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={globalVolume}
          onChange={(e) => setGlobalVolume(parseFloat(e.target.value))}
          className={styles.slider}
        />
        <span>{Math.round(globalVolume * 100)}%</span>
      </div>

      {/* 当前播放的音效列表 */}
      <div className={styles.row}>
        <span className={styles.label}>音效:</span>
        {selectedSounds.length === 0 && <span className={styles.muted}>无</span>}
        {selectedSounds.map(([id, config]) => (
          <span key={id} className={styles.tag}>
            {id} {Math.round(config.volume * 100)}%
          </span>
        ))}
      </div>

      {/* 当前播放的歌曲 */}
      {currentSong && (
        <div className={styles.row}>
          <span className={styles.label}>歌曲:</span>
          <span>{currentSong}</span>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${songProgress * 100}%` }} />
          </div>
        </div>
      )}

      <button className={styles.toggleBtn} onClick={handleToggleAll}>
        {isPlaying ? '⏸ 全部暂停' : '▶ 全部播放'}
      </button>
    </div>
  );
}
