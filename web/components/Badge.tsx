/**
 * 徽章组件
 * 
 * 用于显示标签、状态等信息
 * 
 * 使用方法：
 *   import Badge from '@/components/Badge';
 *   
 *   <Badge color="success">已处理</Badge>
 *   <Badge color="warning">待处理</Badge>
 */

import { ReactNode } from 'react';

// ============================================================
// 类型定义
// ============================================================

type BadgeColor = 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral';

interface BadgeProps {
  children: ReactNode;
  color?: BadgeColor;
  className?: string;
}

// ============================================================
// 颜色映射
// ============================================================

const colorClasses: Record<BadgeColor, string> = {
  primary: 'bg-primary-500/20 text-primary-300 border-primary-500/30',
  accent: 'bg-accent-500/20 text-accent-300 border-accent-500/30',
  success: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  error: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  neutral: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
};

// ============================================================
// 组件实现
// ============================================================

export default function Badge({ children, color = 'neutral', className = '' }: BadgeProps) {
  return (
    <span 
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
        ${colorClasses[color]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}
