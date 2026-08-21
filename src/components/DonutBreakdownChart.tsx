import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { CategoryEmissions } from '../types.js';
import { Car, Zap, Plane, Utensils, Trash2 } from 'lucide-react';

interface DonutBreakdownChartProps {
  categoryEmissions: CategoryEmissions;
  totalKgCO2e: number;
}

const CATEGORY_META = {
  transport: { label: 'Transportation', color: '#4f46e5', icon: Car }, // indigo-600
  electricity: { label: 'Home Electricity', color: '#10b981', icon: Zap }, // emerald-500
  flights: { label: 'Air Travel', color: '#0284c7', icon: Plane }, // sky-600
  food: { label: 'Diet & Food', color: '#f59e0b', icon: Utensils }, // amber-500
  waste: { label: 'Solid Waste', color: '#64748b', icon: Trash2 }, // slate-500
};

export const DonutBreakdownChart: React.FC<DonutBreakdownChartProps> = ({
  categoryEmissions,
  totalKgCO2e,
}) => {
  const data = [
    { name: 'Transportation', key: 'transport', value: categoryEmissions.transport, color: CATEGORY_META.transport.color },
    { name: 'Home Electricity', key: 'electricity', value: categoryEmissions.electricity, color: CATEGORY_META.electricity.color },
    { name: 'Air Travel', key: 'flights', value: categoryEmissions.flights, color: CATEGORY_META.flights.color },
    { name: 'Diet & Food', key: 'food', value: categoryEmissions.food, color: CATEGORY_META.food.color },
    { name: 'Solid Waste', key: 'waste', value: categoryEmissions.waste, color: CATEGORY_META.waste.color },
  ].filter((item) => item.value > 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const pct = totalKgCO2e > 0 ? Math.round((item.value / totalKgCO2e) * 100) : 0;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl text-xs border border-slate-800">
          <p className="font-semibold">{item.name}</p>
          <p className="text-indigo-400 font-bold text-sm mt-0.5">
            {item.value} kg CO2e ({pct}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="carbon-breakdown-card" className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Carbon Footprint Breakdown</h3>
          <p className="text-xs text-slate-500">Activity share in kg CO2e per month</p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700">
          Verified
        </span>
      </div>

      <div className="relative h-60 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<CustomTooltip />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={98}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center Badge */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-black text-slate-900 tabular-nums tracking-tight">
            {totalKgCO2e}
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            kg CO2e / mo
          </span>
        </div>
      </div>

      {/* Legend list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100">
        {data.map((item) => {
          const meta = CATEGORY_META[item.key as keyof typeof CATEGORY_META];
          const Icon = meta.icon;
          const pct = totalKgCO2e > 0 ? Math.round((item.value / totalKgCO2e) * 100) : 0;
          return (
            <div key={item.key} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-white"
                  style={{ backgroundColor: item.color }}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="font-semibold text-slate-700">{item.name}</span>
              </div>
              <span className="font-bold text-slate-900 tabular-nums">
                {item.value} kg <span className="text-slate-400 font-normal">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

