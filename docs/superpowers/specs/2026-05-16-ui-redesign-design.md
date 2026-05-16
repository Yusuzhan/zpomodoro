# Pomodoro UI 重设计 — 设计文档

## 1. 概述

将现有 Pomodoro 番茄钟应用的 UI 从自定义 CSS Module 方案迁移至 **shadcn/ui + Tailwind CSS**，保留现有的 Dracula（暗色）和 Alucard（亮色）双主题调色板，同时保持原有的纵向布局结构（Header + 中央计时器 + AudioBar）。

### 1.1 设计目标

- **统一组件体系**：用 shadcn/ui 的标准化组件替换所有自定义组件，获得一致的可访问性、动画和键盘导航支持。
- **删除 CSS Modules**：所有样式迁移到 Tailwind utility classes，消除 `.module.css` 文件维护负担。
- **保留主题系统**：Dracula / Alucard 双主题通过 CSS 变量映射到 shadcn 的变量体系，切换机制不变。
- **零业务逻辑改动**：Store、Hook、DB 层完全不动，只改 UI 层。
- **详尽注释**：所有代码文件保留或新增中文注释，解释设计决策、shadcn 用法、以及与旧方案的对比。

## 2. 架构决策

### 2.1 布局方向：方案 A（保留现有结构）

维持当前三大区块的纵向布局：

1. **Header** — 顶部导航栏，包含 Logo、功能入口按钮、主题选择器
2. **Main** — 中央区域，包含 TimerRing、TimerControls、TimerTabs
3. **AudioBar** — 底部固定音频控制栏

四个功能面板（音效库 / 歌曲库 / 任务列表 / 统计面板）继续以抽屉形式从屏幕边缘滑出。

### 2.2 实施梯度：方案 2（组件层现代化）

不仅替换样式，还将自定义组件替换为 shadcn 原生组件：

- 自定义 Drawer → `Sheet`
- 自定义 Tabs → `Tabs`
- 原生 `button` → `Button`
- 自定义 slider → `Slider`
- 自定义卡片 → `Card`
- 自定义 checkbox → `Checkbox`
- 自定义 toggle → `Switch`

### 2.3 风格方向：极简实用

大量留白、清晰层级、shadcn 原生默认风格。不采用毛玻璃或 Bento 网格，确保明暗主题下都有一致的阅读体验。

## 3. 文件结构

```
src/
├── components/
│   ├── ui/                          ← shadcn/ui 组件库
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── sheet.tsx
│   │   ├── tabs.tsx
│   │   ├── slider.tsx
│   │   ├── badge.tsx
│   │   ├── switch.tsx
│   │   ├── checkbox.tsx
│   │   ├── scroll-area.tsx
│   │   ├── dropdown-menu.tsx
│   │   └── progress.tsx
│   ├── layout/
│   │   ├── Header.tsx               ← Button + Badge，删除 .module.css
│   │   └── ThemeSelector.tsx        ← DropdownMenu，删除 .module.css
│   ├── timer/
│   │   ├── TimerRing.tsx            ← 纯 Tailwind + SVG，删除 .module.css
│   │   ├── TimerControls.tsx        ← Button，删除 .module.css
│   │   └── TimerTabs.tsx            ← Tabs，删除 .module.css
│   ├── audio/
│   │   ├── AudioBar.tsx             ← Slider + Switch + Card，删除 .module.css
│   │   ├── SoundLibrary.tsx         ← Sheet + Card + ScrollArea，删除 .module.css
│   │   ├── SongLibrary.tsx          ← Sheet + Card + ScrollArea，删除 .module.css
│   │   └── SoundCard.tsx            ← Card，删除 .module.css
│   ├── tasks/
│   │   ├── TaskList.tsx             ← Sheet + Card + ScrollArea，删除 .module.css
│   │   └── TaskItem.tsx             ← Checkbox + Button，删除 .module.css
│   ├── stats/
│   │   └── StatsPanel.tsx           ← Sheet + Card + Tabs，删除 .module.css
│   └── settings/
│       └── ThemeSelector.tsx        ← 内容合并到 layout/ThemeSelector.tsx
├── stores/                          ← 完全不动
├── hooks/                           ← 完全不动
├── db/                              ← 完全不动
├── data/                            ← 完全不动
├── types/                           ← 完全不动
├── styles/
│   ├── global.css                   ← 删除，内容合并到 index.css
│   └── ...                          ← 删除所有 .module.css
├── App.tsx                          ← 调整 className 为 Tailwind
├── App.module.css                   ← 删除
├── App.css                          ← 删除
├── index.css                        ← 改为 Tailwind 入口文件（@tailwind directives + CSS 变量）
└── main.tsx                         ← 调整样式导入路径
```

