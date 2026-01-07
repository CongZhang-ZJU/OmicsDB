/**
 * 数据加载模块
 * 
 * 本模块负责加载和处理数据集数据
 * 
 * 使用方法：
 *   import { getDatasets, getDatasetByAccession } from '@/lib/data';
 */

import { Dataset } from './types';

// ============================================================
// 数据加载
// ============================================================

/**
 * 从 data/datasets.json 加载所有数据集
 * 
 * 注意：在静态导出模式下，数据会在构建时加载
 * 
 * @returns 数据集列表
 */
export async function getDatasets(): Promise<Dataset[]> {
  try {
    // 在构建时，从 data 目录读取 JSON 文件
    // 这里使用动态 import 以支持静态导出
    const data = await import('../../data/datasets.json');
    return data.default as Dataset[];
  } catch (error) {
    console.error('加载数据失败:', error);
    return [];
  }
}

/**
 * 获取所有数据集（同步版本，用于静态生成）
 * 
 * @returns 数据集列表
 */
export function getDatasetsSync(): Dataset[] {
  try {
    // 使用 require 进行同步加载
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const data = require('../../data/datasets.json');
    return data as Dataset[];
  } catch (error) {
    console.error('加载数据失败:', error);
    return [];
  }
}

/**
 * 根据 accession 获取单个数据集
 * 
 * @param accession - 数据集编号
 * @returns 数据集对象或 null
 */
export async function getDatasetByAccession(accession: string): Promise<Dataset | null> {
  const datasets = await getDatasets();
  return datasets.find(d => d.accession === accession) || null;
}

/**
 * 获取所有 accession 列表（用于静态路径生成）
 * 
 * @returns accession 列表
 */
export function getAllAccessions(): string[] {
  const datasets = getDatasetsSync();
  return datasets.map(d => d.accession);
}

// ============================================================
// 统计函数
// ============================================================

/**
 * 获取所有唯一的结局字段
 * 
 * @param datasets - 数据集列表
 * @returns 结局字段列表（已去重排序）
 */
export function getAllEndpoints(datasets: Dataset[]): string[] {
  const endpointsSet = new Set<string>();
  
  datasets.forEach(d => {
    d.endpoints?.forEach(e => endpointsSet.add(e));
  });
  
  return Array.from(endpointsSet).sort();
}

/**
 * 获取所有唯一的专题集合
 * 
 * @param datasets - 数据集列表
 * @returns 专题集合列表（已去重排序）
 */
export function getAllCollections(datasets: Dataset[]): string[] {
  const collectionsSet = new Set<string>();
  
  datasets.forEach(d => {
    d.collections?.forEach(c => collectionsSet.add(c));
  });
  
  return Array.from(collectionsSet).sort();
}

/**
 * 按组学类型统计数据集数量
 * 
 * @param datasets - 数据集列表
 * @returns 各类型数量映射
 */
export function countByOmics(datasets: Dataset[]): Record<string, number> {
  const counts: Record<string, number> = {};
  
  datasets.forEach(d => {
    counts[d.omics] = (counts[d.omics] || 0) + 1;
  });
  
  return counts;
}

/**
 * 按状态统计数据集数量
 * 
 * @param datasets - 数据集列表
 * @returns 各状态数量映射
 */
export function countByStatus(datasets: Dataset[]): Record<string, number> {
  const counts: Record<string, number> = {};
  
  datasets.forEach(d => {
    const status = d.curation_status || 'unknown';
    counts[status] = (counts[status] || 0) + 1;
  });
  
  return counts;
}
