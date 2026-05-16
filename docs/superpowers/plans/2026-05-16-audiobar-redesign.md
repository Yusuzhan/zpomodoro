# AudioBar Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign AudioBar as a pure sound-effects player with compact single-row layout, removing all song-playing features.

**Architecture:** Remove song-related state from `useAudioStore`, delete `SongLibrary` component and its wiring, rewrite `AudioBar` with a circular play/pause button, pill-style sound tags, and a volume slider.

**Tech Stack:** React, TypeScript, Tailwind CSS, shadcn/ui (Slider, Card), lucide-react, Zustand, Howler.js

---

## File Structure

| File | Action | Responsibility |
|------|--------|----------------|
| `src/stores/useAudioStore.ts` | Modify | Remove `currentSong`, `songVolume`, and their setters |
| `src/components/audio/AudioBar.tsx` | Modify | Full rewrite: compact layout, circular play button, pill tags, volume slider |
| `src/components/layout/Header.tsx` | Modify | Remove "Songs" button and `onOpenSongs` prop |
| `src/App.tsx` | Modify | Remove `songsOpen` state, `SongLibrary` import, and drawer |
| `src/components/audio/SongLibrary.tsx` | Delete | Component no longer needed |
| `src/data/songs.ts` | Delete | Registry no longer needed |
| `src/i18n/translations.ts` | Modify | Remove `header.songs` and all `songLibrary.*` translation keys |

---

### Task 1: Clean up `useAudioStore` — remove song state

**Files:**
- Modify: `src/stores/useAudioStore.ts`

- [ ] **Step 1: Remove song-related state and actions from interface**

  In `AudioState`, delete these lines:
  ```ts
  /** 当前播放的歌曲文件名 */
  currentSong: string | null;
  /** 歌曲音量 */
  songVolume: number;
  ```

  And delete these action signatures:
  ```ts
  setCurrentSong: (song: string | null) => void;
  setSongVolume: (volume: number) => void;
  ```

- [ ] **Step 2: Remove song-related state from store body**

  In the `persist` store body, delete:
  ```ts
  currentSong: null,
  songVolume: 0.6,
  ```

- [ ] **Step 3: Remove song-related actions from store body**

  Delete these two action definitions:
  ```ts
  setCurrentSong: (currentSong) => set({ currentSong }),
  setSongVolume: (songVolume) => set({ songVolume }),
  ```

- [ ] **Step 4: Update comment**

  Change the top comment from:
  ```ts
  // 管理 84 种音效的选择状态和音量、歌曲播放状态
  ```
  to:
  ```ts
  // 管理环境音效的选择状态和音量
  ```

- [ ] **Step 5: Commit**

  ```bash
  git add src/stores/useAudioStore.ts
  git commit -m "refactor: remove song-playing state from AudioStore

  Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
  ```

---

### Task 2: Rewrite `AudioBar` component

**Files:**
- Modify: `src/components/audio/AudioBar.tsx`

- [ ] **Step 1: Update imports**

  Replace the entire import block with:
  ```tsx
  import { useEffect, useRef, useMemo } from 'react';
  import { Howl } from 'howler';
  import { useAudioStore } from '@/stores/useAudioStore';
  import { useSettingsStore } from '@/stores/useSettingsStore';
  import { getSoundSrc } from '@/data/sounds';
  import { Card } from '@/components/ui/card';
  import { Slider } from '@/components/ui/slider';
  import { Play, Pause, Volume2 } from 'lucide-react';
  import { useI18n } from '@/i18n/useI18n';
  ```

- [ ] **Step 2: Remove unused state and refs**

  Delete these lines from the component body:
  ```tsx
  /** 歌曲播放进度 0~1 */
  const [songProgress, setSongProgress] = useState(0);
  ```

  Delete `useState` from the React import (already done in Step 1).

  Delete these refs:
  ```tsx
  const songInstance = useRef<Howl | null>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  ```

- [ ] **Step 3: Remove `currentSong` and `songVolume` from store destructuring**

  Change:
  ```tsx
  const {
    sounds,
    isPlaying,
    currentSong,
    songVolume,
    togglePlay,
    setCurrentSong,
  } = useAudioStore();
  ```
  to:
  ```tsx
  const {
    sounds,
    isPlaying,
    togglePlay,
  } = useAudioStore();
  ```

