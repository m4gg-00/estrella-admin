import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MetricCardProps {
  title: string;
  value: string | React.ReactNode;
  description?: React.ReactNode;
  icon?: LucideIcon;
  variant?: 'normal' | 'positive' | 'alert' | 'critical' | 'info';
  className?: string;
  badge?: string;
}

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  variant = 'normal',
  className,
  badge
}: MetricCardProps) {
  
  const getContainerStyles = () => {
    switch(variant) {
      case 'positive': return 'border-l-4 border-l-green-500';
      case 'alert': return 'border-l-4 border-l-[#F16604]';
      case 'critical': return 'border-l-4 border-l-red-500';
      case 'info': return 'border-l-4 border-l-[#018EC8]';
      default: return ''; 
    }
  };

  const getNumberColor = () => {
    switch(variant) {
      case 'alert': return 'text-[#F16604]';
      case 'critical': return 'text-red-600';
      // positive inside text looks a bit too much sometimes, let's keep neutral unless alert or critical
      default: return 'text-text-gray';
    }
  };

  const getIconStyles = () => {
    switch(variant) {
      case 'positive': return 'text-green-600 bg-green-50';
      case 'alert': return 'text-[#F16604] bg-[#F16604]/10';
      case 'critical': return 'text-red-600 bg-red-50';
      case 'info': return 'text-[#018EC8] bg-[#018EC8]/10';
      default: return 'text-text-gray/60 bg-soft-gray/30';
    }
  };
  
  const getBadgeStyles = () => {
    switch(variant) {
      case 'positive': return 'bg-green-100 text-green-700';
      case 'alert': return 'bg-orange-100 text-orange-700';
      case 'critical': return 'bg-red-100 text-red-700';
      case 'info': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  }

  const baseCard = "bg-white rounded-[18px] border border-[rgba(232,226,216,0.9)] p-[18px_20px] shadow-[0_8px_24px_rgba(47,58,64,0.06)] flex flex-col justify-between";

  return (
    <div className={cn(baseCard, getContainerStyles(), className)}>
      <div className="flex justify-between items-start mb-2 gap-2">
        <h3 className="text-[11px] font-bold tracking-[0.08em] uppercase text-text-gray/70">{title}</h3>
        {badge && (
          <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold", getBadgeStyles())}>
            {badge}
          </span>
        )}
        {Icon && !badge && (
          <div className={cn("p-1.5 rounded-lg shrink-0", getIconStyles())}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <div>
        <p className={cn("text-2xl font-extrabold", getNumberColor())}>{value}</p>
        {description && (
          <p className="text-xs font-medium mt-1 text-text-gray/60">{description}</p>
        )}
      </div>
    </div>
  );
}
