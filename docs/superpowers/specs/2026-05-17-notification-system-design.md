# Notification System Design

**Date**: 2026-05-17

## Overview

Add browser notification support so users get notified when a timer (pomodoro or break) finishes, even when the tab is in the background.

## Components

### 1. Settings Store (`useSettingsStore`)

New field:

- `notificationsEnabled: boolean` — default `false`, persisted to localStorage

### 2. Hook (`useNotification`)

New file: `src/hooks/useNotification.ts`

Encapsulates:
- `requestPermission()` — calls `Notification.requestPermission()`, returns `true` if granted
- `notify(title, body)` — creates `new Notification(title, { body, icon })` only when enabled and permission is `granted`
- Reads `notificationsEnabled` from settings store

### 3. Trigger Logic (in `App.tsx`)

When countdown reaches 0 and transitions to overtime, fire a notification based on the mode that just ended:

| Mode | Title | Body |
|------|-------|------|
| pomodoro | 番茄完成！ | 休息一下吧 |
| short | 短休结束 | 准备开始下一个番茄 |
| long | 长休结束 | 准备开始新一轮专注 |

i18n keys for all notification strings.

### 4. UI Toggle (`NotificationToggle`)

New file: `src/components/settings/NotificationToggle.tsx`

- Dropdown menu button in Header, next to LanguageSelector/ThemeSelector
- Bell icon (lucide `Bell` / `BellOff`)
- Click toggles `notificationsEnabled`
- On first enable, calls `requestPermission()` — if denied, shows a tip that permission must be granted in browser settings

## Data Flow

```
User toggles notification ON
  → settingsStore.notificationsEnabled = true
  → requestPermission()
  → if granted: permission cached by browser

Timer ends (timeLeft hits 0)
  → tick() sets isOvertime = true
  → notify(modeTitle, modeBody)
  → if enabled + granted: browser notification fires
```

## i18n Keys

- `notification.title`: "通知" / "Notification"
- `notification.enable`: "开启通知" / "Enable Notification"
- `notification.pomodoroTitle`: "番茄完成！" / "Pomodoro Complete!"
- `notification.pomodoroBody`: "休息一下吧" / "Take a break"
- `notification.shortTitle`: "短休结束" / "Short Break Over"
- `notification.shortBody`: "准备开始下一个番茄" / "Ready for the next pomodoro"
- `notification.longTitle`: "长休结束" / "Long Break Over"
- `notification.longBody`: "准备开始新一轮专注" / "Ready for a new focus session"
- `notification.permissionDenied`: "通知权限被拒绝，请在浏览器设置中开启" / "Notifications blocked. Enable them in browser settings."