- [ ] **Step 4: Remove song playback effect**

  Delete the entire second `useEffect` block titled `Effect：管理歌曲播放` (lines 110-141 in original).

- [ ] **Step 5: Remove song progress UI block**

  Delete the JSX block:
  ```tsx
        {/* 当前播放的歌曲 */}
        {currentSong && (
          <div className="flex items-center gap-3 text-sm">
            <span className="min-w-[48px] text-muted-foreground">{t('audio.song')}:</span>
            <span className="max-w-[200px] truncate text-sm">{currentSong}</span>
            <Progress value={songProgress * 100} className="h-1.5 flex-1" />
          </div>
        )}
  ```

  Also remove the `Progress` import.

- [ ] **Step 6: Remove Switch and VolumeX imports and rewrite the main JSX**

  Replace the `return` block (and remove `Switch` and `VolumeX` from imports) with:
  ```tsx
  return (
    <Card className="fixed bottom-0 left-0 right-0 z-50 rounded-none border-t py-2.5 px-4">
      <div className="flex items-center gap-3">
        {/* Play/Pause button */}
        <button
          onClick={togglePlay}
          className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 active:scale-95 transition-all"
          aria-label={isPlaying ? t('audio.paused') : t('audio.playing')}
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
  ```

- [ ] **Step 7: Verify types and run build**

  ```bash
  npx tsc --noEmit
  ```
  Expected: no type errors in `AudioBar.tsx` or `useAudioStore.ts`.

- [ ] **Step 8: Commit**

  ```bash
  git add src/components/audio/AudioBar.tsx
  git commit -m "feat: redesign AudioBar as pure sound-effects player

  - Compact single-row layout with circular play/pause button
  - Pill-style sound tags showing active sounds with volume
  - Removed all song-playing UI and logic

  Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
  ```

---

### Task 3: Remove "Songs" button from Header

**Files:**
- Modify: `src/components/layout/Header.tsx`

- [ ] **Step 1: Remove `onOpenSongs` from props**

  In `HeaderProps`, delete:
  ```ts
  /** 打开歌曲库的回调 */
  onOpenSongs: () => void;
  ```

  In the function signature, change:
  ```ts
  export function Header({ onOpenSounds, onOpenSongs, onOpenTasks, onOpenStats }: HeaderProps) {
  ```
  to:
  ```ts
  export function Header({ onOpenSounds, onOpenTasks, onOpenStats }: HeaderProps) {
  ```

- [ ] **Step 2: Remove Songs button and unused import**

  Delete the `Music` import from `lucide-react`.

  Delete the Songs button:
  ```tsx
        <Button variant="ghost" size="sm" onClick={onOpenSongs}>
          <Music className="h-4 w-4 mr-1.5" />
          {t('header.songs')}
        </Button>
  ```

- [ ] **Step 3: Commit**

  ```bash
  git add src/components/layout/Header.tsx
  git commit -m "refactor: remove Songs button from Header

  Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
  ```

---

### Task 4: Remove `SongLibrary` from App

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Remove `SongLibrary` import and state**

  Delete:
  ```tsx
  import { SongLibrary } from '@/components/audio/SongLibrary';
  ```

  Delete:
  ```tsx
  const [songsOpen, setSongsOpen] = useState(false);
  ```

- [ ] **Step 2: Remove `onOpenSongs` prop from Header**

  Change:
  ```tsx
      <Header
        onOpenSounds={() => setSoundsOpen(true)}
        onOpenSongs={() => setSongsOpen(true)}
        onOpenTasks={() => setTasksOpen(true)}
        onOpenStats={() => setStatsOpen(true)}
      />
  ```
  to:
  ```tsx
      <Header
        onOpenSounds={() => setSoundsOpen(true)}
        onOpenTasks={() => setTasksOpen(true)}
        onOpenStats={() => setStatsOpen(true)}
      />
  ```

- [ ] **Step 3: Remove `SongLibrary` drawer**

  Delete:
  ```tsx
      {/* 歌曲库抽屉 — 从右侧滑出 */}
      <SongLibrary isOpen={songsOpen} onClose={() => setSongsOpen(false)} />
  ```

- [ ] **Step 4: Commit**

  ```bash
  git add src/App.tsx
  git commit -m "refactor: remove SongLibrary drawer from App

  Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
  ```

---

### Task 5: Delete unused files

