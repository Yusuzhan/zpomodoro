/** @type {import('tailwindcss').Config} */
import tailwindcssAnimate from 'tailwindcss-animate';

export default {
  // 启用 class 策略的 dark mode 支持
  // shadcn/ui 组件可能使用 dark: 前缀的 Tailwind 类
  // 虽然我们主要用 CSS 变量切换主题，但保留此配置以兼容 shadcn 标准
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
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
        alucard: {
          bg: '#ffffff',
          'bg-light': '#f2f2f7',
          'bg-lighter': '#e5e5ea',
          fg: '#1c1c1e',
          'fg-muted': '#8e8e93',
        },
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
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