## 4. 主题系统集成

### 4.1 CSS 变量映射

shadcn/ui 依赖一组标准 CSS 变量。将现有的 Dracula/Alucard 调色板映射到 shadcn 变量体系：

| shadcn 变量 | Dracula (暗色) | Alucard (亮色) | 说明 |
|------------|---------------|---------------|------|
| `--background` | `#282a36` | `#ffffff` | 页面背景 |
| `--foreground` | `#f8f8f2` | `#1c1c1e` | 主文本 |
| `--card` | `#44475a` | `#f2f2f7` | 卡片背景 |
| `--card-foreground` | `#f8f8f2` | `#1c1c1e` | 卡片内文本 |
| `--popover` | `#44475a` | `#f2f2f7` | 弹出层背景 |
| `--popover-foreground` | `#f8f8f2` | `#1c1c1e` | 弹出层文本 |
| `--primary` | `#ff79c6` | `#bd93f9` | 主按钮/强调色 |
| `--primary-foreground` | `#282a36` | `#ffffff` | 主按钮上的文字 |
| `--secondary` | `#44475a` | `#e5e5ea` | 次按钮/次级背景 |
| `--secondary-foreground` | `#f8f8f2` | `#1c1c1e` | 次按钮上的文字 |
| `--muted` | `#44475a` | `#e5e5ea` | 次级背景（hover、禁用态） |
| `--muted-foreground` | `#6272a4` | `#8e8e93` | 辅助文本、placeholder |
| `--accent` | `#bd93f9` | `#ff79c6` | 悬停/激活高亮 |
| `--accent-foreground` | `#f8f8f2` | `#ffffff` | 高亮上的文字 |
| `--destructive` | `#ff5555` | `#ff5555` | 危险操作 |
| `--destructive-foreground` | `#f8f8f2` | `#ffffff` | 危险操作文字 |
| `--border` | `rgba(255,255,255,0.1)` | `rgba(0,0,0,0.1)` | 边框 |
| `--input` | `rgba(255,255,255,0.15)` | `rgba(0,0,0,0.1)` | 输入框边框 |
| `--ring` | `#ff79c6` | `#bd93f9` | 焦点环 |
| `--radius` | `0.75rem` | `0.75rem` | 圆角基准 |

### 4.2 主题切换机制

保留现有机制不变：

- `html[data-theme="dracula"]` → 暗色主题
- `html[data-theme="alucard"]` → 亮色主题
- `theme === 'system'` → 监听 `matchMedia('prefers-color-scheme: dark')`

shadcn 组件会自动读取上述 CSS 变量，无需额外配置。App.tsx 中的 `resolveTheme` 和 `useEffect` 逻辑完全保留。

### 4.3 TimerRing 颜色处理

shadcn 的 `primary` 是 Pink，但番茄钟模式的颜色映射为：

| 模式 | 颜色 |
|-----|------|
| pomodoro | `#ff5555` (Red) |
| short | `#8be9fd` (Cyan) |
| long | `#bd93f9` (Purple) |
| overtime | `#ffb86c` (Orange) |

圆环颜色使用硬编码色值直接应用到 SVG `stroke` 属性，不走 shadcn 变量。因为这些是业务语义色（番茄 = 红色），不是 UI 主题色。

## 5. 组件级别设计

### 5.1 Header

