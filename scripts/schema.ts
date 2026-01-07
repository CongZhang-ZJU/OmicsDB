/**
 * 数据集 Schema 定义
 * 
 * 本文件定义了多组学数据集的类型结构，用于 TypeScript 类型检查与运行时校验。
 * 
 * 使用方法：
 *   import { Dataset, OMICS_TYPES, CURATION_STATUS } from './schema';
 */

// ============================================================
// 枚举定义：组学类型
// ============================================================

/**
 * 组学类型枚举值
 * 用于分类数据集属于哪种组学技术
 */
export const OMICS_TYPES = [
  'bulk_rnaseq',   // Bulk RNA 测序（如 TCGA、GEO RNA-seq 数据）
  'microarray',    // 基因芯片（如 Affymetrix、Illumina 芯片）
  'scRNA',         // 单细胞 RNA 测序（10x Genomics、Smart-seq2 等）
  'spatial',       // 空间转录组（Visium、Slide-seq 等）
  'atac',          // ATAC-seq（染色质可及性）
  'hic',           // Hi-C（染色质三维构象）
  'chip',          // ChIP-seq（染色质免疫沉淀测序）
  'methylation',   // 甲基化测序（WGBS、RRBS、850K 芯片等）
  'proteomics',    // 蛋白质组（质谱、RPPA 等）
] as const;

// 组学类型的 TypeScript 类型
export type OmicsType = typeof OMICS_TYPES[number];

// ============================================================
// 枚举定义：整理状态
// ============================================================

/**
 * 数据整理状态枚举值
 * 用于标记该数据集的处理进度
 */
export const CURATION_STATUS = [
  'processed',  // 已处理完毕，可直接使用
  'pending',    // 待处理，尚未开始整理
  'issue',      // 存在问题需要关注（如负值、批次效应等）
] as const;

// 整理状态的 TypeScript 类型
export type CurationStatus = typeof CURATION_STATUS[number];

// ============================================================
// 常见结局/临床信息字段
// ============================================================

/**
 * 常见的结局与临床信息字段
 * 用于 endpoints 字段的标准化建议值
 */
export const COMMON_ENDPOINTS = [
  'OS',     // Overall Survival（总生存期）
  'RFS',    // Recurrence-Free Survival（无复发生存期）
  'DFS',    // Disease-Free Survival（无病生存期）
  'PFI',    // Progression-Free Interval（无进展间期）
  'PFS',    // Progression-Free Survival（无进展生存期）
  'DSS',    // Disease-Specific Survival（疾病特异性生存期）
  'TNM',    // TNM 分期信息
  'BCLC',   // 巴塞罗那临床肝癌分期
  'grade',  // 肿瘤分级
  'stage',  // 肿瘤分期（通用）
] as const;

// ============================================================
// 常见问题标签
// ============================================================

/**
 * 常见的问题标签
 * 用于 issue_tags 字段的标准化建议值
 */
export const COMMON_ISSUE_TAGS = [
  'negative_values',     // 表达矩阵含负值
  'batch_effect',        // 存在批次效应
  'missing_survival',    // 缺少生存信息
  'missing_annotation',  // 缺少样本注释
  'low_quality',         // 数据质量较低
  'special_processing',  // 需要特殊处理流程
] as const;

// ============================================================
// 专题集合
// ============================================================

/**
 * 常见的专题集合
 * 用于 collections 字段的标准化建议值
 */
export const COMMON_COLLECTIONS = [
  'immunotherapy',  // 免疫治疗相关
  'spatial',        // 空间转录组专题
  'proteomics',     // 蛋白队列专题
  'paired',         // 配对样本（肿瘤+癌旁）
] as const;

// ============================================================
// 链接结构
// ============================================================

/**
 * 数据集相关链接
 * 存储各类外部链接信息
 */
export interface DatasetLinks {
  geo_url?: string;       // GEO 数据库链接（如 https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE76427）
  primary_url?: string;   // 主要来源链接（非 GEO 时使用，如 TCGA、ArrayExpress）
  download_url?: string;  // 数据下载链接（如 lifeome.net 等第三方站点）
  attachments?: string[]; // 附件链接列表（如补充表格 xlsx、csv 等）
}

// ============================================================
// 论文信息（可选）
// ============================================================

