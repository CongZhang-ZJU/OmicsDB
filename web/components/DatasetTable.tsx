/**
 * 数据集表格组件
 * 
 * 用于展示数据集列表，支持：
 * - 表格形式展示核心字段
 * - 点击行跳转到详情页
 * - 响应式布局
 * 
 * 使用方法：
 *   import DatasetTable from '@/components/DatasetTable';
 *   
 *   <DatasetTable datasets={filteredDatasets} />
 */

import Link from 'next/link';
import Badge from './Badge';
import { Dataset, OMICS_CONFIG, STATUS_CONFIG, CurationStatus } from '@/lib/types';

// ============================================================
// 类型定义
// ============================================================

interface DatasetTableProps {
  datasets: Dataset[];  // 要展示的数据集列表
}

// ============================================================
// 辅助函数
// ============================================================

/**
 * 获取组学类型对应的徽章颜色
 */
function getOmicsColor(omics: string): 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral' {
  const config = OMICS_CONFIG[omics as keyof typeof OMICS_CONFIG];
  return (config?.color || 'neutral') as 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral';
}

/**
 * 获取状态对应的徽章颜色
 */
function getStatusColor(status?: CurationStatus): 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral' {
  if (!status) return 'neutral';
  const config = STATUS_CONFIG[status];
  return (config?.color || 'neutral') as 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral';
}

// ============================================================
// 组件实现
// ============================================================

export default function DatasetTable({ datasets }: DatasetTableProps) {
  // 空状态
  if (datasets.length === 0) {
    return (
      <div className="empty-state">
        <svg className="empty-state-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="empty-state-title">未找到匹配的数据集</p>
        <p className="empty-state-description">尝试调整搜索条件或清除过滤器</p>
      </div>
    );
  }
  
  return (
    <div className="card overflow-hidden">
      {/* 表格容器（支持横向滚动） */}
      <div className="overflow-x-auto">
        <table className="data-table">
          {/* 表头 */}
          <thead>
            <tr>
              <th>Accession</th>
              <th>组学类型</th>
              <th>疾病</th>
              <th>平台</th>
              <th className="text-right">Tumor</th>
              <th className="text-right">Normal</th>
              <th>结局信息</th>
              <th>状态</th>
            </tr>
          </thead>
          
          {/* 表体 */}
          <tbody>
            {datasets.map((dataset) => (
              <tr key={dataset.accession} className="group">
                {/* Accession（链接到详情页） */}
                <td>
                  <Link 
                    href={`/datasets/${encodeURIComponent(dataset.accession)}`}
                    className="font-mono font-medium text-primary-400 hover:text-primary-300 group-hover:underline"
                  >
                    {dataset.accession}
                  </Link>
                </td>
                
                {/* 组学类型 */}
                <td>
                  <Badge color={getOmicsColor(dataset.omics)}>
                    {OMICS_CONFIG[dataset.omics]?.label || dataset.omics}
                  </Badge>
                </td>
                
                {/* 疾病 */}
                <td className="text-slate-300">
                  {dataset.disease || '-'}
                </td>
                
                {/* 平台 */}
                <td className="text-slate-400 text-sm max-w-[200px] truncate" title={dataset.platform}>
                  {dataset.platform || '-'}
                </td>
                
                {/* 肿瘤样本数 */}
                <td className="text-right font-mono text-slate-300">
                  {dataset.tumor_n ?? '-'}
                </td>
                
                {/* 正常样本数 */}
                <td className="text-right font-mono text-slate-300">
                  {dataset.normal_n ?? '-'}
                </td>
                
                {/* 结局信息 */}
                <td>
                  {dataset.endpoints && dataset.endpoints.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {dataset.endpoints.slice(0, 3).map(ep => (
                        <Badge key={ep} color="neutral" className="text-xs">
                          {ep}
                        </Badge>
                      ))}
                      {dataset.endpoints.length > 3 && (
                        <Badge color="neutral" className="text-xs">
                          +{dataset.endpoints.length - 3}
                        </Badge>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-500">-</span>
                  )}
                </td>
                
                {/* 状态 */}
                <td>
                  {dataset.curation_status ? (
                    <Badge color={getStatusColor(dataset.curation_status)}>
                      {STATUS_CONFIG[dataset.curation_status]?.label || dataset.curation_status}
                    </Badge>
                  ) : (
                    <span className="text-slate-500">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* 表格底部：记录数统计 */}
      <div className="px-4 py-3 border-t border-slate-700/50 text-sm text-slate-400">
        共 {datasets.length} 条记录
      </div>
    </div>
  );
}
