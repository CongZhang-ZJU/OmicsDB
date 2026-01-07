/**
 * 数据校验脚本
 * 
 * 功能：检查 data/datasets.json 的数据完整性与一致性
 * 
 * 使用方法：
 *   cd scripts
 *   npx tsx validate.ts
 * 
 * 或通过 npm script：
 *   npm run validate
 * 
 * 校验规则：
 *   1. accession 必填且唯一
 *   2. omics 必须是合法枚举值
 *   3. curation_status 必须是合法枚举值（如果有）
 *   4. URL 必须是合法格式（如果有）
 *   5. 数字字段必须是非负整数（如果有）
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { Dataset, isValidOmics, isValidCurationStatus, OMICS_TYPES, CURATION_STATUS } from './schema.js';

// ============================================================
// 路径配置
// ============================================================

// 获取当前脚本所在目录（ES Module 兼容写法）
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 定义输入文件路径
const JSON_INPUT_PATH = join(__dirname, '../data/datasets.json');

// ============================================================
// 校验结果类型
// ============================================================

/**
 * 单条校验错误
 */
interface ValidationError {
  accession: string;  // 出错的数据集编号
  field: string;      // 出错的字段名
  message: string;    // 错误描述
  severity: 'error' | 'warning';  // 严重程度
}

/**
 * 校验统计
 */
interface ValidationStats {
  total: number;      // 总记录数
  valid: number;      // 有效记录数
  errors: number;     // 错误数
  warnings: number;   // 警告数
}

// ============================================================
// 校验函数
// ============================================================

/**
 * 校验 URL 格式
 * 
 * @param url - 待校验的 URL 字符串
 * @returns 是否为合法 URL
 */
function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * 校验单条数据集记录
 * 
 * @param dataset - 数据集对象
 * @param index - 记录索引（用于提示）
 * @returns 校验错误列表
 */
function validateDataset(dataset: Dataset, index: number): ValidationError[] {
  const errors: ValidationError[] = [];
  const accession = dataset.accession || `[第${index + 1}条记录]`;
  
  // ========== 必填字段校验 ==========
  
  // accession 必填
  if (!dataset.accession || dataset.accession.trim() === '') {
    errors.push({
      accession,
      field: 'accession',
      message: 'accession 字段必填',
      severity: 'error',
    });
  }
  
  // omics 必填且必须是合法值
  if (!dataset.omics) {
    errors.push({
      accession,
      field: 'omics',
      message: 'omics 字段必填',
      severity: 'error',
    });
  } else if (!isValidOmics(dataset.omics)) {
    errors.push({
      accession,
      field: 'omics',
      message: `omics 值 "${dataset.omics}" 不合法，允许值：${OMICS_TYPES.join(', ')}`,
      severity: 'error',
    });
  }
  
  // ========== 枚举字段校验 ==========
  
  // curation_status 如果有值则必须合法
  if (dataset.curation_status && !isValidCurationStatus(dataset.curation_status)) {
    errors.push({
      accession,
      field: 'curation_status',
      message: `curation_status 值 "${dataset.curation_status}" 不合法，允许值：${CURATION_STATUS.join(', ')}`,
      severity: 'error',
    });
  }
  
  // ========== 数字字段校验 ==========
  
  // tumor_n 如果有值则必须是非负整数
  if (dataset.tumor_n !== undefined) {
    if (typeof dataset.tumor_n !== 'number' || dataset.tumor_n < 0 || !Number.isInteger(dataset.tumor_n)) {
      errors.push({
        accession,
        field: 'tumor_n',
        message: `tumor_n 值 "${dataset.tumor_n}" 不合法，必须是非负整数`,
        severity: 'error',
      });
    }
  }
  
  // normal_n 如果有值则必须是非负整数
  if (dataset.normal_n !== undefined) {
    if (typeof dataset.normal_n !== 'number' || dataset.normal_n < 0 || !Number.isInteger(dataset.normal_n)) {
      errors.push({
        accession,
        field: 'normal_n',
        message: `normal_n 值 "${dataset.normal_n}" 不合法，必须是非负整数`,
        severity: 'error',
      });
    }
  }
  
  // ========== URL 字段校验 ==========
  
  if (dataset.links) {
    // geo_url
    if (dataset.links.geo_url && !isValidUrl(dataset.links.geo_url)) {
      errors.push({
        accession,
        field: 'links.geo_url',
        message: `geo_url 值 "${dataset.links.geo_url}" 不是合法的 URL`,
        severity: 'error',
      });
    }
    
    // primary_url
    if (dataset.links.primary_url && !isValidUrl(dataset.links.primary_url)) {
      errors.push({
        accession,
        field: 'links.primary_url',
        message: `primary_url 值 "${dataset.links.primary_url}" 不是合法的 URL`,
        severity: 'error',
      });
    }
    
    // download_url
    if (dataset.links.download_url && !isValidUrl(dataset.links.download_url)) {
      errors.push({
        accession,
        field: 'links.download_url',
        message: `download_url 值 "${dataset.links.download_url}" 不是合法的 URL`,
        severity: 'error',
      });
    }
    
    // attachments 中的每个 URL
    if (dataset.links.attachments) {
      dataset.links.attachments.forEach((url, i) => {
        if (!isValidUrl(url)) {
          errors.push({
            accession,
            field: `links.attachments[${i}]`,
            message: `附件链接 "${url}" 不是合法的 URL`,
            severity: 'warning',
          });
        }
      });
    }
  }
  
  // ========== 数组字段校验 ==========
  
  // endpoints 应该是数组
  if (dataset.endpoints && !Array.isArray(dataset.endpoints)) {
    errors.push({
      accession,
      field: 'endpoints',
      message: 'endpoints 应该是数组',
      severity: 'error',
    });
  }
  
  // issue_tags 应该是数组
  if (dataset.issue_tags && !Array.isArray(dataset.issue_tags)) {
    errors.push({
      accession,
      field: 'issue_tags',
      message: 'issue_tags 应该是数组',
      severity: 'error',
    });
  }
  
  // collections 应该是数组
  if (dataset.collections && !Array.isArray(dataset.collections)) {
    errors.push({
      accession,
      field: 'collections',
      message: 'collections 应该是数组',
      severity: 'error',
    });
  }
  
  // ========== 建议性警告 ==========
  
  // 如果有 tumor_n 但没有 disease，给出警告
  if (dataset.tumor_n !== undefined && !dataset.disease) {
    errors.push({
      accession,
      field: 'disease',
      message: '有 tumor_n 但缺少 disease 字段，建议补充',
      severity: 'warning',
    });
  }
  
  // 如果没有任何链接，给出警告
  if (!dataset.links || (!dataset.links.geo_url && !dataset.links.primary_url)) {
    errors.push({
      accession,
      field: 'links',
      message: '缺少数据来源链接（geo_url 或 primary_url），建议补充',
      severity: 'warning',
    });
  }
  
  return errors;
}

