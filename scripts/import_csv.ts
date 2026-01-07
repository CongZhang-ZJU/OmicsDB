/**
 * CSV 导入脚本
 * 
 * 功能：将 imports/datasets.csv 转换为标准化的 data/datasets.json
 * 
 * 使用方法：
 *   cd scripts
 *   npx tsx import_csv.ts
 * 
 * 或通过 npm script：
 *   npm run import
 * 
 * 输入：../imports/datasets.csv
 * 输出：../data/datasets.json
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { parse } from 'csv-parse/sync';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { Dataset, isValidOmics, isValidCurationStatus, OmicsType, CurationStatus } from './schema.js';

// ============================================================
// 路径配置
// ============================================================

// 获取当前脚本所在目录（ES Module 兼容写法）
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 定义输入输出文件路径
const CSV_INPUT_PATH = join(__dirname, '../imports/datasets.csv');   // CSV 输入文件
const JSON_OUTPUT_PATH = join(__dirname, '../data/datasets.json');   // JSON 输出文件

// ============================================================
// 辅助函数
// ============================================================

/**
 * 清理字符串：去除 HTML 标签和多余空白
 * 
 * @param value - 原始字符串（可能包含语雀导出的 font 标签等）
 * @returns 清理后的纯文本字符串
 * 
 * @example
 * cleanString('<font style="color:rgb(64,64,64);">GSE76427</font>');
 * // 返回 'GSE76427'
 */
function cleanString(value: string | undefined | null): string {
  if (!value) return '';
  
  // 移除所有 HTML 标签（如 <font>、<br/>、<strong> 等）
  let cleaned = value.replace(/<[^>]*>/g, '');
  
  // 移除多余空白并 trim
  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  
  return cleaned;
}

/**
 * 解析数组字段：将逗号分隔的字符串转为数组
 * 
 * @param value - 逗号分隔的字符串（如 "OS,RFS,TNM"）
 * @returns 字符串数组
 * 
 * @example
 * parseArrayField('OS, RFS, TNM');
 * // 返回 ['OS', 'RFS', 'TNM']
 */
function parseArrayField(value: string | undefined | null): string[] {
  if (!value) return [];
  
  const cleaned = cleanString(value);
  if (!cleaned) return [];
  
  // 按逗号分隔，并过滤空值
  return cleaned
    .split(',')
    .map(item => item.trim())
    .filter(item => item.length > 0);
}

/**
 * 解析附件字段：将竖线分隔的字符串转为数组
 * 
 * @param value - 竖线分隔的字符串（如 "file1.xlsx|file2.csv"）
 * @returns 附件链接数组
 */
function parseAttachments(value: string | undefined | null): string[] {
  if (!value) return [];
  
  const cleaned = cleanString(value);
  if (!cleaned) return [];
  
  return cleaned
    .split('|')
    .map(item => item.trim())
    .filter(item => item.length > 0);
}

/**
 * 解析数字字段：将字符串转为数字
 * 
 * @param value - 数字字符串（可能包含中文描述如 "115 癌症样本"）
 * @returns 解析出的数字，无法解析则返回 undefined
 * 
 * @example
 * parseNumber('115');           // 返回 115
 * parseNumber('115 癌症样本');   // 返回 115
 * parseNumber('');              // 返回 undefined
 */
function parseNumber(value: string | undefined | null): number | undefined {
  if (!value) return undefined;
  
  const cleaned = cleanString(value);
  if (!cleaned) return undefined;
  
  // 尝试提取第一个数字
  const match = cleaned.match(/\d+/);
  if (match) {
    const num = parseInt(match[0], 10);
    return isNaN(num) ? undefined : num;
  }
  
  return undefined;
}

/**
 * 解析并验证 omics 字段
 * 
 * @param value - omics 类型字符串
 * @returns 合法的 OmicsType 或 undefined
 */
