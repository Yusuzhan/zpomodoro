// ============================================
// 应用入口文件
// 类似于 Android 的 Application.onCreate 或 Flutter 的 main()
// 负责将根组件挂载到 DOM 的 root 节点上
// ============================================

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';

// createRoot 是 React 18 的新 API
// 类似于 Flutter 的 runApp(MyApp())
// 它告诉 React：把 App 组件渲染到 id="root" 的 DOM 节点里
createRoot(document.getElementById('root')!).render(
  // StrictMode 是 React 的开发模式检查工具
  // 类似于 lint，会双重调用某些函数来检测副作用
  <StrictMode>
    <App />
  </StrictMode>
);
