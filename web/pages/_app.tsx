/**
 * Next.js 应用入口
 * 
 * 本文件是整个应用的根组件，用于：
 * - 导入全局样式
 * - 设置全局状态（如有需要）
 * - 包装布局组件
 */

import type { AppProps } from 'next/app';
import '@/styles/globals.css';

/**
 * App 组件
 * 
 * @param Component - 当前页面组件
 * @param pageProps - 页面属性
 */
export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
