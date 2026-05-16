# Notification System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add browser notification support so users get notified when a pomodoro or break timer ends.

**Architecture:** New `useNotification` hook wraps the Notification API. A `NotificationToggle` component in the Header lets users enable/disable. When the timer hits zero in `App.tsx`, a notification fires based on the mode that just ended.

**Tech Stack:** React, TypeScript, Zustand, lucide-react, shadcn DropdownMenu

---

### Task 1: Add notificationsEnabled to Settings Store

**Files:**
- Modify: `src/stores/useSettingsStore.ts`

- [ ] **Step 1: Add `notificationsEnabled` field and action**

Add `notificationsEnabled: boolean` to the `SettingsState` interface (after `language`), default `false` in the `persist` initial state, and a `setNotificationsEnabled` action.

```typescript
// In SettingsState interface, after language:
  /** 是否开启浏览器通知 */
  notificationsEnabled: boolean;

  // In actions, after setLanguage:
  setNotificationsEnabled: (enabled: boolean) => void;
```

In the `persist` callback's initial state object, after `language: detectLanguage(),`:

```typescript
      notificationsEnabled: false,
```

In the `set` function's returned actions, after `setLanguage`:

```typescript
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
```

- [ ] **Step 2: Verify the file compiles**

Run: `npx tsc --noEmit src/stores/useSettingsStore.ts`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/stores/useSettingsStore.ts
git commit -m "feat: add notificationsEnabled to settings store"
```

---

### Task 2: Add i18n keys for notifications

**Files:**
- Modify: `src/i18n/translations.ts`

- [ ] **Step 1: Add notification translation keys**

Append to the `translations` object (before the closing `};`):

```typescript
  'notification.title': { zh: '通知', en: 'Notification' },
  'notification.enable': { zh: '开启通知', en: 'Enable Notifications' },
  'notification.pomodoroTitle': { zh: '番茄完成！', en: 'Pomodoro Complete!' },
  'notification.pomodoroBody': { zh: '休息一下吧', en: 'Take a break' },
  'notification.shortTitle': { zh: '短休结束', en: 'Short Break Over' },
  'notification.shortBody': { zh: '准备开始下一个番茄', en: 'Ready for the next pomodoro' },
  'notification.longTitle': { zh: '长休结束', en: 'Long Break Over' },
  'notification.longBody': { zh: '准备开始新一轮专注', en: 'Ready for a new focus session' },
  'notification.permissionDenied': {
    zh: '通知权限被拒绝，请在浏览器设置中开启',
    en: 'Notifications blocked. Enable them in browser settings.',
  },
```

- [ ] **Step 2: Verify TypeScript**

Run: `npx tsc --noEmit src/i18n/translations.ts`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/i18n/translations.ts
git commit -m "feat: add notification i18n keys"
```

---

### Task 3: Create useNotification hook

**Files:**
- Create: `src/hooks/useNotification.ts`

- [ ] **Step 1: Write the hook**

```typescript
import { useCallback } from 'react';
import { useSettingsStore } from '@/stores/useSettingsStore';

export function useNotification() {
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;
    const result = await Notification.requestPermission();
    return result === 'granted';
  }, []);

  const notify = useCallback(
    (title: string, body: string) => {
      if (!notificationsEnabled) return;
      if (!('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;
      new Notification(title, { body, icon: '/pomodoro.svg' });
    },
    [notificationsEnabled],
  );

  return { requestPermission, notify, notificationsEnabled };
}
```

- [ ] **Step 2: Verify TypeScript**

