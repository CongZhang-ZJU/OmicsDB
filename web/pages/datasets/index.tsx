/**
 * 数据集列表页
 * 
 * 展示所有数据集，支持搜索和过滤
 */

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import { GetStaticProps } from 'next';
import Layout from '@/components/Layout';
import FilterPanel from '@/components/FilterPanel';
import DatasetTable from '@/components/DatasetTable';
import { getDatasetsSync, getAllEndpoints, getAllCollections } from '@/lib/data';
import { filterDatasets, parseQueryFilters } from '@/lib/filter';
import { Dataset, FilterState, initialFilterState } from '@/lib/types';

// ============================================================
// 类型定义
// ============================================================

interface DatasetsPageProps {
  datasets: Dataset[];           // 所有数据集
  allEndpoints: string[];        // 所有可用的结局字段
  allCollections: string[];      // 所有可用的专题集合
}

// ============================================================
// 静态生成
// ============================================================

export const getStaticProps: GetStaticProps<DatasetsPageProps> = async () => {
  const datasets = getDatasetsSync();
  
  return {
    props: {
      datasets,
      allEndpoints: getAllEndpoints(datasets),
      allCollections: getAllCollections(datasets),
    },
  };
};

// ============================================================
// 页面组件
// ============================================================

export default function DatasetsPage({ datasets, allEndpoints, allCollections }: DatasetsPageProps) {
  const router = useRouter();
  
  // 过滤状态
  const [filters, setFilters] = useState<FilterState>(initialFilterState);
  
  // 从 URL 查询参数初始化过滤状态
  useEffect(() => {
    if (router.isReady) {
      const queryFilters = parseQueryFilters(router.query);
      setFilters({
        ...initialFilterState,
        ...queryFilters,
      });
    }
  }, [router.isReady, router.query]);
  
  // 筛选后的数据集
  const filteredDatasets = useMemo(() => {
    return filterDatasets(datasets, filters);
  }, [datasets, filters]);
  
  // 更新过滤器并同步到 URL
  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    
    // 构建查询参数（只包含非空值）
    const query: Record<string, string | string[]> = {};
    if (newFilters.search) query.search = newFilters.search;
    if (newFilters.omics.length > 0) query.omics = newFilters.omics;
    if (newFilters.status.length > 0) query.status = newFilters.status;
    if (newFilters.endpoints.length > 0) query.endpoints = newFilters.endpoints;
    if (newFilters.collections.length > 0) query.collections = newFilters.collections;
    
    // 更新 URL（不刷新页面）
    router.replace(
      { pathname: '/datasets', query },
      undefined,
      { shallow: true }
    );
  };
  
  return (
    <Layout title="数据集列表 - OmicsDB">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-100">数据集列表</h1>
          <p className="text-slate-400 mt-2">
            共 {datasets.length} 个数据集，当前显示 {filteredDatasets.length} 个
          </p>
        </div>
        
        {/* 主内容区：左侧过滤器 + 右侧表格 */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* 左侧：过滤器面板 */}
          <aside className="lg:w-80 flex-shrink-0">
            <div className="sticky top-24">
              <FilterPanel
                filters={filters}
                onChange={handleFilterChange}
                endpoints={allEndpoints}
                collections={allCollections}
              />
            </div>
          </aside>
          
          {/* 右侧：数据表格 */}
          <main className="flex-1 min-w-0">
            <DatasetTable datasets={filteredDatasets} />
          </main>
        </div>
      </div>
    </Layout>
  );
}
