// Vite 是前端构建工具，类似于 Android 的 Gradle 或 Flutter 的 build system。
// 它负责打包、开发服务器、路径别名等。
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            // 设置路径别名 @ 指向 src 目录
            // 类似于 Android 中 sourceSets 的配置
            '@': path.resolve(__dirname, './src'),
        },
    },
});