**Files:**
- Delete: `src/components/audio/SongLibrary.tsx`
- Delete: `src/data/songs.ts`

- [ ] **Step 1: Delete files**

  ```bash
  git rm src/components/audio/SongLibrary.tsx
  git rm src/data/songs.ts
  ```

- [ ] **Step 2: Verify no remaining imports**

  ```bash
  grep -r "SongLibrary\|from '@/data/songs'\|from \"../data/songs\"" src/ --include="*.ts" --include="*.tsx"
  ```
  Expected: no matches (except possibly in `src/data/songs.ts` itself, which is deleted).

- [ ] **Step 3: Commit**

  ```bash
  git commit -m "chore: delete SongLibrary and songs registry

  Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
  ```

---

### Task 6: Remove unused i18n keys

**Files:**
- Modify: `src/i18n/translations.ts`

- [ ] **Step 1: Remove `header.songs` key**

  Delete:
  ```ts
  'header.songs': { zh: '歌曲', en: 'Songs' },
  ```

- [ ] **Step 2: Remove `audio.song` key**

  Delete:
  ```ts
  'audio.song': { zh: '歌曲', en: 'Song' },
  ```

- [ ] **Step 3: Remove all `songLibrary.*` keys**

  Delete these lines:
  ```ts
  'songLibrary.title': { zh: '歌曲库', en: 'Song Library' },
  'songLibrary.playing': { zh: '播放中', en: 'Playing' },
  'songLibrary.paused': { zh: '已暂停', en: 'Paused' },
  'songLibrary.songCount': { zh: '首歌曲', en: 'songs' },
  'songLibrary.nowPlaying': { zh: '当前播放', en: 'Now Playing' },
  'songLibrary.noSongs': { zh: '还没有歌曲', en: 'No songs yet' },
  'songLibrary.addSongsHint': { zh: '将 mp3 文件放入 public/music/ 目录，然后在 src/data/songs.ts 中注册即可', en: 'Place mp3 files in public/music/ and register them in src/data/songs.ts' },
  'songLibrary.volume': { zh: '音量', en: 'Volume' },
  ```

- [ ] **Step 4: Commit**

  ```bash
  git add src/i18n/translations.ts
  git commit -m "refactor: remove song-related i18n keys

  Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
  ```

---

### Task 7: Final verification

- [ ] **Step 1: Type check**

  ```bash
  npx tsc --noEmit
  ```
  Expected: zero errors.

- [ ] **Step 2: Build**

  ```bash
  npm run build
  ```
  Expected: build succeeds with no errors.

- [ ] **Step 3: Visual check (if dev server available)**

  Open the app in browser and verify:
  - [ ] Bottom bar is ~60px tall, single row
  - [ ] Circular play/pause button is visible and clickable
  - [ ] No song-related UI (progress bar, song name) appears
  - [ ] Sound tags display correctly when sounds are selected
  - [ ] Volume slider works
  - [ ] Dark theme looks correct
  - [ ] Header no longer has "Songs" button

- [ ] **Step 4: Final commit (if any fixes applied)**

  ```bash
  git add -A
  git commit -m "fix: final cleanup after AudioBar redesign

  Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
  ```

---

## Self-Review Checklist

| Spec Requirement | Task |
|---|---|
| Remove `currentSong`, `songVolume` from store | Task 1 |
| Remove song playback effect from AudioBar | Task 2, Step 4 |
| Remove song progress UI from AudioBar | Task 2, Step 5 |
| Compact single-row layout (~60px) | Task 2, Step 6 |
| Circular play/pause button | Task 2, Step 6 |
| Pill-style sound tags | Task 2, Step 6 |
| Volume slider on the right | Task 2, Step 6 |
| Remove Songs button from Header | Task 3 |
| Remove SongLibrary from App | Task 4 |
| Delete SongLibrary component | Task 5 |
| Delete songs registry | Task 5 |
| Clean up i18n keys | Task 6 |
| Dark theme support | Task 2, Step 6 (uses `bg-primary`/`text-primary-foreground` which adapt) |
| Type check + build | Task 7 |

**Placeholder scan:** All steps contain exact code, file paths, and commands. No TBD/TODO/similar.

**Type consistency:** `useAudioStore` interface changes in Task 1 are consumed by `AudioBar` rewrite in Task 2. No mismatched names.
