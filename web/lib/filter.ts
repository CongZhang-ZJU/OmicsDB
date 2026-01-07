/**
 * 过滤器逻辑模块
 * 
 * 本模块提供数据集列表的过滤功能
 */

import { Dataset, FilterState } from './types';

/**
 * 根据过滤条件筛选数据集
 * 
 * @param datasets - 原始数据集列表
 * @param filters - 过滤条件
 * @returns 筛选后的数据集列表
 * 
 * @example
 * const filtered = filterDatasets(datasets, {
 *   search: 'GSE',
 *   omics: ['microarray'],
 *   status: ['processed'],
 *   endpoints: ['OS'],
 *   collections: [],
 * });
 */
export function filterDatasets(datasets: Dataset[], filters: FilterState): Dataset[] {
  return datasets.filter(dataset => {
    // ========== 搜索关键词匹配 ==========
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const searchableFields = [
        dataset.accession,
        dataset.disease,
        dataset.platform,
        dataset.notes,
        dataset.paper_title,
      ].filter(Boolean).map(s => s!.toLowerCase());
      
      const matchesSearch = searchableFields.some(field => 
        field.includes(searchLower)
      );
      
      if (!matchesSearch) return false;
    }
    
    // ========== 组学类型过滤 ==========
    if (filters.omics.length > 0) {
      if (!filters.omics.includes(dataset.omics)) {
        return false;
      }
    }
    
    // ========== 状态过滤 ==========
    if (filters.status.length > 0) {
      if (!dataset.curation_status || !filters.status.includes(dataset.curation_status)) {
        return false;
      }
    }
    
    // ========== 结局信息过滤 ==========
    if (filters.endpoints.length > 0) {
      if (!dataset.endpoints || !filters.endpoints.some(ep => dataset.endpoints!.includes(ep))) {
        return false;
      }
    }
    
    // ========== 专题集合过滤 ==========
    if (filters.collections.length > 0) {
      if (!dataset.collections || !filters.collections.some(c => dataset.collections!.includes(c))) {
        return false;
      }
    }
    
    return true;
  });
}

/**
 * 从 URL 查询参数解析过滤状态
 * 
 * @param query - URL 查询参数对象
 * @returns 过滤状态
 */
export function parseQueryFilters(query: Record<string, string | string[] | undefined>): Partial<FilterState> {
  const filters: Partial<FilterState> = {};
  
  // 搜索关键词
  if (query.search && typeof query.search === 'string') {
    filters.search = query.search;
  }
  
  // 组学类型
  if (query.omics) {
    const omicsArray = Array.isArray(query.omics) ? query.omics : [query.omics];
    filters.omics = omicsArray as FilterState['omics'];
  }
  
  // 状态
  if (query.status) {
    const statusArray = Array.isArray(query.status) ? query.status : [query.status];
    filters.status = statusArray as FilterState['status'];
  }
  
  // 结局信息
  if (query.endpoints) {
    const endpointsArray = Array.isArray(query.endpoints) ? query.endpoints : [query.endpoints];
    filters.endpoints = endpointsArray;
  }
  
  // 专题集合
  if (query.collections) {
    const collectionsArray = Array.isArray(query.collections) ? query.collections : [query.collections];
    filters.collections = collectionsArray;
  }
  
  return filters;
}
