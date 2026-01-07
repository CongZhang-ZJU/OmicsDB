/**
 * 过滤器面板组件
 * 
 * 提供数据集列表的过滤功能，包括：
 * - 关键词搜索
 * - 组学类型筛选
 * - 状态筛选
 * - 结局信息筛选
 * - 专题集合筛选
 * 
 * 使用方法：
 *   import FilterPanel from '@/components/FilterPanel';
 *   
 *   const [filters, setFilters] = useState(initialFilterState);
 *   
 *   <FilterPanel 
 *     filters={filters}
 *     onChange={setFilters}
 *     endpoints={['OS', 'RFS']}
 *     collections={['immunotherapy']}
 *   />
 */

import { 
  FilterState, 
  OMICS_TYPES, 
  OMICS_CONFIG, 
  CURATION_STATUS, 
  STATUS_CONFIG,
  OmicsType,
  CurationStatus,
} from '@/lib/types';

// ============================================================
// 类型定义
// ============================================================

interface FilterPanelProps {
  filters: FilterState;                           // 当前过滤状态
  onChange: (filters: FilterState) => void;       // 状态变更回调
  endpoints: string[];                            // 可用的结局字段
  collections: string[];                          // 可用的专题集合
}

// ============================================================
// 组件实现
// ============================================================

export default function FilterPanel({ 
  filters, 
  onChange, 
  endpoints, 
  collections 
}: FilterPanelProps) {
  
  // ========== 事件处理 ==========
  
  /**
   * 更新搜索关键词
   */
  const handleSearchChange = (value: string) => {
    onChange({ ...filters, search: value });
  };
  
  /**
   * 切换组学类型过滤
   */
  const toggleOmics = (omics: OmicsType) => {
    const newOmics = filters.omics.includes(omics)
      ? filters.omics.filter(o => o !== omics)  // 移除
      : [...filters.omics, omics];               // 添加
    onChange({ ...filters, omics: newOmics });
  };
  
  /**
   * 切换状态过滤
   */
  const toggleStatus = (status: CurationStatus) => {
    const newStatus = filters.status.includes(status)
      ? filters.status.filter(s => s !== status)
      : [...filters.status, status];
    onChange({ ...filters, status: newStatus });
  };
  
  /**
   * 切换结局信息过滤
   */
  const toggleEndpoint = (endpoint: string) => {
    const newEndpoints = filters.endpoints.includes(endpoint)
      ? filters.endpoints.filter(e => e !== endpoint)
      : [...filters.endpoints, endpoint];
    onChange({ ...filters, endpoints: newEndpoints });
  };
  
  /**
   * 切换专题集合过滤
   */
  const toggleCollection = (collection: string) => {
    const newCollections = filters.collections.includes(collection)
      ? filters.collections.filter(c => c !== collection)
      : [...filters.collections, collection];
    onChange({ ...filters, collections: newCollections });
  };
  
  /**
   * 清除所有过滤器
   */
  const clearFilters = () => {
    onChange({
      search: '',
      omics: [],
      status: [],
      endpoints: [],
      collections: [],
    });
  };
  
  // 计算是否有活跃的过滤器
  const hasActiveFilters = 
    filters.search || 
    filters.omics.length > 0 || 
    filters.status.length > 0 ||
    filters.endpoints.length > 0 ||
    filters.collections.length > 0;
  
  // ========== 渲染 ==========
  
  return (
    <div className="card">
      <div className="card-body space-y-6">
        {/* 搜索框 */}
        <div>
          <label className="filter-label">搜索</label>
          <div className="relative">
            {/* 搜索图标 */}
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            {/* 输入框 */}
            <input
              type="text"
              className="input input-search"
              placeholder="搜索 accession、平台、备注..."
              value={filters.search}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
        </div>
        
        {/* 组学类型 */}
        <div className="filter-section">
          <label className="filter-label">组学类型</label>
          <div className="filter-chips">
            {OMICS_TYPES.map(omics => (
              <button
                key={omics}
                onClick={() => toggleOmics(omics)}
                className={`filter-chip ${filters.omics.includes(omics) ? 'active' : ''}`}
              >
                {OMICS_CONFIG[omics].label}
              </button>
            ))}
          </div>
        </div>
        
        {/* 整理状态 */}
        <div className="filter-section">
          <label className="filter-label">整理状态</label>
          <div className="filter-chips">
            {CURATION_STATUS.map(status => (
              <button
                key={status}
                onClick={() => toggleStatus(status)}
                className={`filter-chip ${filters.status.includes(status) ? 'active' : ''}`}
              >
                {STATUS_CONFIG[status].label}
              </button>
            ))}
          </div>
        </div>
        
        {/* 结局信息（如果有） */}
        {endpoints.length > 0 && (
          <div className="filter-section">
            <label className="filter-label">结局信息</label>
            <div className="filter-chips">
              {endpoints.map(endpoint => (
                <button
                  key={endpoint}
                  onClick={() => toggleEndpoint(endpoint)}
                  className={`filter-chip ${filters.endpoints.includes(endpoint) ? 'active' : ''}`}
                >
                  {endpoint}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* 专题集合（如果有） */}
        {collections.length > 0 && (
          <div className="filter-section">
            <label className="filter-label">专题集合</label>
            <div className="filter-chips">
              {collections.map(collection => (
                <button
                  key={collection}
                  onClick={() => toggleCollection(collection)}
                  className={`filter-chip ${filters.collections.includes(collection) ? 'active' : ''}`}
                >
                  {collection}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* 清除按钮 */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="btn btn-ghost text-sm w-full"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            清除所有过滤器
          </button>
        )}
      </div>
    </div>
  );
}