**当前**：自定义 `nav button` + `Badge` 文本
**改为**：
- 导航按钮 → `Button variant="ghost"` 或 `Button variant="outline"`
- 任务计数 → `Badge` 组件
- 主题选择器 → `DropdownMenu`（包含 Dracula / Alucard / System 三个 `DropdownMenuItem`）
- 布局：Flexbox，`justify-between`，用 Tailwind 的 `flex`、`items-center`、`gap-4`、`px-6`、`py-4` 等

### 5.2 TimerRing

**当前**：SVG circle + `.module.css`（`position: absolute` 居中）
**改为**：
- 容器：`relative flex flex-col items-center justify-center`
- SVG：`block`（保留 SVG 几何参数计算逻辑）
- 时间文字：`absolute text-5xl font-light tracking-widest text-foreground`
- 模式标签：`mt-2 text-sm uppercase text-muted-foreground`
- 所有 `.module.css` 删除

### 5.3 TimerControls

**当前**：自定义 `button.btn`
**改为**：
- 开始/暂停 → `Button`（`variant="default"`，`size="lg"`）
- 重置 → `Button`（`variant="outline"`，`size="lg"`）
- 图标：使用 `lucide-react` 的 `Play`, `Pause`, `RotateCcw`
- 布局：`flex gap-4 mt-6`

### 5.4 TimerTabs

**当前**：自定义 div + button 组合实现 tab 切换
**改为**：
- 完全重写为 `Tabs`, `TabsList`, `TabsTrigger`
- 三个 trigger：番茄 / 短休 / 长休
- 获得内置的键盘导航（ArrowLeft/ArrowRight 切换）、焦点管理、可访问性属性
- 布局：`Tabs` 包裹，`TabsList className="grid w-full grid-cols-3"`

### 5.5 AudioBar

**当前**：自定义 slider（原生 input range）+ 自定义 toggle
**改为**：
- 容器 → `Card`（`Card` 作为背景容器，`border-t` 模拟顶部边框）
- 音量 slider → `Slider`（shadcn 的 `Slider` 组件，支持自定义 track/fill 颜色）
- 静音 toggle → `Switch`
- 歌曲进度条 → 可选 `Progress` 组件，或保留现有 div + width 样式
- 布局：`Card` 内用 Flexbox，`fixed bottom-0 left-0 right-0 z-50`

### 5.6 SoundLibrary / SongLibrary

**当前**：自定义 Drawer 组件（`Drawer.tsx` + `.module.css`）
**改为**：
- 自定义 Drawer → `Sheet`（shadcn 的 `Sheet`，支持从右侧/左侧/顶部/底部滑出）
- 内部卡片 → `Card`（每个音效/歌曲一个 `Card`）
- 列表区域 → `ScrollArea`（当内容超出时显示自定义滚动条）
- 关闭按钮 → `Sheet` 自带的 X 按钮（`SheetClose` + `X` 图标）

### 5.7 TaskList / TaskItem

**当前**：自定义 Drawer + checkbox + 删除按钮
**改为**：
- TaskList 容器 → `Sheet`（从左侧滑出）
- 任务项 → `Card`（每条任务一个 `Card`，或整体列表用一个 `Card`）
- 完成状态 → `Checkbox`
- 删除按钮 → `Button variant="ghost" size="icon"` + `Trash2` 图标
- 新增任务输入 → `Input`（shadcn 的输入框）+ `Button`

### 5.8 StatsPanel

**当前**：自定义 Drawer + 图表区域
**改为**：
- 容器 → `Sheet`（从右侧滑出）
- 内部布局 → `Tabs`（如果有多个统计维度的话）
- 图表区域保留 `recharts`，外层用 `Card` 包裹
- 数据卡片 → `Card` + `CardHeader` + `CardContent`

### 5.9 SoundCard

**当前**：自定义卡片 div + `.module.css`
**改为**：
- 完全替换为 `Card`, `CardHeader`, `CardContent`
- 播放按钮 → `Button variant="ghost" size="icon"` + `Play`/`Pause` 图标

## 6. 依赖变更

### 6.1 新增依赖

