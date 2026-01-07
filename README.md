# OmicsDB

OmicsDB 是一个多组学数据集整理平台，用于整理已发表文献中使用的多组学数据集（bulk RNA-seq、scRNA-seq、空间转录组、ATAC-seq、Hi-C、ChIP-seq、甲基化、蛋白质组等），提供可检索、可筛选、可分享的网页界面。

## 项目结构

```
multiomicsDatasets/
├── README.md           # 本文件：项目说明与字段定义
├── imports/            # CSV 导入入口（用于批量添加/更新数据）
│   └── datasets.csv    # 主数据导入文件
├── data/               # 标准化后的数据文件
│   └── datasets.json   # 由导入脚本生成的标准化数据
├── scripts/            # 工具脚本
│   ├── import_csv.ts   # CSV → JSON 导入脚本
│   └── validate.ts     # 数据校验脚本
└── web/                # 静态网站源码
    └── ...             # Next.js 静态站
```

## 字段说明（Dataset Schema）

每条记录以 `accession`（数据集编号）为主键，字段定义如下：

| 字段名 | 类型 | 必填 | 说明 | 示例 |
|--------|------|------|------|------|
| `accession` | string | ✓ | 数据集主编号（GEO/ArrayExpress/TCGA/ICGC等） | `GSE76427`, `TCGA-LIHC` |
| `omics` | enum | ✓ | 组学类型 | `bulk_rnaseq`, `microarray`, `scRNA`, `spatial`, `proteomics` |
| `organism` | string |  | 物种，默认 `human` | `human`, `mouse` |
| `disease` | string |  | 疾病/队列主题 | `HCC`, `LUAD` |
| `platform` | string |  | 芯片/测序平台 | `GPL570`, `Illumina HiSeq` |
| `tumor_n` | number |  | 肿瘤样本数 | `115` |
| `normal_n` | number |  | 正常/癌旁样本数 | `52` |
| `endpoints` | string[] |  | 结局/临床信息字段（逗号分隔） | `OS,RFS,TNM,BCLC` |
| `curation_status` | enum |  | 整理状态 | `processed`, `pending`, `issue` |
| `issue_tags` | string[] |  | 问题标签（逗号分隔） | `negative_values,batch_effect` |
| `geo_url` | url |  | GEO 页面链接 | `https://www.ncbi.nlm.nih.gov/geo/...` |
| `primary_url` | url |  | 主要来源链接（非 GEO 时使用） | `https://portal.gdc.cancer.gov/...` |
| `download_url` | url |  | 数据下载链接 | `http://lifeome.net:809/#/download` |
| `attachments` | string |  | 附件链接（多个用竖线分隔） | `file1.xlsx|file2.csv` |
| `notes` | string |  | 自由文本备注 | `配对样本，有TNM分期信息` |
| `collections` | string[] |  | 所属专题集合（逗号分隔） | `immunotherapy,spatial` |
| `paper_doi` | string |  | 相关论文 DOI | `10.1016/j.cell.2019.10.003` |
| `paper_title` | string |  | 论文标题 | `Integrated Proteogenomic...` |

### omics 枚举值

| 值 | 说明 |
|----|------|
| `bulk_rnaseq` | Bulk RNA 测序 |
| `microarray` | 基因芯片 |
| `scRNA` | 单细胞 RNA 测序 |
| `spatial` | 空间转录组 |
| `atac` | ATAC-seq |
| `hic` | Hi-C |
| `chip` | ChIP-seq |
| `methylation` | 甲基化测序 |
| `proteomics` | 蛋白质组 |

### curation_status 枚举值

| 值 | 说明 |
|----|------|
| `processed` | 已处理完毕 |
| `pending` | 待处理 |
| `issue` | 存在问题需关注 |

## 如何新增/更新数据

### 方法一：编辑 CSV 文件

1. 编辑 `imports/datasets.csv`，按表头格式添加新行
2. 运行导入脚本：`npm run import`（或 `pnpm run import`）
3. 运行校验脚本：`npm run validate`
4. 提交 PR

### 方法二：直接编辑 JSON（高级用户）

直接编辑 `data/datasets.json`，注意保持格式一致。

## 本地开发

```bash
# 安装依赖
cd web && pnpm install

# 启动开发服务器
pnpm dev

# 构建静态站点
pnpm build

# 运行导入脚本
cd scripts && npx tsx import_csv.ts

# 运行校验脚本
cd scripts && npx tsx validate.ts
```

## 部署

### 自动部署（推荐）

项目已配置 GitHub Actions 自动部署：

1. Fork 或推送本仓库到 GitHub
2. 进入仓库 Settings → Pages
3. Source 选择 "GitHub Actions"
4. 推送代码到 `main` 分支即可自动触发部署

工作流文件：`.github/workflows/deploy.yml`

### 手动部署

```bash
# 1. 导入数据
cd scripts && npm install && npm run import && npm run validate

# 2. 构建网站
cd ../web && npm install && npm run build

# 3. 部署 out/ 目录到你的静态托管服务
```

## 参考项目

- [BiocPy/scrnaseq](https://github.com/BiocPy/scrnaseq) - Python 单细胞数据集包，强调统一元数据与可搜索
- [hemberg-lab/scRNA.seq.datasets](https://github.com/hemberg-lab/scRNA.seq.datasets) - MkDocs 静态站，表格式清单维护

## License

MIT
