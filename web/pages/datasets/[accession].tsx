/**
 * 数据集详情页
 * 
 * 展示单个数据集的完整信息
 */

import { GetStaticProps, GetStaticPaths } from 'next';
import Link from 'next/link';
import Layout from '@/components/Layout';
import Badge from '@/components/Badge';
import { getDatasetsSync, getAllAccessions } from '@/lib/data';
import { Dataset, OMICS_CONFIG, STATUS_CONFIG, CurationStatus } from '@/lib/types';

// ============================================================
// 类型定义
// ============================================================

interface DatasetDetailPageProps {
  dataset: Dataset | null;
}

// ============================================================
// 静态路径生成
// ============================================================

export const getStaticPaths: GetStaticPaths = async () => {
  const accessions = getAllAccessions();
  
  return {
    paths: accessions.map(accession => ({
      params: { accession },
    })),
    fallback: false,  // 404 for unknown accessions
  };
};

// ============================================================
// 静态生成
// ============================================================

export const getStaticProps: GetStaticProps<DatasetDetailPageProps> = async ({ params }) => {
  const accession = params?.accession as string;
  const datasets = getDatasetsSync();
  const dataset = datasets.find(d => d.accession === accession) || null;
  
  return {
    props: { dataset },
  };
};

// ============================================================
// 辅助函数
// ============================================================

/**
 * 获取状态对应的徽章颜色
 */
function getStatusColor(status?: CurationStatus): 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral' {
  if (!status) return 'neutral';
  const config = STATUS_CONFIG[status];
  return (config?.color || 'neutral') as 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral';
}

// ============================================================
// 页面组件
// ============================================================

