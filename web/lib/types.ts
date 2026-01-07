/**
 * 数据类型定义
 * 
 * 本文件定义了前端使用的数据类型，与 scripts/schema.ts 保持一致
 */

// ============================================================
// 枚举定义
// ============================================================

/**
 * 组学类型
 * 用于分类数据集属于哪种组学技术
 */
export const OMICS_TYPES = [
  'bulk_rnaseq',   // Bulk RNA 测序
  'microarray',    // 基因芯片
  'scRNA',         // 单细胞 RNA 测序
  'spatial',       // 空间转录组
  'atac',          // ATAC-seq
  'hic',           // Hi-C
  'chip',          // ChIP-seq
  'methylation',   // 甲基化测序
  'proteomics',    // 蛋白质组
] as const;

export type OmicsType = typeof OMICS_TYPES[number];

/**
 * 整理状态
 */
export const CURATION_STATUS = [
  'processed',  // 已处理完毕
  'pending',    // 待处理
  'issue',      // 存在问题
] as const;

export type CurationStatus = typeof CURATION_STATUS[number];

// ============================================================
// 组学类型显示配置
// ============================================================

/**
 * 组学类型的显示名称与颜色
 */
export const OMICS_CONFIG: Record<OmicsType, { label: string; color: string }> = {
  bulk_rnaseq: { label: 'Bulk RNA-seq', color: 'primary' },
  microarray: { label: 'Microarray', color: 'accent' },
  scRNA: { label: 'scRNA-seq', color: 'success' },
  spatial: { label: 'Spatial', color: 'warning' },
  atac: { label: 'ATAC-seq', color: 'error' },
  hic: { label: 'Hi-C', color: 'neutral' },
  chip: { label: 'ChIP-seq', color: 'primary' },
  methylation: { label: 'Methylation', color: 'accent' },
  proteomics: { label: 'Proteomics', color: 'success' },
};

/**
 * 状态的显示名称与颜色
 */
export const STATUS_CONFIG: Record<CurationStatus, { label: string; color: string }> = {
  processed: { label: '已处理', color: 'success' },
  pending: { label: '待处理', color: 'warning' },
  issue: { label: '有问题', color: 'error' },
};

// ============================================================
// 数据结构
// ============================================================

/**
 * 数据集链接
 */
export interface DatasetLinks {
  geo_url?: string;       // GEO 链接
  primary_url?: string;   // 主要来源链接
  download_url?: string;  // 下载链接
  attachments?: string[]; // 附件列表
}

/**
 * 数据集完整结构
 */
export interface Dataset {
  accession: string;              // 主键
  omics: OmicsType;               // 组学类型
  organism?: string;              // 物种
  disease?: string;               // 疾病
  platform?: string;              // 平台
  tumor_n?: number;               // 肿瘤样本数
  normal_n?: number;              // 正常样本数
  endpoints?: string[];           // 结局信息
  curation_status?: CurationStatus; // 整理状态
  issue_tags?: string[];          // 问题标签
  links?: DatasetLinks;           // 相关链接
  notes?: string;                 // 备注
  collections?: string[];         // 专题集合
  paper_doi?: string;             // 论文 DOI
  paper_title?: string;           // 论文标题
}

// ============================================================
// 过滤器状态
// ============================================================

/**
 * 列表页过滤器状态
 */
export interface FilterState {
  search: string;                  // 搜索关键词
  omics: OmicsType[];              // 组学类型过滤
  status: CurationStatus[];        // 状态过滤
  endpoints: string[];             // 结局信息过滤
  collections: string[];           // 专题集合过滤
}

/**
 * 初始过滤器状态
 */
export const initialFilterState: FilterState = {
  search: '',
  omics: [],
  status: [],
  endpoints: [],
  collections: [],
};