/**
 * 相关论文信息
 * Phase B 可通过 DOI/PMID 自动补齐
 */
export interface PaperInfo {
  paper_doi?: string;    // 论文 DOI（如 10.1016/j.cell.2019.10.003）
  paper_pmid?: string;   // PubMed ID
  paper_title?: string;  // 论文标题
  paper_year?: number;   // 发表年份
}

// ============================================================
// 核心数据结构：Dataset
// ============================================================

/**
 * 数据集完整结构
 * 
 * 以 accession（数据集编号）为主键，一条记录对应一个数据集。
 * 
 * @example
 * const dataset: Dataset = {
 *   accession: 'GSE76427',
 *   omics: 'microarray',
 *   organism: 'human',
 *   disease: 'HCC',
 *   platform: 'Illumina GPL10558',
 *   tumor_n: 115,
 *   normal_n: 52,
 *   endpoints: ['OS', 'RFS', 'TNM', 'BCLC'],
 *   curation_status: 'processed',
 *   issue_tags: [],
 *   links: {
 *     geo_url: 'https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE76427'
 *   },
 *   notes: '配对样本，有TNM/BCLC分期信息',
 *   collections: []
 * };
 */
export interface Dataset {
  // ========== 必填字段 ==========
  
  /** 
   * 数据集主编号（主键）
   * 格式：GEO 编号（GSE*）、ArrayExpress（E-MTAB-*）、TCGA（TCGA-*）、ICGC（ICGC-*）等
   */
  accession: string;
  
  /**
   * 组学类型
   * 取值范围见 OMICS_TYPES
   */
  omics: OmicsType;

  // ========== 生物学信息 ==========
  
  /**
   * 物种
   * 默认值：'human'
   */
  organism?: string;
  
  /**
   * 疾病/队列主题
   * 如 HCC（肝细胞癌）、LUAD（肺腺癌）等
   */
  disease?: string;

  // ========== 技术信息 ==========
  
  /**
   * 芯片/测序平台
   * 如 GPL570、Illumina HiSeq 2500 等
   */
  platform?: string;

  // ========== 样本规模 ==========
  
  /**
   * 肿瘤样本数
   */
  tumor_n?: number;
  
  /**
   * 正常/癌旁样本数
   */
  normal_n?: number;

  // ========== 临床信息 ==========
  
  /**
   * 结局/临床信息字段列表
   * 常见值见 COMMON_ENDPOINTS
   */
  endpoints?: string[];

  // ========== 整理状态 ==========
  
  /**
   * 数据整理状态
   * 取值范围见 CURATION_STATUS
   */
  curation_status?: CurationStatus;
  
  /**
   * 问题标签列表
   * 常见值见 COMMON_ISSUE_TAGS
   */
  issue_tags?: string[];

  // ========== 链接信息 ==========
  
  /**
   * 相关链接
   */
  links?: DatasetLinks;

  // ========== 备注与分类 ==========
  
  /**
   * 自由文本备注
   * 用于记录任何非结构化信息
   */
  notes?: string;
  
  /**
   * 所属专题集合
   * 如 immunotherapy（免疫治疗）、spatial（空间转录组）等
   */
  collections?: string[];

  // ========== 论文信息（可选）==========
  
  /**
   * 相关论文 DOI
   */
  paper_doi?: string;
  
  /**
   * 论文标题
   */
  paper_title?: string;
}

// ============================================================
// 辅助函数
// ============================================================

/**
 * 检查 omics 值是否合法
 * 
 * @param value - 待检查的值
 * @returns 是否为合法的 omics 类型
 * 
 * @example
 * isValidOmics('bulk_rnaseq'); // true
 * isValidOmics('invalid');     // false
 */
export function isValidOmics(value: string): value is OmicsType {
  return OMICS_TYPES.includes(value as OmicsType);
}

/**
 * 检查 curation_status 值是否合法
 * 
 * @param value - 待检查的值
 * @returns 是否为合法的 curation_status
 * 
 * @example
 * isValidCurationStatus('processed'); // true
 * isValidCurationStatus('done');      // false
 */
export function isValidCurationStatus(value: string): value is CurationStatus {
  return CURATION_STATUS.includes(value as CurationStatus);
}