export default function DatasetDetailPage({ dataset }: DatasetDetailPageProps) {
  // 数据集不存在
  if (!dataset) {
    return (
      <Layout title="数据集未找到">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-2xl font-bold text-slate-100 mb-4">数据集未找到</h1>
          <p className="text-slate-400 mb-8">该数据集可能已被移除或不存在。</p>
          <Link href="/datasets" className="btn btn-primary">
            返回列表
          </Link>
        </div>
      </Layout>
    );
  }
  
  const omicsConfig = OMICS_CONFIG[dataset.omics];
  
  return (
    <Layout title={`${dataset.accession} - OmicsDB`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 面包屑导航 */}
        <nav className="flex items-center text-sm text-slate-400 mb-6">
          <Link href="/datasets" className="hover:text-primary-400 transition-colors">
            数据集
          </Link>
          <svg className="w-4 h-4 mx-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-slate-300 font-mono">{dataset.accession}</span>
        </nav>
        
        {/* 标题区 */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-100 font-mono mb-2">
                {dataset.accession}
              </h1>
              {dataset.paper_title && (
                <p className="text-slate-400">{dataset.paper_title}</p>
              )}
            </div>
            <div className="flex gap-2">
              <Badge color={(omicsConfig?.color || 'neutral') as 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral'}>
                {omicsConfig?.label || dataset.omics}
              </Badge>
              {dataset.curation_status && (
                <Badge color={getStatusColor(dataset.curation_status)}>
                  {STATUS_CONFIG[dataset.curation_status]?.label || dataset.curation_status}
                </Badge>
              )}
            </div>
          </div>
        </div>
        
        {/* 主要信息卡片 */}
        <div className="card mb-6">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-slate-100">基本信息</h2>
          </div>
          <div className="card-body">
            <div className="detail-grid">
              {/* 物种 */}
              <div className="detail-item">
                <span className="detail-label">物种</span>
                <span className="detail-value">{dataset.organism || 'human'}</span>
              </div>
              
              {/* 疾病 */}
              <div className="detail-item">
                <span className="detail-label">疾病</span>
                <span className="detail-value">{dataset.disease || '-'}</span>
              </div>
              
              {/* 平台 */}
              <div className="detail-item col-span-2">
                <span className="detail-label">平台</span>
                <span className="detail-value">{dataset.platform || '-'}</span>
              </div>
              
              {/* 肿瘤样本数 */}
              <div className="detail-item">
                <span className="detail-label">肿瘤样本数</span>
                <span className="detail-value font-mono">{dataset.tumor_n ?? '-'}</span>
              </div>
              
              {/* 正常样本数 */}
              <div className="detail-item">
                <span className="detail-label">正常样本数</span>
                <span className="detail-value font-mono">{dataset.normal_n ?? '-'}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* 结局信息 */}
        {dataset.endpoints && dataset.endpoints.length > 0 && (
          <div className="card mb-6">
            <div className="card-header">
              <h2 className="text-lg font-semibold text-slate-100">结局信息</h2>
            </div>
            <div className="card-body">
              <div className="flex flex-wrap gap-2">
                {dataset.endpoints.map(ep => (
                  <Badge key={ep} color="primary">{ep}</Badge>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* 问题标签 */}
        {dataset.issue_tags && dataset.issue_tags.length > 0 && (
          <div className="card mb-6">
            <div className="card-header">
              <h2 className="text-lg font-semibold text-slate-100">问题标签</h2>
            </div>
            <div className="card-body">
              <div className="flex flex-wrap gap-2">
                {dataset.issue_tags.map(tag => (
                  <Badge key={tag} color="warning">{tag}</Badge>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* 专题集合 */}
        {dataset.collections && dataset.collections.length > 0 && (
          <div className="card mb-6">
            <div className="card-header">
              <h2 className="text-lg font-semibold text-slate-100">专题集合</h2>
            </div>
            <div className="card-body">
              <div className="flex flex-wrap gap-2">
                {dataset.collections.map(col => (
                  <Badge key={col} color="accent">{col}</Badge>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* 相关链接 */}
        <div className="card mb-6">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-slate-100">相关链接</h2>
          </div>
          <div className="card-body space-y-3">
            {/* GEO 链接 */}
            {dataset.links?.geo_url && (
              <a 
                href={dataset.links.geo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-200 group-hover:text-primary-400 transition-colors">
                    GEO 数据库
                  </div>
                  <div className="text-sm text-slate-400 truncate">
                    {dataset.links.geo_url}
                  </div>
                </div>
                <svg className="w-5 h-5 text-slate-500 group-hover:text-primary-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
            
            {/* 主要来源链接 */}
            {dataset.links?.primary_url && (
              <a 
                href={dataset.links.primary_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-200 group-hover:text-primary-400 transition-colors">
                    数据来源
                  </div>
                  <div className="text-sm text-slate-400 truncate">
                    {dataset.links.primary_url}
                  </div>
                </div>
                <svg className="w-5 h-5 text-slate-500 group-hover:text-primary-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
            
            {/* 下载链接 */}
            {dataset.links?.download_url && (
              <a 
                href={dataset.links.download_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-200 group-hover:text-primary-400 transition-colors">
                    下载链接
                  </div>
                  <div className="text-sm text-slate-400 truncate">
                    {dataset.links.download_url}
                  </div>
                </div>
                <svg className="w-5 h-5 text-slate-500 group-hover:text-primary-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
            
            {/* 没有链接时的提示 */}
            {!dataset.links?.geo_url && !dataset.links?.primary_url && !dataset.links?.download_url && (
              <p className="text-slate-500 text-sm">暂无相关链接</p>
            )}
          </div>
        </div>
        
        {/* 备注 */}
        {dataset.notes && (
          <div className="card mb-6">
            <div className="card-header">
              <h2 className="text-lg font-semibold text-slate-100">备注</h2>
            </div>
            <div className="card-body">
              <p className="text-slate-300 whitespace-pre-wrap">{dataset.notes}</p>
            </div>
          </div>
        )}
        
        {/* 返回按钮 */}
        <div className="flex justify-center mt-8">
          <Link href="/datasets" className="btn btn-secondary">
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
            </svg>
            返回列表
          </Link>
        </div>
      </div>
    </Layout>
  );
}
