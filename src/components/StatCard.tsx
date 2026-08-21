import React from 'react';
import { LucideIcon, TrendingDown, TrendingUp, Minus } from 'lucide-react';

interface StatCardProps {
  id: string;
  title: string;
  value: string | number;
  unit?: string;
  subtitle: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
    isPositiveGood?: boolean;
  };
  highlightColor?: 'indigo' | 'emerald' | 'teal' | 'amber';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  id,
  title,
  value,
  unit,
  subtitle,
  icon: Icon,
  trend,
  onClick,
}) => {
  const getBadgeStyle = () => {
    if (!trend) return null;
    const isZero = trend.value === 0;
    const isDecreasing = trend.value < 0;
    let isGood = trend.isPositiveGood ? !isDecreasing : isDecreasing;

    if (isZero) {
      return {
        bg: 'bg-slate-100 text-slate-700',
        icon: Minus,
      };
    }

    return isGood
      ? {
          bg: 'bg-emerald-50 text-emerald-700 font-semibold',
          icon: isDecreasing ? TrendingDown : TrendingUp,
        }
      : {
          bg: 'bg-rose-50 text-rose-700 font-semibold',
          icon: isDecreasing ? TrendingDown : TrendingUp,
        };
  };

  const badge = getBadgeStyle();

  return (
    <div
      id={id}
      onClick={onClick}
      className={`relative p-6 rounded-3xl bg-white border border-slate-200 shadow-sm transition-all duration-200 flex flex-col justify-between ${
        onClick ? 'hover:shadow-md hover:border-indigo-300 cursor-pointer' : ''
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {title}
          </span>
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Icon className="w-5 h-5" />
          </div>
        </div>

        <div className="flex items-baseline gap-1.5 mb-1">
          <span className="text-3xl font-black tracking-tight text-slate-900 tabular-nums">
            {value}
          </span>
          {unit && <span className="text-sm font-medium text-slate-500">{unit}</span>}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 mt-3">
        <span className="text-xs text-slate-500 font-medium truncate">{subtitle}</span>

        {trend && badge && (
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${badge.bg}`}>
            <badge.icon className="w-3 h-3" />
            {Math.abs(trend.value)}% {trend.label}
          </span>
        )}
      </div>
    </div>
  );
};

