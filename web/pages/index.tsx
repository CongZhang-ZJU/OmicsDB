/**
 * 首页
 * 
 * 展示平台概览和快速入口
 */

import Link from 'next/link';
import Layout from '@/components/Layout';
import { GetStaticProps } from 'next';
import { getDatasetsSync, countByOmics, countByStatus } from '@/lib/data';
import { Dataset, OMICS_CONFIG, STATUS_CONFIG } from '@/lib/types';

// ============================================================
// 类型定义
// ============================================================

interface HomePageProps {
  totalCount: number;
  omicsCounts: Record<string, number>;
  statusCounts: Record<string, number>;
}

// ============================================================
// 静态生成
// ============================================================

export const getStaticProps: GetStaticProps<HomePageProps> = async () => {
  const datasets = getDatasetsSync();
  
  return {
    props: {
      totalCount: datasets.length,
      omicsCounts: countByOmics(datasets),
      statusCounts: countByStatus(datasets),
    },
  };
};

// ============================================================
// 页面组件
// ============================================================

export default function HomePage({ totalCount, omicsCounts, statusCounts }: HomePageProps) {
  return (
    <Layout title="OmicsDB - 多组学数据集整理平台">
      {/* Hero 区域 */}
      <section className="relative overflow-hidden">
        {/* 背景装饰 */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          {/* 标题 */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-100 mb-6">
            <span className="bg-gradient-to-r from-primary-400 via-primary-300 to-accent-400 bg-clip-text text-transparent">
              多组学数据集
            </span>
            <br />
            整理平台
          </h1>
          
          {/* 描述 */}
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-8">
            整理已发表文献中使用的多组学数据集，包括 RNA-seq、单细胞、空间转录组、ATAC-seq、蛋白质组等，提供可检索、可筛选、可分享的界面。
          </p>
          
          {/* 统计数字 */}
          <div className="flex justify-center gap-8 mb-10">
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-primary-400">{totalCount}</div>
              <div className="text-sm text-slate-400">数据集</div>
            </div>
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-accent-400">{Object.keys(omicsCounts).length}</div>
              <div className="text-sm text-slate-400">组学类型</div>
            </div>
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-emerald-400">{statusCounts['processed'] || 0}</div>
              <div className="text-sm text-slate-400">已处理</div>
            </div>
          </div>
          
          {/* 操作按钮 */}
          <div className="flex justify-center gap-4">
            <Link href="/datasets" className="btn btn-primary text-lg px-8 py-3">
              浏览数据集
              <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-secondary text-lg px-8 py-3"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.341-3.369-1.341-.454-1.155-1.11-1.463-1.11-1.463-.908-.62.069-.607.069-.607 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.087.636-1.337-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.026A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.295 2.747-1.026 2.747-1.026.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
              </svg>
              GitHub
            </a>
          </div>
        </div>
      </section>
      
      {/* 组学类型统计 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-slate-100 mb-8 text-center">按组学类型</h2>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Object.entries(omicsCounts).map(([omics, count]) => {
            const config = OMICS_CONFIG[omics as keyof typeof OMICS_CONFIG];
            return (
              <Link
                key={omics}
                href={`/datasets?omics=${omics}`}
                className="card p-6 text-center hover:border-primary-500/50 transition-colors group"
              >
                <div className="text-2xl font-bold text-slate-100 group-hover:text-primary-400 transition-colors">
                  {count}
                </div>
                <div className="text-sm text-slate-400 mt-1">
                  {config?.label || omics}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      
      {/* 快速入门 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-slate-100 mb-8 text-center">快速入门</h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          {/* 浏览数据 */}
          <div className="card p-6">
            <div className="w-12 h-12 rounded-lg bg-primary-500/20 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-100 mb-2">浏览数据</h3>
            <p className="text-slate-400 text-sm mb-4">
              在数据集列表中搜索、筛选，找到你需要的公开数据集。
            </p>
            <Link href="/datasets" className="link text-sm">
              进入列表 →
            </Link>
          </div>
          
          {/* 贡献数据 */}
          <div className="card p-6">
            <div className="w-12 h-12 rounded-lg bg-accent-500/20 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-100 mb-2">贡献数据</h3>
            <p className="text-slate-400 text-sm mb-4">
              编辑 CSV 文件并提交 Pull Request，帮助完善数据库。
            </p>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="link text-sm">
              查看指南 →
            </a>
          </div>
          
          {/* 下载使用 */}
          <div className="card p-6">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/20 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-100 mb-2">下载使用</h3>
            <p className="text-slate-400 text-sm mb-4">
              直接访问 GEO/TCGA 等原始数据源，获取完整数据集。
            </p>
            <span className="text-slate-500 text-sm">点击详情页外链</span>
          </div>
        </div>
      </section>
    </Layout>
  );
}
