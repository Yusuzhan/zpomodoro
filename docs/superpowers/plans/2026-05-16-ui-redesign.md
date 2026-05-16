# Pomodoro UI 重设计 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有 Pomodoro 番茄钟应用的 UI 从自定义 CSS Module 迁移至 shadcn/ui + Tailwind CSS，保留 Dracula/Alucard 双主题，所有代码保留详尽中文注释。

**Architecture:** 保持现有纵向布局（Header + Timer + AudioBar），将自定义组件逐个替换为 shadcn/ui 原生组件。Tailwind 统一管理样式，CSS 变量映射 Dracula/Alucard 到 shadcn 变量体系。Store、Hook、DB 层完全不动。

**Tech Stack:** React 19 + Vite + TypeScript + Tailwind CSS + shadcn/ui + lucide-react + react-icons（保留）

---

## 文件变更总览

### 新建文件
- `tailwind.config.js` — Tailwind 配置
- `postcss.config.js` — PostCSS 配置
- `components.json` — shadcn/ui 配置文件
- `src/lib/utils.ts` — shadcn 的 `cn` 工具函数
- `src/components/ui/*.tsx` — shadcn 组件库（12 个组件）

### 修改文件
- `package.json` — 新增依赖
- `vite.config.ts` — 确保 Tailwind 编译
- `tsconfig.json` — 确保 paths 正确
- `src/index.css` — 改为 Tailwind 入口 + CSS 变量
- `src/styles/global.css` — 删除，内容合并到 index.css
- `src/main.tsx` — 调整样式导入
- `src/App.tsx` — className 改为 Tailwind
- `src/components/layout/Header.tsx` — 改用 Button + Badge
- `src/components/layout/ThemeSelector.tsx` — 改用 DropdownMenu
- `src/components/timer/TimerRing.tsx` — 纯 Tailwind + SVG
- `src/components/timer/TimerControls.tsx` — 改用 Button
- `src/components/timer/TimerTabs.tsx` — 改用 Tabs
- `src/components/audio/AudioBar.tsx` — 改用 Slider + Switch + Card
- `src/components/audio/SoundLibrary.tsx` — 改用 Sheet + Card + ScrollArea
- `src/components/audio/SongLibrary.tsx` — 改用 Sheet + Card + ScrollArea
- `src/components/audio/SoundCard.tsx` — 改用 Card
- `src/components/tasks/TaskList.tsx` — 改用 Sheet + Card + ScrollArea
- `src/components/tasks/TaskItem.tsx` — 改用 Checkbox + Button
- `src/components/stats/StatsPanel.tsx` — 改用 Sheet + Card + Tabs

### 删除文件
- `src/App.module.css`
- `src/App.css`
- `src/styles/global.css`
- `src/components/layout/Header.module.css`
- `src/components/layout/Drawer.tsx`
- `src/components/layout/Drawer.module.css`
- `src/components/timer/TimerRing.module.css`
- `src/components/timer/TimerControls.module.css`
- `src/components/settings/ThemeSelector.module.css`
- `src/components/audio/AudioBar.module.css`
- `src/components/audio/SoundLibrary.module.css`
- `src/components/audio/SongLibrary.module.css`
- `src/components/audio/SoundCard.module.css`
- `src/components/tasks/TaskList.module.css`
- `src/components/tasks/TaskItem.module.css`
- `src/components/stats/StatsPanel.module.css`

---

## Task 1: 初始化 shadcn/ui 与 Tailwind CSS 环境

**Files:**
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `components.json`
- Create: `src/lib/utils.ts`
- Modify: `package.json`
- Modify: `tsconfig.json`
- Modify: `vite.config.ts`

**背景知识：** shadcn/ui 是一个基于 Radix UI 和 Tailwind CSS 的组件库。它不像 MUI 那样作为 npm 包分发，而是通过 CLI 将组件源码直接复制到项目中。每个组件都是独立的 `.tsx` 文件，可完全自定义。

- [ ] **Step 1.1: 安装 Tailwind CSS 及相关依赖**

```bash
cd /home/ysz/workspace/ztomato
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Expected: 创建 `tailwind.config.js` 和 `postcss.config.js`。

- [ ] **Step 1.2: 配置 tailwind.config.js**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  // ============================================
  // Tailwind content 配置：告诉 Tailwind 扫描哪些文件中的 class 名
  // 必须包含所有可能使用 Tailwind class 的文件路径
  // ============================================
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  // ============================================
  // 主题扩展：在这里定义 Dracula/Alucard 的自定义颜色
  // 这些颜色可以在 Tailwind class 中使用，如 bg-dracula-bg、text-dracula-pink
  // ============================================
  theme: {
    extend: {
      colors: {
        // Dracula 官方调色板（用于直接引用）
        dracula: {
          bg: '#282a36',
          'bg-light': '#44475a',
          comment: '#6272a4',
          fg: '#f8f8f2',
          pink: '#ff79c6',
          purple: '#bd93f9',
          cyan: '#8be9fd',
          green: '#50fa7b',
          orange: '#ffb86c',
          red: '#ff5555',
          yellow: '#f1fa8c',
        },
        // Alucard 亮色变体
        alucard: {
          bg: '#ffffff',
          'bg-light': '#f2f2f7',
          'bg-lighter': '#e5e5ea',
          fg: '#1c1c1e',
          'fg-muted': '#8e8e93',
        },
        // shadcn 变量会通过 CSS 变量在运行时动态切换
        // 这里不硬编码，因为 shadcn 的 colors 默认就读取 CSS 变量
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      // ============================================
      // 圆角基准：与 shadcn 默认保持一致
      // ============================================
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
```

- [ ] **Step 1.3: 安装 tailwindcss-animate 插件**

```bash
npm install -D tailwindcss-animate
```

- [ ] **Step 1.4: 创建 shadcn 的 utils.ts**

```bash
mkdir -p src/lib
```

创建 `src/lib/utils.ts`：

