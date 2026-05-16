// ============================================
// 底部全局音频控制栏
// 类似于 Android 的 BottomSheet 中的媒体控制 或 Flutter 的 persistent footer
// 始终固定在底部，显示当前播放的音效和全局音量控制
//
// Howler.js 使用要点：
// - Howl 代表一个音频实例，对应一个文件
// - 每个音效创建一个 Howl，loop: true 循环播放
// - Howler.volume() 可以设置全局音量
// ============================================

import { useEffect, useRef, useMemo } from 'react';
import { Howl } from 'howler';
import { useAudioStore } from '@/stores/useAudioStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { getSoundSrc } from '@/data/sounds';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, Volume2 } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';

export function AudioBar() {
  const {
    sounds,
    isPlaying,
    togglePlay,
  } = useAudioStore();

  const { t } = useI18n();

  const globalVolume = useSettingsStore((s) => s.globalVolume);
  const setGlobalVolume = useSettingsStore((s) => s.setGlobalVolume);

  /**
   * useRef 保存 Howler 实例
   * 类似于在 ViewModel 中持有 MediaPlayer 实例
   * 这些实例不触发 UI 更新，所以用 ref 而非 state
   */
  const soundInstances = useRef<Record<string, Howl>>({});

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


  return (
    <Card className="fixed bottom-0 left-0 right-0 z-50 rounded-none border-t py-2.5 px-4">
      <div className="flex items-center gap-3">
        {/* Play/Pause button */}
        <button
          type="button"
          onClick={togglePlay}
          className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 active:scale-95 transition-all"
          aria-label={isPlaying ? t('audio.paused') : t('audio.playing')}
          aria-pressed={isPlaying}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>

        {/* Sound tags */}
        <div className="flex-1 flex items-center gap-1.5 flex-wrap min-w-0">
          {selectedSounds.length === 0 ? (
            <span className="text-xs text-muted-foreground italic">{t('audio.none')}</span>
          ) : (
            selectedSounds.map(([id, config]) => (
              <span
                key={id}
                className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground whitespace-nowrap"
              >
                {id} {Math.round(config.volume * 100)}%
              </span>
            ))
          )}
        </div>

        {/* Volume */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Volume2 className="w-4 h-4 text-muted-foreground" />
          <Slider
            value={[globalVolume]}
            max={1}
            step={0.01}
            onValueChange={([v]) => setGlobalVolume(v)}
            className="w-20"
          />
        </div>
      </div>
    </Card>
  );
}
