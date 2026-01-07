/**
 * 页面布局组件
 * 
 * 提供统一的页面布局，包括：
 * - 导航栏
 * - 主内容区
 * - 页脚
 * 
 * 使用方法：
 *   import Layout from '@/components/Layout';
 *   
 *   export default function Page() {
 *     return (
 *       <Layout title="页面标题">
 *         <div>页面内容</div>
 *       </Layout>
 *     );
 *   }
 */

import Head from 'next/head';
import Link from 'next/link';
import { ReactNode } from 'react';

// ============================================================
// 类型定义
// ============================================================

interface LayoutProps {
  children: ReactNode;  // 页面内容
  title?: string;       // 页面标题
}

// ============================================================
// 组件实现
// ============================================================

export default function Layout({ children, title = 'OmicsDB - 多组学数据集整理平台' }: LayoutProps) {
  return (
    <>
      {/* HTML Head */}
      <Head>
        <title>{title}</title>
      </Head>
      
      {/* 页面容器 */}
      <div className="min-h-screen flex flex-col">
        {/* 导航栏 */}
        <header className="sticky top-0 z-50 backdrop-blur-lg border-b border-slate-700/50">
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Logo / 标题 */}
              <Link href="/" className="flex items-center space-x-3 group">
                {/* Logo 图标 */}
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:shadow-primary-500/40 transition-shadow">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                {/* 标题文字 */}
                <div>
                  <h1 className="text-lg font-bold text-slate-100 group-hover:text-primary-300 transition-colors">
                    OmicsDB
                  </h1>
                  <p className="text-xs text-slate-400 hidden sm:block">
                    多组学数据集整理平台
                  </p>
                </div>
              </Link>
              
              {/* 导航链接 */}
              <div className="flex items-center space-x-1">
                <Link 
                  href="/datasets" 
                  className="px-4 py-2 rounded-lg text-slate-300 hover:text-primary-300 hover:bg-slate-700/50 transition-all"
                >
                  数据集
                </Link>
                <a 
                  href="https://github.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg text-slate-300 hover:text-primary-300 hover:bg-slate-700/50 transition-all"
                >
                  GitHub
                </a>
              </div>
            </div>
          </nav>
        </header>
        
        {/* 主内容区 */}
        <main className="flex-1">
          {children}
        </main>
        
        {/* 页脚 */}
        <footer className="border-t border-slate-700/50 py-8 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-slate-400">
              <p>© 2024 OmicsDB. MIT License.</p>
              <p className="mt-2 sm:mt-0">
                参考项目：
                <a href="https://github.com/BiocPy/scrnaseq" className="link ml-1">BiocPy/scrnaseq</a>
                {' · '}
                <a href="https://github.com/hemberg-lab/scRNA.seq.datasets" className="link">hemberg-lab/scRNA.seq.datasets</a>
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