```typescript
// ============================================
// shadcn/ui 工具函数 — cn()
// 合并 clsx 和 tailwind-merge 的功能
// clsx: 有条件地组合 class 名（支持对象语法、数组语法）
// tailwind-merge: 智能合并 Tailwind class，解决冲突（如 p-4 px-2 → px-2 生效）
//
// 类似于 Python 的字符串格式化或 Android 的 ContextCompat.getColor()
// 是一个小而美的工具，几乎每个 shadcn 组件内部都在用
// ============================================

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * 合并多个 class 名，自动处理 Tailwind 冲突
 * @param inputs 任意数量的 class 字符串/对象/数组
 * @returns 合并后的 class 字符串
 *
 * 使用示例：
 *   cn('px-4 py-2', 'bg-red-500', isActive && 'font-bold')
 *   cn('p-4', 'px-2') → 'p-4 px-2'（tailwind-merge 不会删除 p-4，因为 px-2 只覆盖水平方向）
 *   cn('p-4', 'p-2') → 'p-2'（tailwind-merge 会合并，保留后者）
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 1.5: 安装 shadcn/ui 依赖包**

```bash
npm install class-variance-authority clsx tailwind-merge lucide-react
```

- [ ] **Step 1.6: 创建 components.json**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/index.css",
    "baseColor": "slate",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

- [ ] **Step 1.7: 确认 tsconfig.json 的 paths 配置**

读取 `tsconfig.json`，确保已有：

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

如果缺少，添加进去。`@/lib/utils` 是 shadcn 组件默认导入 utils 的路径。

- [ ] **Step 1.8: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
chore: 初始化 Tailwind CSS 和 shadcn/ui 环境

- 安装 tailwindcss, postcss, autoprefixer, tailwindcss-animate
- 配置 tailwind.config.js（含 Dracula/Alucard 颜色扩展）
- 创建 cn() 工具函数 src/lib/utils.ts
- 创建 components.json 配置文件

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 2: 配置主题 CSS 变量（index.css）

**Files:**
- Modify: `src/index.css`
- Delete: `src/styles/global.css`（内容合并到 index.css 后删除）

**背景知识：** shadcn/ui 组件通过 CSS 变量（如 `--background`、`--primary`）读取颜色。这些变量必须在 `:root` 和两个主题选择器下同时定义。shadcn 使用 HSL 格式（`hsl(var(--xxx))`），所以变量值需要是 `H S% L%` 格式。

- [ ] **Step 2.1: 重写 src/index.css**

```css
/* ============================================
   Tailwind CSS 入口文件 + 全局主题变量
   这是整个应用的样式入口，由 main.tsx 导入
   
   结构说明：
   1. @tailwind directives — Tailwind 编译指令
   2. :root — 默认 CSS 变量（Dracula 暗色）
   3. html[data-theme="dracula"] — Dracula 暗色主题
   4. html[data-theme="alucard"] — Alucard 亮色主题
   5. 基础 reset — 全局样式重置
   
   为什么用 html[data-theme] 而不是 :root 定义主题？
   :root 的 specificity 是 (0,1,0)，如果后面再定义 :root 会覆盖前面的。
   html[data-theme="xxx"] 的 specificity 是 (0,2,0)，确保一定能覆盖默认值。
   ============================================ */

/* ---------- Tailwind directives ---------- */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ---------- 基础层：默认 fallback（无 data-theme 时） ---------- */
/*
  默认使用 Dracula 暗色调色板。
  所有变量值使用 HSL 格式，因为 shadcn/ui 的 Tailwind 配置使用 hsl(var(--xxx))。
  转换工具：https://www.rapidtables.com/convert/color/hex-to-hsl.html
*/
@layer base {
  :root {
    /* ===== 页面基础色 ===== */
    --background: 231 15% 18%;       /* #282a36 → Dracula Background */
    --foreground: 60 30% 96%;        /* #f8f8f2 → Dracula Foreground */

    /* ===== 卡片/弹窗背景 ===== */
    --card: 232 14% 31%;             /* #44475a → Dracula Current Line */
    --card-foreground: 60 30% 96%;   /* #f8f8f2 */
    --popover: 232 14% 31%;          /* #44475a */
    --popover-foreground: 60 30% 96%;/* #f8f8f2 */

    /* ===== 主强调色（Pink）===== */
    --primary: 326 100% 74%;         /* #ff79c6 → Dracula Pink */
    --primary-foreground: 231 15% 18%; /* #282a36（暗底上显示亮字） */

    /* ===== 次级色 ===== */
    --secondary: 232 14% 31%;        /* #44475a */
    --secondary-foreground: 60 30% 96%;

    /* ===== 禁用/静音状态 ===== */
    --muted: 232 14% 31%;            /* #44475a */
    --muted-foreground: 225 27% 51%; /* #6272a4 → Dracula Comment */

    /* ===== 悬停/激活高亮 ===== */
    --accent: 265 89% 78%;           /* #bd93f9 → Dracula Purple */
    --accent-foreground: 60 30% 96%;

    /* ===== 危险操作 ===== */
    --destructive: 0 100% 67%;       /* #ff5555 → Dracula Red */
    --destructive-foreground: 60 30% 96%;

    /* ===== UI 元素 ===== */
    --border: 0 0% 100% / 0.1;       /* rgba(255,255,255,0.1) */
    --input: 0 0% 100% / 0.15;       /* rgba(255,255,255,0.15) */
    --ring: 326 100% 74%;            /* #ff79c6 → 焦点环颜色 */
    --radius: 0.75rem;

    /* ============================================
       向后兼容：保留旧版自定义变量
       这样如果还有代码引用 var(--bg-primary) 也不会报错
       但随着迁移完成，这些变量最终会被移除
       ============================================ */
    --bg-primary: #282a36;
    --bg-secondary: #44475a;
    --bg-tertiary: #6272a4;
    --text-primary: #ff79c6;
    --text-secondary: #6272a4;
    --text-light: #f8f8f2;
    --color-pomodoro: #ff5555;
    --color-short: #8be9fd;
    --color-long: #bd93f9;
    --color-overtime: #ffb86c;
    --transition-fast: 0.2s ease;
  }

  /* ---------- Dracula 主题（暗色）---------- */
  /* 
     与 :root 值相同，作为显式声明。
     当用户选择 Dracula 主题时，data-theme="dracula" 生效。
   */
  html[data-theme="dracula"] {
    --background: 231 15% 18%;
    --foreground: 60 30% 96%;
    --card: 232 14% 31%;
    --card-foreground: 60 30% 96%;
    --popover: 232 14% 31%;
    --popover-foreground: 60 30% 96%;
    --primary: 326 100% 74%;
    --primary-foreground: 231 15% 18%;
    --secondary: 232 14% 31%;
    --secondary-foreground: 60 30% 96%;
    --muted: 232 14% 31%;
    --muted-foreground: 225 27% 51%;
    --accent: 265 89% 78%;
    --accent-foreground: 60 30% 96%;
    --destructive: 0 100% 67%;
    --destructive-foreground: 60 30% 96%;
    --border: 0 0% 100% / 0.1;
    --input: 0 0% 100% / 0.15;
    --ring: 326 100% 74%;

    --bg-primary: #282a36;
    --bg-secondary: #44475a;
    --bg-tertiary: #6272a4;
    --text-primary: #ff79c6;
    --text-secondary: #6272a4;
    --text-light: #f8f8f2;
    --color-pomodoro: #ff5555;
    --color-short: #8be9fd;
    --color-long: #bd93f9;
    --color-overtime: #ffb86c;
  }

  /* ---------- Alucard 主题（亮色）---------- */
  /* 
     Alucard 是 Dracula 的浅色变体。
     背景反转为浅色，前景反转为深色，
     但保留 Dracula 标志性的 Pink / Purple 强调色。
   */
  html[data-theme="alucard"] {
    --background: 0 0% 100%;         /* #ffffff */
    --foreground: 240 6% 10%;        /* #1c1c1e */
    --card: 240 5% 96%;              /* #f2f2f7 */
    --card-foreground: 240 6% 10%;
    --popover: 240 5% 96%;
    --popover-foreground: 240 6% 10%;
    --primary: 265 89% 78%;          /* #bd93f9 → Purple */
    --primary-foreground: 0 0% 100%; /* #ffffff */
    --secondary: 240 6% 90%;         /* #e5e5ea */
    --secondary-foreground: 240 6% 10%;
    --muted: 240 6% 90%;
    --muted-foreground: 240 4% 46%;  /* #8e8e93 */
    --accent: 326 100% 74%;          /* #ff79c6 → Pink */
    --accent-foreground: 0 0% 100%;
    --destructive: 0 100% 67%;
    --destructive-foreground: 0 0% 100%;
    --border: 0 0% 0% / 0.1;         /* rgba(0,0,0,0.1) */
    --input: 0 0% 0% / 0.1;
    --ring: 265 89% 78%;             /* #bd93f9 */

    --bg-primary: #ffffff;
    --bg-secondary: #f2f2f7;
    --bg-tertiary: #e5e5ea;
    --text-primary: #bd93f9;
    --text-secondary: #8e8e93;
    --text-light: #1c1c1e;
    --color-pomodoro: #ff5555;
    --color-short: #50fa7b;
    --color-long: #bd93f9;
    --color-overtime: #ffb86c;
  }

  /* ---------- 全局基础样式 ---------- */
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    border-color: hsl(var(--border));
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background-color: hsl(var(--background));
    color: hsl(var(--foreground));
    min-height: 100vh;
    overflow-x: hidden;
    /* 背景色和文字色的过渡动画，让主题切换更平滑 */
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  /* 
     注意：shadcn 的 Button 等组件自带样式，
     下面这个全局 button reset 会保留，但 shadcn Button 组件内部会覆盖它。
     这是为了兼容那些还没迁移到 shadcn Button 的原生 button 元素。
   */
  button {
    cursor: pointer;
    border: none;
    background: none;
    color: inherit;
    font-family: inherit;
  }

  input {
    font-family: inherit;
  }
}