/**
 * 检查 accession 唯一性
 * 
 * @param datasets - 数据集列表
 * @returns 重复的 accession 错误列表
 */
function checkDuplicates(datasets: Dataset[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const seen = new Map<string, number>();  // accession -> 第一次出现的索引
  
  datasets.forEach((dataset, index) => {
    if (!dataset.accession) return;
    
    if (seen.has(dataset.accession)) {
      const firstIndex = seen.get(dataset.accession)!;
      errors.push({
        accession: dataset.accession,
        field: 'accession',
        message: `accession "${dataset.accession}" 重复（首次出现在第 ${firstIndex + 1} 条记录）`,
        severity: 'error',
      });
    } else {
      seen.set(dataset.accession, index);
    }
  });
  
  return errors;
}

// ============================================================
// 主程序
// ============================================================

/**
 * 主函数：执行数据校验
 */
function main(): void {
  console.log('🔍 开始校验数据...\n');
  
  // 检查输入文件是否存在
  if (!existsSync(JSON_INPUT_PATH)) {
    console.error(`❌ 错误：找不到数据文件 ${JSON_INPUT_PATH}`);
    console.error('请先运行导入脚本：npm run import');
    process.exit(1);
  }
  
  // 读取 JSON 文件
  console.log(`📂 读取文件：${JSON_INPUT_PATH}`);
  const jsonContent = readFileSync(JSON_INPUT_PATH, 'utf-8');
  
  // 解析 JSON
  let datasets: Dataset[];
  try {
    datasets = JSON.parse(jsonContent);
  } catch (e) {
    console.error(`❌ 错误：JSON 解析失败`);
    console.error(e);
    process.exit(1);
  }
  
  if (!Array.isArray(datasets)) {
    console.error(`❌ 错误：数据格式不正确，应该是数组`);
    process.exit(1);
  }
  
  console.log(`📊 共 ${datasets.length} 条记录\n`);
  
  // 收集所有错误
  const allErrors: ValidationError[] = [];
  
  // 逐条校验
  datasets.forEach((dataset, index) => {
    const errors = validateDataset(dataset, index);
    allErrors.push(...errors);
  });
  
  // 检查重复
  const duplicateErrors = checkDuplicates(datasets);
  allErrors.push(...duplicateErrors);
  
  // 统计
  const stats: ValidationStats = {
    total: datasets.length,
    valid: 0,
    errors: allErrors.filter(e => e.severity === 'error').length,
    warnings: allErrors.filter(e => e.severity === 'warning').length,
  };
  
  // 计算有效记录数（没有 error 级别问题的记录）
  const accessionsWithErrors = new Set(
    allErrors.filter(e => e.severity === 'error').map(e => e.accession)
  );
  stats.valid = datasets.filter(d => !accessionsWithErrors.has(d.accession)).length;
  
  // 输出错误信息
  if (allErrors.length > 0) {
    console.log('📋 校验结果：\n');
    
    // 先输出错误
    const errors = allErrors.filter(e => e.severity === 'error');
    if (errors.length > 0) {
      console.log('❌ 错误：');
      errors.forEach(e => {
        console.log(`   [${e.accession}] ${e.field}: ${e.message}`);
      });
      console.log('');
    }
    
    // 再输出警告
    const warnings = allErrors.filter(e => e.severity === 'warning');
    if (warnings.length > 0) {
      console.log('⚠️  警告：');
      warnings.forEach(e => {
        console.log(`   [${e.accession}] ${e.field}: ${e.message}`);
      });
      console.log('');
    }
  }
  
  // 输出统计
  console.log('📊 统计：');
  console.log(`   总记录数：${stats.total}`);
  console.log(`   有效记录：${stats.valid}`);
  console.log(`   错误数量：${stats.errors}`);
  console.log(`   警告数量：${stats.warnings}`);
  console.log('');
  
  // 根据结果退出
  if (stats.errors > 0) {
    console.log('❌ 校验失败！请修复上述错误后重试。');
    process.exit(1);
  } else if (stats.warnings > 0) {
    console.log('⚠️  校验通过（有警告），建议关注上述警告信息。');
    process.exit(0);
  } else {
    console.log('✅ 校验通过！所有数据格式正确。');
    process.exit(0);
  }
}

// 执行主函数
main();