```bash
# shadcn/ui 核心依赖
npm install -D tailwindcss postcss autoprefixer
npm install class-variance-authority clsx tailwind-merge lucide-react
# Radix UI primitives（shadcn 底层，实际由 shadcn add 命令自动安装）
```

### 6.2 配置文件变更

- 新增 `tailwind.config.js`：配置 content 路径、主题扩展（Dracula/Alucard 颜色映射）、插件
- 新增 `postcss.config.js`
- 更新 `vite.config.ts`：确保 Tailwind 能正确编译
- 更新 `tsconfig.json`：确保 `baseUrl` 和 `paths` 正确（已有 `@/*` 映射）

### 6.3 删除的文件

以下 `.module.css` 文件全部删除：

- `src/App.module.css`
- `src/App.css`
- `src/components/layout/Header.module.css`
- `src/components/layout/Drawer.tsx`       ← 自定义 Drawer 基础组件，被 Sheet 替代
- `src/components/layout/Drawer.module.css`
- `src/components/timer/TimerRing.module.css`
- `src/components/timer/TimerControls.module.css`
- `src/components/audio/AudioBar.module.css`
- `src/components/audio/SoundLibrary.module.css`
- `src/components/audio/SongLibrary.module.css`
- `src/components/audio/SoundCard.module.css`
- `src/components/tasks/TaskList.module.css`
- `src/components/tasks/TaskItem.module.css`
- `src/components/stats/StatsPanel.module.css`
- `src/components/settings/ThemeSelector.module.css`

## 7. 注释规范

**所有代码文件必须包含详尽中文注释**，内容包括：

- **组件顶部**：组件职责说明、与旧方案的对比（如"原使用 CSS Module，现改用 Tailwind + shadcn"）
- **复杂逻辑处**：解释为什么这样写（如 SVG stroke-dasharray 原理、shadcn Sheet 的 side 参数）
- **shadcn 组件用法**：首次使用某个 shadcn 组件时，注释其关键 props 的含义
- **主题相关**：解释 CSS 变量如何映射、为什么某个颜色不走 shadcn 变量
- **布局类**：解释关键 Tailwind class 的组合意图（如 `flex-1 flex flex-col items-center justify-center`）

示例注释风格（参考现有代码的 Android/Flutter 类比风格，可保留或更新为 shadcn 相关类比）：

```tsx
// shadcn Sheet 组件：从屏幕右侧滑出的抽屉面板
// 类似于 Android 的 BottomSheetDialog 或 Flutter 的 showModalBottomSheet
// 但 shadcn Sheet 是基于 Radix UI Dialog 构建的，自带焦点陷阱和 ESC 关闭
```

## 8. 风险与注意事项

1. **shadcn CLI 初始化**：项目目前未初始化 shadcn，需要先运行 `npx shadcn@latest init`。这会创建 `components.json` 配置文件和 `components/ui/` 目录。
2. **Tailwind 与现有样式冲突**：`global.css` 中已有全局 `*` reset 和 `body` 样式。需要确保 Tailwind 的 `preflight` 不会破坏现有行为。解决方案：在 `tailwind.config.js` 中可禁用 preflight，或调整现有 reset 的顺序。
3. **TimerRing SVG 动画**：shadcn 没有 SVG 圆环组件，TimerRing 的 SVG 逻辑完全手写。需要确保 Tailwind 的 `transition` 类能正确应用到 SVG 的 `stroke-dashoffset`。
4. **图标库切换**：shadcn 默认使用 `lucide-react`。现有代码使用 `react-icons`。可以两者共存，也可以逐步替换。建议保留 `react-icons` 用于已有组件，新增 shadcn 组件使用 `lucide-react`。
5. **Drawer 组件删除**：当前有 `components/layout/Drawer.tsx` 作为自定义抽屉基础组件。改用 shadcn `Sheet` 后，Drawer 组件将被删除，所有引用它的组件直接导入 `Sheet`。
6. **暗色/亮色测试**：修改后必须在 Dracula 和 Alucard 两个主题下都进行视觉验证，确保 shadcn 变量在两个主题下都正确生效。