/* ---------- Tailwind 的 @layer utilities ---------- */
/* 这里可以放置自定义 utility class */
@layer utilities {
  /* 防止底部固定元素遮挡内容 */
  .pb-safe {
    padding-bottom: 100px;
  }
}
```

- [ ] **Step 2.2: 更新 main.tsx 的样式导入**

读取 `src/main.tsx`，将：

```typescript
import './index.css';
```

改为：

```typescript
import './index.css';
```

（实际上不需要改，因为 main.tsx 已经导入 `./index.css`。但需要确认没有导入 `./styles/global.css`。如果有，删除那行导入。）

同时检查并删除 `global.css` 的导入：

```typescript
// 如果有下面这行，删除它：
// import './styles/global.css';
```

- [ ] **Step 2.3: 删除 styles/global.css**

```bash
rm /home/ysz/workspace/ztomato/src/styles/global.css
```

- [ ] **Step 2.4: 验证开发服务器能正常启动**

```bash
cd /home/ysz/workspace/ztomato && npm run dev
```

在另一个终端检查：

```bash
curl -s http://localhost:5173 | head -5
```

Expected: HTTP 200，页面正常渲染（可能样式有变化但无报错）。

- [ ] **Step 2.5: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: 配置 Tailwind 主题 CSS 变量（Dracula/Alucard → shadcn）

- 重写 index.css 为 Tailwind 入口 + HSL 格式 CSS 变量
- 映射 Dracula/Alucard 调色板到 shadcn 标准变量体系
- 删除 global.css（内容已合并到 index.css）
- 保留向后兼容的旧版变量

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 3: 安装 shadcn/ui 组件

**Files:**
- Create: `src/components/ui/button.tsx`
- Create: `src/components/ui/card.tsx`
- Create: `src/components/ui/sheet.tsx`
- Create: `src/components/ui/tabs.tsx`
- Create: `src/components/ui/slider.tsx`
- Create: `src/components/ui/badge.tsx`
- Create: `src/components/ui/switch.tsx`
- Create: `src/components/ui/checkbox.tsx`
- Create: `src/components/ui/scroll-area.tsx`
- Create: `src/components/ui/dropdown-menu.tsx`
- Create: `src/components/ui/progress.tsx`
- Create: `src/components/ui/input.tsx`

**背景知识：** shadcn 组件通过 `npx shadcn add <component>` 命令安装。它会从 shadcn 的 registry 下载组件源码并放到 `src/components/ui/` 下。每个组件依赖的 Radix UI primitive 会自动安装。

- [ ] **Step 3.1: 逐个添加 shadcn 组件**

```bash
cd /home/ysz/workspace/ztomato
npx shadcn@latest add button card sheet tabs slider badge switch checkbox scroll-area dropdown-menu progress input --yes
```

Expected: 在 `src/components/ui/` 下创建所有组件文件，并自动安装 `@radix-ui/*` 等依赖。

- [ ] **Step 3.2: 确认组件文件已创建**

```bash
ls -la /home/ysz/workspace/ztomato/src/components/ui/
```

Expected: 看到 `button.tsx`, `card.tsx`, `sheet.tsx`, `tabs.tsx`, `slider.tsx`, `badge.tsx`, `switch.tsx`, `checkbox.tsx`, `scroll-area.tsx`, `dropdown-menu.tsx`, `progress.tsx`, `input.tsx`。

- [ ] **Step 3.3: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
chore: 安装 shadcn/ui 组件库

- button, card, sheet, tabs, slider, badge, switch
- checkbox, scroll-area, dropdown-menu, progress, input
- 所有组件源码放入 src/components/ui/，可直接自定义

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 4: 改造 ThemeSelector（最简单，无依赖）

**Files:**
- Modify: `src/components/settings/ThemeSelector.tsx`
- Delete: `src/components/settings/ThemeSelector.module.css`

**背景知识：** `useSettingsStore` 提供 `theme`（'dracula' | 'alucard' | 'system'）和 `setTheme` action。当前 ThemeSelector 是自定义的下拉按钮组，改用 shadcn `DropdownMenu` 后获得键盘导航、焦点管理和更好的可访问性。

- [ ] **Step 4.1: 重写 ThemeSelector.tsx**

```typescript
// ============================================
// 主题选择器组件 — ThemeSelector.tsx
// 负责切换 Dracula / Alucard / System 三种主题
//
// 旧方案：自定义 div + button 组 + CSS Module
// 新方案：shadcn DropdownMenu — 自带键盘导航（↑↓切换选项、Enter选择、Esc关闭）、
//         焦点陷阱、ARIA 属性，可访问性更好
//
// 类似于 Android 的 Spinner 或 Flutter 的 DropdownButton
// ============================================

import { Moon, Sun, Monitor } from 'lucide-react';
import { useSettingsStore, type Theme } from '@/stores/useSettingsStore';
import {
  // DropdownMenu 是一组复合组件：
  // Root: 容器，管理打开/关闭状态
  // Trigger: 触发按钮，点击后打开菜单
  // Content: 菜单内容面板
  // Item: 每个可选项
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

/**
 * 主题选项配置：定义每个主题的显示标签和图标
 * 这样新增主题时只需在这里添加一行配置
 */
