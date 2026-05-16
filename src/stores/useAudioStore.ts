// ============================================
// 音频播放状态管理
// 管理 84 种音效的选择状态和音量、歌曲播放状态
// 这个 Store 使用 persist 持久化到 localStorage
// 这样用户刷新页面后，之前选中的音效和音量偏好会保留
// ============================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** 单个音效的状态 */
interface SoundState {
  isSelected: boolean;
  volume: number;
}

interface AudioState {
  /** 所有音效的状态映射表，key 是音效 id */
  sounds: Record<string, SoundState>;
  /** 全局播放开关（暂停/播放所有音频） */
  isPlaying: boolean;
  /** 当前播放的歌曲文件名 */
  currentSong: string | null;
  /** 歌曲音量 */
  songVolume: number;

  // Actions
  selectSound: (id: string) => void;
  unselectSound: (id: string) => void;
  setSoundVolume: (id: string, volume: number) => void;
  togglePlay: () => void;
  setCurrentSong: (song: string | null) => void;
  setSongVolume: (volume: number) => void;
  /** 取消所有音效选择 */
  unselectAll: () => void;
}

export const useAudioStore = create<AudioState>()(
  persist(
    (set, get) => ({
      sounds: {},
      isPlaying: false,
      currentSong: null,
      songVolume: 0.6,

      /**
       * 选中某个音效
       * 如果该音效还没有状态记录，默认音量为 0.5
       */
      selectSound: (id) =>
        set((state) => ({
          sounds: {
            ...state.sounds,
            [id]: { ...(state.sounds[id] || { volume: 0.5 }), isSelected: true },
          },
        })),

      unselectSound: (id) =>
        set((state) => ({
          sounds: {
            ...state.sounds,
            [id]: { ...(state.sounds[id] || { volume: 0.5 }), isSelected: false },
          },
        })),

      setSoundVolume: (id, volume) =>
        set((state) => ({
          sounds: {
            ...state.sounds,
            [id]: { ...(state.sounds[id] || { isSelected: false }), volume },
          },
        })),

      togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
      setCurrentSong: (currentSong) => set({ currentSong }),
      setSongVolume: (songVolume) => set({ songVolume }),

      unselectAll: () =>
        set((state) => {
          const newSounds: Record<string, SoundState> = {};
          Object.keys(state.sounds).forEach((key) => {
            newSounds[key] = { ...state.sounds[key], isSelected: false };
          });
          return { sounds: newSounds };
        }),
    }),
    { name: 'ztomato-audio' }
  )
);
