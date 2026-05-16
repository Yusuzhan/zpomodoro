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
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Volume2, VolumeX } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';

export function AudioBar() {
  const {
    sounds,
    isPlaying,
    currentSong,
    songVolume,
    togglePlay,
    setCurrentSong,
  } = useAudioStore();

  const { t } = useI18n();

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

  return (
    <Card className="fixed bottom-0 left-0 right-0 z-50 rounded-none border-t">
      <div className="flex flex-col gap-2 px-6 py-3">
        {/* 全局音量行 */}
        <div className="flex items-center gap-3 text-sm">
          {isPlaying ? (
            <Volume2 className="h-4 w-4 text-muted-foreground" />
          ) : (
            <VolumeX className="h-4 w-4 text-muted-foreground" />
          )}
          <span className="min-w-[48px] text-muted-foreground">{t('audio.masterVolume')}</span>
          <Slider
            value={[globalVolume]}
            max={1}
            step={0.01}
            onValueChange={([v]) => setGlobalVolume(v)}
            className="w-32"
          />
          <span className="w-10 text-right text-sm text-muted-foreground">
            {Math.round(globalVolume * 100)}%
          </span>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {isPlaying ? t('audio.playing') : t('audio.paused')}
            </span>
            <Switch
              checked={isPlaying}
              onCheckedChange={() => togglePlay()}
            />
          </div>
        </div>

        {/* 当前播放的音效列表 */}
        <div className="flex items-center gap-3 text-sm">
          <span className="min-w-[48px] text-muted-foreground">{t('audio.sounds')}:</span>
          {selectedSounds.length === 0 && (
            <span className="text-xs italic text-muted-foreground">{t('audio.none')}</span>
          )}
          {selectedSounds.map(([id, config]) => (
            <span key={id} className="rounded bg-secondary px-2 py-0.5 text-xs">
              {id} {Math.round(config.volume * 100)}%
            </span>
          ))}
        </div>

        {/* 当前播放的歌曲 */}
        {currentSong && (
          <div className="flex items-center gap-3 text-sm">
            <span className="min-w-[48px] text-muted-foreground">{t('audio.song')}:</span>
            <span className="max-w-[200px] truncate text-sm">{currentSong}</span>
            <Progress value={songProgress * 100} className="h-1.5 flex-1" />
          </div>
        )}
      </div>
    </Card>
  );
}