Run: `npx tsc --noEmit src/hooks/useNotification.ts`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useNotification.ts
git commit -m "feat: add useNotification hook"
```

---

### Task 4: Create NotificationToggle component

**Files:**
- Create: `src/components/settings/NotificationToggle.tsx`

- [ ] **Step 1: Write the component**

```typescript
import { useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useNotification } from '@/hooks/useNotification';
import { useI18n } from '@/i18n/useI18n';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export function NotificationToggle() {
  const { t } = useI18n();
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);
  const { requestPermission } = useNotification();
  const [permissionDenied, setPermissionDenied] = useState(false);

  const handleToggle = async () => {
    if (!notificationsEnabled) {
      const granted = await requestPermission();
      if (granted) {
        setNotificationsEnabled(true);
        setPermissionDenied(false);
      } else {
        setPermissionDenied(true);
      }
    } else {
      setNotificationsEnabled(false);
      setPermissionDenied(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1">
          {notificationsEnabled ? (
            <Bell className="h-4 w-4" />
          ) : (
            <BellOff className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">{t('notification.title')}</span>
          <span className="ml-1 text-xs opacity-50">▼</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={4}>
        <DropdownMenuItem onClick={handleToggle}>
          {notificationsEnabled ? (
            <>
              <BellOff className="mr-2 h-4 w-4" />
              {t('notification.enable')} (ON)
            </>
          ) : (
            <>
              <Bell className="mr-2 h-4 w-4" />
              {t('notification.enable')}
            </>
          )}
        </DropdownMenuItem>
        {permissionDenied && (
          <div className="px-2 py-1.5 text-xs text-muted-foreground max-w-48">
            {t('notification.permissionDenied')}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

- [ ] **Step 2: Verify TypeScript**

Run: `npx tsc --noEmit src/components/settings/NotificationToggle.tsx`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/components/settings/NotificationToggle.tsx
git commit -m "feat: add NotificationToggle component"
```

---

### Task 5: Add NotificationToggle to Header

**Files:**
- Modify: `src/components/layout/Header.tsx`

- [ ] **Step 1: Import and render NotificationToggle**

Add import:

```typescript
import { NotificationToggle } from '@/components/settings/NotificationToggle';
```

Add `<NotificationToggle />` inside the right-side `div`, before `<LanguageSelector />`:

```tsx
      <div className="flex items-center gap-1 justify-end">
        <NotificationToggle />
        <LanguageSelector />
        <ThemeSelector />
      </div>
```

- [ ] **Step 2: Verify TypeScript**

Run: `npx tsc --noEmit src/components/layout/Header.tsx`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/components/layout/Header.tsx
git commit -m "feat: add NotificationToggle to Header"
```

---

### Task 6: Trigger notifications in App.tsx on timer end

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Update imports and destructure mode from store**

Update the React import to include `useRef`:

```typescript
import { useState, useEffect, useCallback, useRef } from 'react';
```

Add the new imports:

```typescript
import { useNotification } from '@/hooks/useNotification';
import type { TimerMode } from '@/types';
```

Destructure `mode` from `useTimerStore()` (add `mode` to the existing destructuring):

```typescript
  const {
    mode,
    isRunning,
    isOvertime,
    timeLeft,
    overtimeSeconds,
    setTimeLeft,
    setIsOvertime,
    setOvertimeSeconds,
  } = useTimerStore();
```

Get `notify` from the hook:

```typescript
  const { notify } = useNotification();
```

- [ ] **Step 2: Add notification trigger effect**

After the existing `useEffect` that handles `timeLeft === 0`, add:

```typescript
  // Fire notification when timer enters overtime
  const prevIsOvertimeRef = useRef(isOvertime);
  useEffect(() => {
    if (isOvertime && !prevIsOvertimeRef.current) {
      const messages: Record<TimerMode, { title: string; body: string }> = {
        pomodoro: {
          title: t('notification.pomodoroTitle'),
          body: t('notification.pomodoroBody'),
        },
        short: {
          title: t('notification.shortTitle'),
          body: t('notification.shortBody'),
        },
        long: {
          title: t('notification.longTitle'),
          body: t('notification.longBody'),
        },
      };
      const msg = messages[mode];
      notify(msg.title, msg.body);
    }
    prevIsOvertimeRef.current = isOvertime;
  }, [isOvertime, mode, notify, t]);
```

- [ ] **Step 3: Verify TypeScript for the full file**

Run: `npx tsc --noEmit src/App.tsx`
Expected: no errors

- [ ] **Step 4: Full project type check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx
git commit -m "feat: trigger browser notification on timer end"
```