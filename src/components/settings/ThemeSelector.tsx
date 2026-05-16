// ============================================
// 主题选择器组件 — ThemeSelector.tsx
// 负责切换 Dracula / Alucard / System 三种主题
//
// 旧方案：自定义 div + button 组 + CSS Module
// 新方案：shadcn DropdownMenu — 自带键盘导航、焦点陷阱、ARIA 属性
// ============================================

import { Moon, Sun, Monitor } from 'lucide-react';
import { useSettingsStore, type Theme } from '@/stores/useSettingsStore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

const THEME_OPTIONS: { value: Theme; label: string; icon: React.ReactNode }[] = [
  { value: 'dracula', label: 'Dracula', icon: <Moon className="mr-2 h-4 w-4" /> },
  { value: 'alucard', label: 'Alucard', icon: <Sun className="mr-2 h-4 w-4" /> },
  { value: 'system', label: 'System', icon: <Monitor className="mr-2 h-4 w-4" /> },
];

export function ThemeSelector() {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const currentOption = THEME_OPTIONS.find((opt) => opt.value === theme) ?? THEME_OPTIONS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1">
          {currentOption.icon}
          <span className="hidden sm:inline">{currentOption.label}</span>
          <span className="ml-1 text-xs opacity-50">▼</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={4}>
        {THEME_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.value}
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
