---
name: OmicsDB (A粒度)
overview: 按“数据集编号（GSE/TCGA/ICGC等）一条记录”构建可在 GitHub Pages 部署的静态网站；支持 CSV 批量导入、统一字段、搜索筛选、详情页外链与状态管理，后续可升级协作与数据库。
todos:
  - id: extract-fields-from-md
    content: 把 `GEO肝癌数据集整理.md` 的字段映射固化为 Dataset schema，并确定最小可用 CSV 表头（A 粒度：accession 一条）
    status: completed
  - id: scaffold-static-site
    content: 创建 web 静态站骨架（列表页/详情页/过滤搜索）并支持从 data/ 加载记录
    status: completed
    dependencies:
      - extract-fields-from-md
  - id: import-and-validate
    content: 实现 CSV→标准化数据文件的导入与校验脚本（含中文逐行注释与使用说明）
    status: completed
    dependencies:
      - extract-fields-from-md
  - id: seed-example-data
    content: 用肝癌示例数据生成一份最小示例数据（20 条）用于演示与测试筛选功能
    status: completed
    dependencies:
      - import-and-validate
  - id: deploy-gh-pages
    content: 配置 GitHub Pages 静态部署与发布说明
    status: completed
    dependencies:
      - scaffold-static-site
---

# 多组学文献数据集整理网页（按 accession 一条记录）

## 关键输入结论
- 记录粒度选择 **A**：按“数据集编号（GSE/TCGA/ICGC 等）一条记录”。
- 参考实现风格：
  - `BiocPy/scrnaseq`：强调统一元数据、可发现（list/search）、可复现（name+version 的思想，我们在 A 粒度下保留可选 `version` 字段但不做拆分）。参考：[BiocPy/scrnaseq](https://github.com/BiocPy/scrnaseq)
  - `hemberg-lab/scRNA.seq.datasets`：MkDocs 静态站 + `website/` 下用 Markdown 表格维护清单，列固定并能挂外链（下载/报告/脚本）。参考：[hemberg-lab/scRNA.seq.datasets](https://github.com/hemberg-lab/scRNA.seq.datasets)，示例清单页：[website/human/pancreas.md](https://github.com/hemberg-lab/scRNA.seq.datasets/blob/master/website/human/pancreas.md)
- 语雀页面本身需要登录（401），已用你导出的 Markdown `GEO肝癌数据集整理.md` 作为示例字段来源。

## Phase A（先快可用）：静态站 + 仓库内数据文件
### 目标
- 让你能把像 `GEO肝癌数据集整理.md` 这样的整理结果，变成**可检索/可筛选/可分享**的网站。
- 不要求登录；新增/修订先走“编辑 CSV/YAML + 提交 PR”。

### 信息架构（页面）
- **`/datasets` 数据集列表页**：
  - 表格列（默认展示）：`accession`、`omics`、`disease`、`platform`、`tumor_n`、`normal_n`、`endpoints(OS/RFS/...)`、`curation_status`。
  - 功能：全文搜索（按 accession/备注/平台/论文标题）、多条件过滤（omics/platform/endpoints/status）、排序（样本数/年份）。
- **`/datasets/[accession]` 数据集详情页**：
  - 展示：样本构成、结局信息、平台、来源链接（GEO/ArrayExpress/TCGA/ICGC/下载站点/附件）、备注与问题标签（如“负值/批次/缺OS”）。
  - 外链区：下载入口、补充表、相关论文链接。
- **`/collections` 专题集合页（可选）**：
  - 用于“免疫治疗集 / 空转(ST) / 蛋白队列”等主题聚合。
- **`/stats` 统计页（可选）**：
  - 按组学类型、平台、结局字段、状态做简单计数。

### 数据模型（以 accession 为主键）
> 注：你要求“代码注释与解说用中文、逐行详细注释并说明用法”，后续实现时会在 schema、导入脚本、页面数据加载处提供逐行中文注释。

- **Dataset（核心表）**：
  - `accession`（主键）：如 `GSE76427` / `TCGA-LIHC` / `ICGC-LIRI-JP` / `E-MTAB-5061`
  - `omics`：`bulk_rnaseq` / `microarray` / `scRNA` / `spatial` / `atac` / `hic` / `chip` / `methylation` / `proteomics` / ...
  - `organism`：默认 `human`（可扩展）
  - `disease`：如 `HCC`
  - `platform`：如 `GPL570`、`Illumina GPL10558` 等
  - `tumor_n`、`normal_n`（可空）
  - `endpoints`：数组，如 `["OS","RFS","PFI","DFS","TNM","BCLC"]`
  - `curation_status`：`processed` / `pending` / `issue`
  - `issue_tags`：数组，如 `negative_values` / `batch_effect` / `missing_survival` 等
  - `links`：结构化链接（geo/arrayexpress/tcga/icgc/pmc/doi/download/attachments/...）
  - `notes`：自由文本
  - `collections`：数组（免疫治疗/空转/蛋白等）
  - `year`（可选）：若能从论文或来源推断
  - `paper_doi`/`paper_pmid`/`paper_title`（可选）：Phase B 可用 DOI/PMID 自动补齐

### 导入与校验
- **导入入口**：`imports/datasets.csv`
- **CSV 建议表头**（最小可用集）：
  - `accession,omics,organism,disease,platform,tumor_n,normal_n,endpoints,curation_status,issue_tags,geo_url,primary_url,download_url,attachments,notes,collections`
- **导入脚本**：`scripts/import_csv.(ts|py)`
  - 功能：CSV → 标准化 JSON/YAML（去 HTML 标签、解析“115癌症+52配对癌旁”等数字、拆分 endpoints/collections）
- **校验脚本**：`scripts/validate.(ts|py)`
  - 功能：检查必填字段、omics 枚举、URL 合法性、accession 唯一性。

## Phase B（增强维护）：网页内编辑 + DOI/PMID 题录补齐
- 增加“本地编辑器模式”（不需要后端）：在网页里编辑一条记录并导出 CSV/YAML（或生成 PR）。
- 增加 `scripts/fetch_paper_metadata`：输入 DOI/PMID 自动补齐 `paper_title/journal/year/authors`（可缓存）。

## Phase C（多人协作）：全栈 + 数据库
- 引入 Postgres/Supabase：登录/权限/审核流/修改历史。

## 目录结构（将会创建）
- `[README.md](/Users/zc/Desktop/multiomicsDatasets/README.md)`：字段说明、贡献指南、导入教程
- `[imports/](/Users/zc/Desktop/multiomicsDatasets/imports/)`：`datasets.csv`（示例与真实导入入口）
- `[data/](/Users/zc/Desktop/multiomicsDatasets/data/)`：标准化后的 `datasets.json` 或 `datasets/*.yaml`
- `[scripts/](/Users/zc/Desktop/multiomicsDatasets/scripts/)`：导入/校验/（可选）题录抓取
- `[web/](/Users/zc/Desktop/multiomicsDatasets/web/)`：静态网站源码

## 验收标准（Phase A）
- 能用 `GEO肝癌数据集整理.md` 中抽取出的 20 条示例记录生成 `imports/datasets.csv` 并导入。
- `/datasets` 可按 `omics/platform/endpoints/status` 筛选并全文搜索。
- 每个 `accession` 有详情页，外链可点击。
- `validate` 能拦截重复 accession、非法 URL、未知 omics 等问题。