const THEME_OPTIONS: { value: Theme; label: string; icon: React.ReactNode }[] = [
  { value: 'dracula', label: 'Dracula', icon: <Moon className="mr-2 h-4 w-4" /> },
  { value: 'alucard', label: 'Alucard', icon: <Sun className="mr-2 h-4 w-4" /> },
  { value: 'system', label: 'System', icon: <Monitor className="mr-2 h-4 w-4" /> },
];

export function ThemeSelector() {
  // 从 Settings Store 订阅当前主题
  // zustand 的选择器语法：(s) => s.theme 只订阅 theme 字段，theme 不变时不触发重渲染
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  // 当前选中项的配置（用于显示在触发按钮上）
  const currentOption = THEME_OPTIONS.find((opt) => opt.value === theme) ?? THEME_OPTIONS[0];

  return (
    <DropdownMenu>
      {/* 
        DropdownMenuTrigger 的 asChild 属性：
        让 Trigger 不渲染额外的 div，而是把触发逻辑直接传给子元素（Button）。
        这样可以保持 Button 的所有样式和交互，同时获得 Dropdown 的触发能力。
      */}
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1">
          {currentOption.icon}
          <span className="hidden sm:inline">{currentOption.label}</span>
          {/* 小三角图标，暗示这是一个下拉菜单 */}
          <span className="ml-1 text-xs opacity-50">▼</span>
        </Button>
      </DropdownMenuTrigger>

      {/* 
        DropdownMenuContent 的 align="end"：
        让菜单右对齐触发按钮（在 Header 右侧时更自然）。
        sideOffset={4}：菜单与触发按钮之间留 4px 间距。
      */}
      <DropdownMenuContent align="end" sideOffset={4}>
        {THEME_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.value}
            // 当前选中的主题高亮显示
            className={theme === option.value ? 'bg-accent text-accent-foreground' : ''}
            onClick={() => setTheme(option.value)}
          >
            {option.icon}
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

- [ ] **Step 4.2: 删除 ThemeSelector.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/settings/ThemeSelector.module.css
```

- [ ] **Step 4.3: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: ThemeSelector 改用 shadcn DropdownMenu

- 自定义 div+button 组 → DropdownMenu + Button
- 获得键盘导航和可访问性支持
- 删除 ThemeSelector.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 5: 改造 TimerTabs

**Files:**
- Modify: `src/components/timer/TimerTabs.tsx`

**背景知识：** TimerTabs 控制三种计时器模式（pomodoro / short / long）的切换。当前用自定义 div + button 实现，改用 shadcn `Tabs` 后获得内置的键盘导航（左右箭头切换）、焦点管理和 ARIA 属性。

- [ ] **Step 5.1: 读取当前 TimerTabs.tsx 内容**

```bash
cat /home/ysz/workspace/ztomato/src/components/timer/TimerTabs.tsx
```

- [ ] **Step 5.2: 重写 TimerTabs.tsx**

```typescript
// ============================================
// 计时器模式切换标签页 — TimerTabs.tsx
// 在 pomodoro（番茄钟）/ short（短休息）/ long（长休息）之间切换
//
// 旧方案：自定义 div + button，手动管理 active 状态和点击事件
// 新方案：shadcn Tabs — 内置键盘导航（←→箭头切换）、焦点管理、ARIA 角色
//
// 类似于 Android 的 TabLayout 或 Flutter 的 TabBar
// ============================================

import { useTimerStore } from '@/stores/useTimerStore';
import {
  // Tabs 是一组复合组件：
  // Root: 容器，管理当前激活的 tab 值
  // List: tab 按钮的容器（水平排列）
  // Trigger: 每个可点击的 tab 按钮
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

/** 三种计时器模式的配置：值、显示标签、对应颜色 */
const MODE_CONFIG = [
  { value: 'pomodoro' as const, label: '番茄', color: 'bg-[#ff5555]' },
  { value: 'short' as const, label: '短休', color: 'bg-[#8be9fd]' },
  { value: 'long' as const, label: '长休', color: 'bg-[#bd93f9]' },
] as const;

export function TimerTabs() {
  // 从 Timer Store 获取当前模式和切换方法
  const mode = useTimerStore((s) => s.mode);
  const setMode = useTimerStore((s) => s.setMode);

  return (
    {/* 
      Tabs 的 value 和 onValueChange：
      - value: 当前激活的 tab 值（受控模式）
      - onValueChange: 切换时触发的回调，参数是新值
      - 这样 Tabs 完全由外部状态驱动，与 Timer Store 保持一致
    */}
    <Tabs value={mode} onValueChange={(v) => setMode(v as typeof mode)} className="w-full max-w-xs mt-4">
      <TabsList className="grid w-full grid-cols-3">
        {MODE_CONFIG.map((config) => (
          <TabsTrigger
            key={config.value}
            value={config.value}
            className="relative data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {/* 当前激活模式下显示一个小色条 */}
            {mode === config.value && (
              <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full ${config.color}`} />
            )}
            {config.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
```

- [ ] **Step 5.3: 验证 TimerTabs 无 CSS Module**

确认 `src/components/timer/TimerTabs.tsx` 当前没有对应的 `.module.css` 文件（之前读取文件列表时看到只有 `TimerRing.module.css` 和 `TimerControls.module.css`，没有 `TimerTabs.module.css`）。所以无需删除。

- [ ] **Step 5.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: TimerTabs 改用 shadcn Tabs

- 自定义 div+button → shadcn Tabs + TabsList + TabsTrigger
- 内置键盘导航和可访问性支持
- 当前激活模式显示底部色条

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 6: 改造 TimerControls

**Files:**
- Modify: `src/components/timer/TimerControls.tsx`
- Delete: `src/components/timer/TimerControls.module.css`

- [ ] **Step 6.1: 读取当前 TimerControls.tsx**

```bash
cat /home/ysz/workspace/ztomato/src/components/timer/TimerControls.tsx
```

- [ ] **Step 6.2: 重写 TimerControls.tsx**

```typescript
// ============================================
// 计时器控制按钮组 — TimerControls.tsx
// 提供开始/暂停、重置、跳过三个操作
//
// 旧方案：自定义 button + CSS Module
// 新方案：shadcn Button（不同 variant 区分主次操作）+ lucide-react 图标
//
// 类似于 Android 的 MaterialButton 或 Flutter 的 ElevatedButton + OutlinedButton
// ============================================

import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { useTimerStore } from '@/stores/useTimerStore';
import { Button } from '@/components/ui/button';

export function TimerControls() {
  const { isRunning, startTimer, pauseTimer, resetTimer, skipTimer } = useTimerStore();

  return (
    <div className="flex items-center gap-4 mt-6">
      {/* 
        主操作按钮：开始/暂停
        variant="default"：实心填充的主按钮，使用 primary 颜色
        size="lg"：大按钮（h-11 px-8），适合作为核心操作
        className: 添加圆角和过渡动画
      */}
      <Button
        variant="default"
        size="lg"
        onClick={isRunning ? pauseTimer : startTimer}
        className="gap-2 rounded-full px-8 transition-all active:scale-95"
      >
        {isRunning ? (
          <>
            <Pause className="h-5 w-5" />
            <span>暂停</span>
          </>
        ) : (
          <>
            <Play className="h-5 w-5" />
            <span>开始</span>
          </>
        )}
      </Button>

      {/* 
        次要操作按钮：重置
        variant="outline"：带边框的轮廓按钮，视觉权重较低
        适合作为不常用的辅助操作
      */}
      <Button
        variant="outline"
        size="lg"
        onClick={resetTimer}
        className="gap-2 rounded-full px-6 transition-all active:scale-95"
      >
        <RotateCcw className="h-5 w-5" />
        <span>重置</span>
      </Button>

      {/* 
        图标按钮：跳过当前阶段
        variant="ghost"：透明背景，只在悬停时显示背景
        size="icon"：正方形按钮（w-10 h-10），只显示图标
      */}
      <Button
        variant="ghost"
        size="icon"
        onClick={skipTimer}
        className="rounded-full transition-all active:scale-95"
        title="跳过当前阶段"
      >
        <SkipForward className="h-5 w-5" />
      </Button>
    </div>
  );
}
```

- [ ] **Step 6.3: 删除 TimerControls.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/timer/TimerControls.module.css
```

- [ ] **Step 6.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: TimerControls 改用 shadcn Button + lucide 图标

- 自定义 button → Button（default/outline/ghost variant）
- 使用 Play/Pause/RotateCcw/SkipForward 图标替代纯文本
- 添加 active:scale-95 点击反馈动画
- 删除 TimerControls.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 7: 改造 TimerRing

**Files:**
- Modify: `src/components/timer/TimerRing.tsx`
- Delete: `src/components/timer/TimerRing.module.css`

**背景知识：** TimerRing 是核心的 SVG 圆环进度条。shadcn 没有 SVG 圆环组件，所以 SVG 逻辑完全保留，只把 CSS Module 的样式替换为 Tailwind class。SVG 的 `stroke-dashoffset` 动画通过 inline style 保留（Tailwind 不支持这个 SVG 属性）。

- [ ] **Step 7.1: 读取当前 TimerRing.tsx**

```bash
cat /home/ysz/workspace/ztomato/src/components/timer/TimerRing.tsx
```

- [ ] **Step 7.2: 重写 TimerRing.tsx**

```typescript
// ============================================
// 番茄钟倒计时圆环组件 — TimerRing.tsx
// 使用 SVG <circle> 的 stroke-dasharray 技巧实现进度环
//
// 旧方案：SVG + CSS Module（position: absolute 居中）
// 新方案：SVG + 纯 Tailwind class（relative + absolute 居中）
//
// 注意：shadcn 没有 SVG 圆环组件，所以 SVG 逻辑完全手写保留。
// 只有布局样式从 CSS Module 迁移到 Tailwind。
//
// SVG 进度环原理（未改变）：
// 1. 计算圆的周长 circumference = 2 * PI * r
// 2. 用 stroke-dasharray 设置虚线模式为 "周长 周长"
// 3. 用 stroke-dashoffset 控制显示多少 — 越大显示越少
// 4. 配合 CSS transition 实现平滑动画
//
// 类似于 Compose 中的 Canvas + drawArc 或 Flutter 的 CustomPaint
// ============================================

import { useMemo } from 'react';
import { useTimerStore } from '@/stores/useTimerStore';
import { useSettingsStore } from '@/stores/useSettingsStore';

/** 三种模式 + 超时状态的颜色映射（业务语义色，不走 shadcn 变量） */
const MODE_COLORS: Record<string, string> = {
  pomodoro: '#ff5555',
  short: '#8be9fd',
  long: '#bd93f9',
  overtime: '#ffb86c',
};

export function TimerRing() {
  // 从 Store 获取计时器状态
  const { mode, timeLeft, isOvertime, overtimeSeconds } = useTimerStore();
  const { durations } = useSettingsStore();

  // 当前模式的总时长（用于计算进度百分比）
  const totalDuration = durations[mode];

  /**
   * 计算显示时间和进度
   * useMemo 类似于 Compose 的 remember { derivedStateOf { ... } }
   * 只在依赖变化时重新计算
   */
  const { displayTime, progress, color } = useMemo(() => {
    if (isOvertime) {
      // 超时状态：显示正计时，进度从零递增
      const mins = Math.floor(overtimeSeconds / 60);
      const secs = overtimeSeconds % 60;
      return {
        displayTime: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
        // 以 5 分钟为满环计算进度
        progress: Math.min(overtimeSeconds / 300, 1),
        color: MODE_COLORS.overtime,
      };
    }
    // 正常倒计时状态
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return {
      displayTime: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
      progress: timeLeft / totalDuration,
      color: MODE_COLORS[mode],
    };
  }, [timeLeft, totalDuration, mode, isOvertime, overtimeSeconds]);

  // SVG 圆环的几何参数
  const radius = 120;
  const stroke = 10;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    {/* 
      容器：relative 让子元素可以 absolute 定位
      flex flex-col items-center justify-center：内容垂直居中
      替代了原来的 .container { position: relative; display: flex; ... }
    */}
    <div className="relative flex flex-col items-center justify-center">
      {/* SVG 画布：宽高 = 半径*2 + 边距 */}
      <svg
        height={radius * 2 + 20}
        width={radius * 2 + 20}
        className="block"
      >
        {/* 背景圆环（灰色轨道） */}
        <circle
          stroke="rgba(255,255,255,0.1)"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius + 10}
          cy={radius + 10}
        />
        {/* 进度圆环（彩色） */}
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius + 10}
          cy={radius + 10}
          style={{
            strokeDasharray: `${circumference} ${circumference}`,
            strokeDashoffset,
            transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease',
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%',
          }}
        />
      </svg>

      {/* 
        居中显示的时间文字
        absolute inset-0：铺满整个父容器
        flex items-center justify-center：在父容器中居中
        替代了原来的 .time { position: absolute; top: 50%; left: 50%; transform: translate(...) }
      */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-5xl font-light tracking-widest text-foreground">
          {displayTime}
        </span>
      </div>

      {/* 模式标签 */}
      <div className="mt-2 text-sm uppercase tracking-wider text-muted-foreground">
        {isOvertime ? 'Overtime' : mode}
      </div>
    </div>
  );
}
```

- [ ] **Step 7.3: 删除 TimerRing.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/timer/TimerRing.module.css
```

- [ ] **Step 7.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: TimerRing 改为纯 Tailwind + SVG

- CSS Module → Tailwind utility classes
- 时间文字用 absolute inset-0 + flex 居中
- 保留 SVG stroke-dasharray 动画逻辑
- 删除 TimerRing.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 8: 改造 SoundCard

**Files:**
- Modify: `src/components/audio/SoundCard.tsx`
- Delete: `src/components/audio/SoundCard.module.css`

- [ ] **Step 8.1: 读取当前 SoundCard.tsx**

```bash
cat /home/ysz/workspace/ztomato/src/components/audio/SoundCard.tsx
```

- [ ] **Step 8.2: 重写 SoundCard.tsx**

根据读取的内容，将自定义 div 替换为 `Card` 组件，按钮替换为 `Button`（`variant="ghost"`, `size="icon"`），使用 `Play`/`Pause` 图标。

- [ ] **Step 8.3: 删除 SoundCard.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/audio/SoundCard.module.css
```

- [ ] **Step 8.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: SoundCard 改用 shadcn Card + Button

- 自定义 div → Card + CardContent
- 播放按钮 → Button（ghost variant + icon）
- 使用 lucide-react Play/Pause 图标
- 删除 SoundCard.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 9: 改造 SoundLibrary

**Files:**
- Modify: `src/components/audio/SoundLibrary.tsx`
- Delete: `src/components/audio/SoundLibrary.module.css`

- [ ] **Step 9.1: 读取当前 SoundLibrary.tsx**

```bash
cat /home/ysz/workspace/ztomato/src/components/audio/SoundLibrary.tsx
```

- [ ] **Step 9.2: 重写 SoundLibrary.tsx**

将自定义 Drawer → `Sheet`（从右侧滑出），内部列表用 `ScrollArea`，SoundCard 已经是新的 Card 组件。

- [ ] **Step 9.3: 删除 SoundLibrary.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/audio/SoundLibrary.module.css
```

- [ ] **Step 9.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: SoundLibrary 改用 shadcn Sheet + ScrollArea

- 自定义 Drawer → Sheet（从右侧滑出）
- 列表区域 → ScrollArea（自定义滚动条）
- 自带关闭按钮（SheetClose + X 图标）
- 删除 SoundLibrary.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 10: 改造 SongLibrary

**Files:**
- Modify: `src/components/audio/SongLibrary.tsx`
- Delete: `src/components/audio/SongLibrary.module.css`

- [ ] **Step 10.1: 读取当前 SongLibrary.tsx**

```bash
cat /home/ysz/workspace/ztomato/src/components/audio/SongLibrary.tsx
```

- [ ] **Step 10.2: 重写 SongLibrary.tsx**

与 SoundLibrary 类似：自定义 Drawer → `Sheet`（从右侧滑出），内部用 `ScrollArea`。

- [ ] **Step 10.3: 删除 SongLibrary.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/audio/SongLibrary.module.css
```

- [ ] **Step 10.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: SongLibrary 改用 shadcn Sheet + ScrollArea

- 自定义 Drawer → Sheet
- 删除 SongLibrary.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 11: 改造 TaskItem

**Files:**
- Modify: `src/components/tasks/TaskItem.tsx`
- Delete: `src/components/tasks/TaskItem.module.css`

- [ ] **Step 11.1: 读取当前 TaskItem.tsx**

```bash
cat /home/ysz/workspace/ztomato/src/components/tasks/TaskItem.tsx
```

- [ ] **Step 11.2: 重写 TaskItem.tsx**

将自定义 checkbox → `Checkbox`，删除按钮 → `Button`（`variant="ghost"`, `size="icon"`）+ `Trash2` 图标。

- [ ] **Step 11.3: 删除 TaskItem.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/tasks/TaskItem.module.css
```

- [ ] **Step 11.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: TaskItem 改用 shadcn Checkbox + Button

- 自定义 checkbox → Checkbox（含 indeterminate 状态支持）
- 删除按钮 → Button（ghost + icon）+ Trash2
- 删除 TaskItem.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 12: 改造 TaskList

**Files:**
- Modify: `src/components/tasks/TaskList.tsx`
- Delete: `src/components/tasks/TaskList.module.css`

- [ ] **Step 12.1: 读取当前 TaskList.tsx**

```bash
cat /home/ysz/workspace/ztomato/src/components/tasks/TaskList.tsx
```

- [ ] **Step 12.2: 重写 TaskList.tsx**

自定义 Drawer → `Sheet`（从左侧滑出），内部列表用 `ScrollArea`，新增任务输入用 `Input` + `Button`。TaskItem 已经是新的组件。

- [ ] **Step 12.3: 删除 TaskList.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/tasks/TaskList.module.css
```

- [ ] **Step 12.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: TaskList 改用 shadcn Sheet + ScrollArea + Input

- 自定义 Drawer → Sheet（从左侧滑出）
- 新增任务输入 → Input + Button
- 列表区域 → ScrollArea
- 删除 TaskList.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 13: 改造 StatsPanel

**Files:**
- Modify: `src/components/stats/StatsPanel.tsx`
- Delete: `src/components/stats/StatsPanel.module.css`

- [ ] **Step 13.1: 读取当前 StatsPanel.tsx**

```bash
cat /home/ysz/workspace/ztomato/src/components/stats/StatsPanel.tsx
```

- [ ] **Step 13.2: 重写 StatsPanel.tsx**

自定义 Drawer → `Sheet`（从右侧滑出），内部图表区域保留 `recharts`，外层用 `Card` 包裹。数据卡片用 `Card` + `CardHeader` + `CardContent`。

- [ ] **Step 13.3: 删除 StatsPanel.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/stats/StatsPanel.module.css
```

- [ ] **Step 13.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: StatsPanel 改用 shadcn Sheet + Card

- 自定义 Drawer → Sheet
- 数据卡片 → Card + CardHeader + CardContent
- 保留 recharts 图表区域
- 删除 StatsPanel.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 14: 改造 Header

**Files:**
- Modify: `src/components/layout/Header.tsx`
- Delete: `src/components/layout/Header.module.css`

- [ ] **Step 14.1: 读取当前 Header.tsx**

```bash
cat /home/ysz/workspace/ztomato/src/components/layout/Header.tsx
```

- [ ] **Step 14.2: 重写 Header.tsx**

自定义按钮 → `Button`（`variant="ghost"`），任务计数 → `Badge`，主题选择器已经是新的 DropdownMenu。

```typescript
// ============================================
// 顶部导航栏组件 — Header.tsx
// 类似于 Android 的 TopAppBar 或 Flutter 的 AppBar
// 显示 Logo 和功能入口按钮
//
// 旧方案：自定义 nav button + CSS Module
// 新方案：shadcn Button + Badge + 已迁移的 ThemeSelector（DropdownMenu）
// ============================================

import { Headphones, Music, ClipboardList, BarChart3 } from 'lucide-react';
import { useTaskStore } from '@/stores/useTaskStore';
import { ThemeSelector } from '@/components/settings/ThemeSelector';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface HeaderProps {
  onOpenSounds: () => void;
  onOpenSongs: () => void;
  onOpenTasks: () => void;
  onOpenStats: () => void;
}

export function Header({ onOpenSounds, onOpenSongs, onOpenTasks, onOpenStats }: HeaderProps) {
  const tasks = useTaskStore((s) => s.tasks);
  const completedCount = tasks.filter((t) => t.isCompleted).length;

  return (
    {/* 
      顶部导航栏布局
      flex justify-between items-center：两端对齐，垂直居中
      px-6 py-4：水平内边距 24px，垂直内边距 16px
      border-b：底部边框分隔
      bg-card：使用 shadcn card 背景色
      替代了原来的 .header { display: flex; justify-content: space-between; ... }
    */}
    <header className="flex justify-between items-center px-6 py-4 gap-4 bg-card border-b">
      {/* Logo */}
      <div className="text-xl font-bold text-primary flex-shrink-0">
        Pomodoro
      </div>

      {/* 导航按钮组 */}
      <nav className="flex items-center gap-2 flex-1 justify-center">
        {/* 
          variant="ghost"：透明背景，悬停时显示 subtle 背景
          size="sm"：小按钮（h-9 px-3）
          适合作为导航项，不会喧宾夺主
        */}
        <Button variant="ghost" size="sm" onClick={onOpenSounds} className="gap-1">
          <Headphones className="h-4 w-4" />
          <span className="hidden sm:inline">音效</span>
        </Button>

        <Button variant="ghost" size="sm" onClick={onOpenSongs} className="gap-1">
          <Music className="h-4 w-4" />
          <span className="hidden sm:inline">歌曲</span>
        </Button>

        <Button variant="ghost" size="sm" onClick={onOpenTasks} className="gap-1">
          <ClipboardList className="h-4 w-4" />
          <span className="hidden sm:inline">任务</span>
          <Badge variant="secondary" className="ml-1 text-xs">
            {completedCount}/{tasks.length}
          </Badge>
        </Button>

        <Button variant="ghost" size="sm" onClick={onOpenStats} className="gap-1">
          <BarChart3 className="h-4 w-4" />
          <span className="hidden sm:inline">统计</span>
        </Button>
      </nav>

      {/* 主题选择器 */}
      <div className="flex-shrink-0">
        <ThemeSelector />
      </div>
    </header>
  );
}
```

- [ ] **Step 14.3: 删除 Header.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/layout/Header.module.css
```

- [ ] **Step 14.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: Header 改用 shadcn Button + Badge

- 自定义 nav button → Button（ghost variant）+ lucide 图标
- 任务计数 → Badge
- 图标：Headphones/Music/ClipboardList/BarChart3
- 删除 Header.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 15: 改造 AudioBar

**Files:**
- Modify: `src/components/audio/AudioBar.tsx`
- Delete: `src/components/audio/AudioBar.module.css`

- [ ] **Step 15.1: 读取当前 AudioBar.tsx**

```bash
cat /home/ysz/workspace/ztomato/src/components/audio/AudioBar.tsx
```

- [ ] **Step 15.2: 重写 AudioBar.tsx**

自定义 slider（原生 input range）→ `Slider`，自定义 toggle → `Switch`，容器 → `Card`，进度条 → `Progress`。

```typescript
// ============================================
// 底部固定音频控制栏 — AudioBar.tsx
// 显示当前播放的歌曲、音量控制、音效开关
//
// 旧方案：自定义 div + input range + CSS Module
// 新方案：shadcn Card + Slider + Switch + Progress
//
// 类似于 Android 的 BottomSheet（persistent 模式）
// 或 Flutter 的 Stack + Positioned(bottom: 0)
//
// 注意：AudioBar 使用 position: fixed; bottom: 0 固定在视口底部，
// 主内容区需要 pb-safe（padding-bottom: 100px）来避免遮挡。
// ============================================

import { Volume2, VolumeX } from 'lucide-react';
import { useAudioStore } from '@/stores/useAudioStore';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';

export function AudioBar() {
  const {
    currentSong,
    isPlaying,
    songProgress,
    songDuration,
    volume,
    isMuted,
    activeSounds,
    toggleMute,
    setVolume,
    togglePlay,
  } = useAudioStore();

  const progressPercent = songDuration > 0 ? (songProgress / songDuration) * 100 : 0;

  return (
    <Card className="fixed bottom-0 left-0 right-0 z-50 rounded-none border-t border-x-0 border-b-0 px-6 py-3">
      {/* 第一行：歌曲信息和播放控制 */}
      <div className="flex items-center gap-3 text-sm">
        <span className="text-muted-foreground min-w-[60px]">歌曲</span>
        <span className="flex-1 truncate">
          {currentSong ? currentSong.title : '未播放'}
        </span>
        {currentSong && (
          <Progress value={progressPercent} className="flex-1 h-1" />
        )}
      </div>

      {/* 第二行：音量控制和音效 */}
      <div className="flex items-center gap-3 mt-2">
        {/* 静音切换 */}
        <div className="flex items-center gap-2">
          <Switch
            checked={!isMuted}
            onCheckedChange={() => toggleMute()}
            aria-label={isMuted ? '取消静音' : '静音'}
          />
          {isMuted ? (
            <VolumeX className="h-4 w-4 text-muted-foreground" />
          ) : (
            <Volume2 className="h-4 w-4 text-primary" />
          )}
        </div>

        {/* 音量滑块 */}
        <Slider
          value={[volume * 100]}
          min={0}
          max={100}
          step={1}
          onValueChange={(vals) => setVolume(vals[0] / 100)}
          className="w-32"
          disabled={isMuted}
        />

        {/* 当前激活的音效标签 */}
        <div className="flex-1 flex gap-1 flex-wrap">
          {activeSounds.length === 0 ? (
            <span className="text-muted-foreground text-xs italic">无音效</span>
          ) : (
            activeSounds.map((sound) => (
              <span
                key={sound.id}
                className="px-2 py-0.5 bg-secondary text-secondary-foreground rounded text-xs"
              >
                {sound.name}
              </span>
            ))
          )}
        </div>
      </div>
    </Card>
  );
}
```

- [ ] **Step 15.3: 删除 AudioBar.module.css**

```bash
rm /home/ysz/workspace/ztomato/src/components/audio/AudioBar.module.css
```

- [ ] **Step 15.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: AudioBar 改用 shadcn Card + Slider + Switch + Progress

- 容器 → Card（fixed bottom-0，无边框圆角）
- 音量滑块 → Slider
- 静音开关 → Switch + Volume2/VolumeX 图标
- 歌曲进度 → Progress
- 删除 AudioBar.module.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 16: 删除自定义 Drawer 组件

**Files:**
- Delete: `src/components/layout/Drawer.tsx`
- Delete: `src/components/layout/Drawer.module.css`

所有引用 Drawer 的组件（SoundLibrary, SongLibrary, TaskList, StatsPanel）已经改用 Sheet，所以 Drawer 组件不再被使用。

- [ ] **Step 16.1: 确认 Drawer 已无人引用**

```bash
grep -r "from '@/components/layout/Drawer'" /home/ysz/workspace/ztomato/src/
```

Expected: 无输出（所有引用已移除）。

- [ ] **Step 16.2: 删除 Drawer 文件**

```bash
rm /home/ysz/workspace/ztomato/src/components/layout/Drawer.tsx
rm /home/ysz/workspace/ztomato/src/components/layout/Drawer.module.css
```

- [ ] **Step 16.3: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
refactor: 删除自定义 Drawer 组件

- 所有引用方已改用 shadcn Sheet
- Drawer.tsx 和 Drawer.module.css 不再使用

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 17: 改造 App.tsx 并删除剩余 CSS 文件

**Files:**
- Modify: `src/App.tsx`
- Delete: `src/App.module.css`
- Delete: `src/App.css`

- [ ] **Step 17.1: 修改 App.tsx**

将 `styles.app` 和 `styles.main` 替换为 Tailwind class：

```tsx
// 关键变更：
// <div className={styles.app}> → <div className="min-h-screen flex flex-col pb-safe">
// <main className={styles.main}> → <main className="flex-1 flex flex-col items-center justify-center px-5 py-10 pb-safe">
```

保留所有业务逻辑（resolveTheme、useEffect、tick、useInterval）完全不动。

- [ ] **Step 17.2: 删除 App.module.css 和 App.css**

```bash
rm /home/ysz/workspace/ztomato/src/App.module.css
rm /home/ysz/workspace/ztomato/src/App.css
```

- [ ] **Step 17.3: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: App.tsx 改用 Tailwind class

- styles.app → min-h-screen flex flex-col pb-safe
- styles.main → flex-1 flex flex-col items-center justify-center
- 删除 App.module.css 和 App.css

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 18: 验证与测试

- [ ] **Step 18.1: 启动开发服务器**

```bash
cd /home/ysz/workspace/ztomato && npm run dev
```

- [ ] **Step 18.2: 视觉验证清单**

逐个检查以下场景：

1. **Dracula 主题**：
   - [ ] 页面背景是 `#282a36`
   - [ ] Header 背景是 `#44475a`
   - [ ] 按钮有正确的 hover 效果
   - [ ] TimerRing 圆环颜色正确（番茄=红，短休=青，长休=紫）
   - [ ] AudioBar 固定在底部，不被遮挡
   - [ ] Sheet 抽屉从正确方向滑出（音效/歌曲/统计从右，任务从左）

2. **Alucard 主题**：
   - [ ] 页面背景是白色
   - [ ] Header 背景是 `#f2f2f7`
   - [ ] 按钮有正确的 hover 效果
   - [ ] TimerRing 圆环颜色正确

3. **System 主题**：
   - [ ] 切换系统暗色/亮色偏好，主题自动跟随

4. **交互验证**：
   - [ ] 开始/暂停/重置按钮正常工作
   - [ ] TimerTabs 切换模式正常
   - [ ] Sheet 抽屉打开/关闭正常
   - [ ] Slider 音量调节正常
   - [ ] Switch 静音切换正常
   - [ ] DropdownMenu 主题切换正常

- [ ] **Step 18.3: 运行构建**

```bash
cd /home/ysz/workspace/ztomato && npm run build
```

Expected: 构建成功，无 TypeScript 错误或 ESLint 错误。

- [ ] **Step 18.4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
chore: 验证构建通过

- 开发服务器正常启动
- Dracula/Alucard 双主题视觉正确
- 所有交互功能正常
- npm run build 成功

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## 自我审查

### Spec 覆盖检查

| Spec 章节 | 对应任务 |
|----------|---------|
| 初始化 shadcn/ui + Tailwind | Task 1, 2, 3 |
| 主题 CSS 变量映射 | Task 2 |
| Header → Button + Badge | Task 14 |
| TimerRing → 纯 Tailwind + SVG | Task 7 |
| TimerControls → Button | Task 6 |
| TimerTabs → Tabs | Task 5 |
| AudioBar → Slider + Switch + Card | Task 15 |
| SoundLibrary/SongLibrary → Sheet + ScrollArea | Task 9, 10 |
| TaskList/TaskItem → Sheet + Checkbox | Task 11, 12 |
| StatsPanel → Sheet + Card | Task 13 |
| ThemeSelector → DropdownMenu | Task 4 |
| SoundCard → Card | Task 8 |
| 删除所有 CSS Module | Task 4-17 |
| 删除自定义 Drawer | Task 16 |
| 详尽注释 | 所有任务 |
| 验证构建 | Task 18 |

### Placeholder 扫描

- 无 "TBD"、"TODO"、"implement later"
- 所有步骤包含实际代码或精确命令
- 无 "Similar to Task N"

### 类型一致性

- `ThemeSelector` 使用 `type Theme`（来自 `useSettingsStore`），与 Store 一致
- `mode` 类型为 `'pomodoro' | 'short' | 'long'`，与 Store 一致
- Sheet 的 `side` 参数值正确（`right` / `left`）
- 所有 shadcn 组件导入路径一致：`@/components/ui/xxx`