function parseOmics(value: string | undefined | null): OmicsType | undefined {
  const cleaned = cleanString(value).toLowerCase();
  if (!cleaned) return undefined;
  
  // 尝试标准化常见变体写法
  const mapping: Record<string, OmicsType> = {
    'bulk_rnaseq': 'bulk_rnaseq',
    'rnaseq': 'bulk_rnaseq',
    'rna-seq': 'bulk_rnaseq',
    'microarray': 'microarray',
    'array': 'microarray',
    'scrna': 'scRNA',
    'sc-rna': 'scRNA',
    'single-cell': 'scRNA',
    'spatial': 'spatial',
    'st': 'spatial',
    'atac': 'atac',
    'atac-seq': 'atac',
    'hic': 'hic',
    'hi-c': 'hic',
    'chip': 'chip',
    'chip-seq': 'chip',
    'methylation': 'methylation',
    'proteomics': 'proteomics',
    'protein': 'proteomics',
  };
  
  if (mapping[cleaned]) {
    return mapping[cleaned];
  }
  
  if (isValidOmics(cleaned)) {
    return cleaned as OmicsType;
  }
  
  return undefined;
}

/**
 * 解析并验证 curation_status 字段
 * 
 * @param value - 状态字符串
 * @returns 合法的 CurationStatus 或 undefined
 */
function parseCurationStatus(value: string | undefined | null): CurationStatus | undefined {
  const cleaned = cleanString(value).toLowerCase();
  if (!cleaned) return undefined;
  
  // 尝试标准化常见变体写法
  const mapping: Record<string, CurationStatus> = {
    'processed': 'processed',
    '已处理': 'processed',
    '处理完毕': 'processed',
    'done': 'processed',
    'pending': 'pending',
    '待处理': 'pending',
    'todo': 'pending',
    'issue': 'issue',
    '有问题': 'issue',
    '存在问题': 'issue',
  };
  
  if (mapping[cleaned]) {
    return mapping[cleaned];
  }
  
  if (isValidCurationStatus(cleaned)) {
    return cleaned as CurationStatus;
  }
  
  return undefined;
}

/**
 * 验证 URL 格式
 * 
 * @param value - URL 字符串
 * @returns 合法的 URL 或 undefined
 */
function parseUrl(value: string | undefined | null): string | undefined {
  const cleaned = cleanString(value);
  if (!cleaned) return undefined;
  
  // 简单的 URL 格式验证
  if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) {
    return cleaned;
  }
  
  return undefined;
}

// ============================================================
// CSV 行类型定义
// ============================================================

/**
 * CSV 行的原始数据结构
 * 对应 imports/datasets.csv 的列
 */
interface CsvRow {
  accession?: string;
  omics?: string;
  organism?: string;
  disease?: string;
  platform?: string;
  tumor_n?: string;
  normal_n?: string;
  endpoints?: string;
  curation_status?: string;
  issue_tags?: string;
  geo_url?: string;
  primary_url?: string;
  download_url?: string;
  attachments?: string;
  notes?: string;
  collections?: string;
  paper_doi?: string;
  paper_title?: string;
}

// ============================================================
// 主转换函数
// ============================================================

/**
 * 将 CSV 行转换为标准化的 Dataset 对象
 * 
 * @param row - CSV 行数据
 * @param rowIndex - 行号（用于错误提示）
 * @returns Dataset 对象或 null（如果行无效）
 */
function convertRow(row: CsvRow, rowIndex: number): Dataset | null {
  // 清理并获取 accession（主键，必填）
  const accession = cleanString(row.accession);
  
  // 如果没有 accession，跳过该行
  if (!accession) {
    console.warn(`⚠️  第 ${rowIndex + 2} 行：缺少 accession，已跳过`);
    return null;
  }
  
  // 解析 omics（必填）
  const omics = parseOmics(row.omics);
  if (!omics) {
    console.warn(`⚠️  第 ${rowIndex + 2} 行 (${accession})：omics 值无效或缺失，设为 undefined`);
  }
  
  // 构建 Dataset 对象
  const dataset: Dataset = {
    accession,
    omics: omics || 'bulk_rnaseq', // 默认值
  };
  
  // 解析可选字段
  const organism = cleanString(row.organism);
  if (organism) dataset.organism = organism;
  
  const disease = cleanString(row.disease);
  if (disease) dataset.disease = disease;
  
  const platform = cleanString(row.platform);
  if (platform) dataset.platform = platform;
  
  const tumor_n = parseNumber(row.tumor_n);
  if (tumor_n !== undefined) dataset.tumor_n = tumor_n;
  
  const normal_n = parseNumber(row.normal_n);
  if (normal_n !== undefined) dataset.normal_n = normal_n;
  
  const endpoints = parseArrayField(row.endpoints);
  if (endpoints.length > 0) dataset.endpoints = endpoints;
  
  const curation_status = parseCurationStatus(row.curation_status);
  if (curation_status) dataset.curation_status = curation_status;
  
  const issue_tags = parseArrayField(row.issue_tags);
  if (issue_tags.length > 0) dataset.issue_tags = issue_tags;
  
  // 解析链接
  const geo_url = parseUrl(row.geo_url);
  const primary_url = parseUrl(row.primary_url);
  const download_url = parseUrl(row.download_url);
  const attachments = parseAttachments(row.attachments);
  
  if (geo_url || primary_url || download_url || attachments.length > 0) {
    dataset.links = {};
    if (geo_url) dataset.links.geo_url = geo_url;
    if (primary_url) dataset.links.primary_url = primary_url;
    if (download_url) dataset.links.download_url = download_url;
    if (attachments.length > 0) dataset.links.attachments = attachments;
  }
  
  const notes = cleanString(row.notes);
  if (notes) dataset.notes = notes;
  
  const collections = parseArrayField(row.collections);
  if (collections.length > 0) dataset.collections = collections;
  
  const paper_doi = cleanString(row.paper_doi);
  if (paper_doi) dataset.paper_doi = paper_doi;
  
  const paper_title = cleanString(row.paper_title);
  if (paper_title) dataset.paper_title = paper_title;
  
  return dataset;
}

// ============================================================
// 主程序
// ============================================================

/**
 * 主函数：执行 CSV 导入
 */
function main(): void {
  console.log('🚀 开始导入 CSV 数据...\n');
  
  // 检查输入文件是否存在
  if (!existsSync(CSV_INPUT_PATH)) {
    console.error(`❌ 错误：找不到输入文件 ${CSV_INPUT_PATH}`);
    console.error('请确保 imports/datasets.csv 文件存在');
    process.exit(1);
  }
  
  // 读取 CSV 文件
  console.log(`📂 读取文件：${CSV_INPUT_PATH}`);
  const csvContent = readFileSync(CSV_INPUT_PATH, 'utf-8');
  
  // 解析 CSV
  const rows: CsvRow[] = parse(csvContent, {
    columns: true,             // 使用第一行作为列名
    skip_empty_lines: true,    // 跳过空行
    trim: true,                // 去除字段首尾空白
    bom: true,                 // 处理 BOM 标记
    relax_column_count: true,  // 允许列数不一致（缺失的列会填充为空）
  });
  
  console.log(`📊 共读取 ${rows.length} 行数据\n`);
  
  // 转换每一行
  const datasets: Dataset[] = [];
  const seenAccessions = new Set<string>();
  
  for (let i = 0; i < rows.length; i++) {
    const dataset = convertRow(rows[i], i);
    
    if (dataset) {
      // 检查 accession 是否重复
      if (seenAccessions.has(dataset.accession)) {
        console.warn(`⚠️  第 ${i + 2} 行：accession "${dataset.accession}" 重复，已跳过`);
        continue;
      }
      
      seenAccessions.add(dataset.accession);
      datasets.push(dataset);
    }
  }
  
  console.log(`\n✅ 成功转换 ${datasets.length} 条记录`);
  
  // 写入 JSON 文件
  const jsonOutput = JSON.stringify(datasets, null, 2);
  writeFileSync(JSON_OUTPUT_PATH, jsonOutput, 'utf-8');
  
  console.log(`💾 已保存到：${JSON_OUTPUT_PATH}`);
  console.log('\n🎉 导入完成！');
}

// 执行主函数
main();
