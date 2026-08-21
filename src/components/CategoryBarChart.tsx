import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { CategoryEmissions } from '../types.js';

interface CategoryBarChartProps {
  categoryEmissions: CategoryEmissions;
}

export const CategoryBarChart: React.FC<CategoryBarChartProps> = ({
  categoryEmissions,
}) => {
  const data = [
    { category: 'Transport', value: categoryEmissions.transport, color: '#4f46e5', benchmark: 140 },
    { category: 'Electricity', value: categoryEmissions.electricity, color: '#10b981', benchmark: 95 },
    { category: 'Air Travel', value: categoryEmissions.flights, color: '#0284c7', benchmark: 60 },
    { category: 'Food & Diet', value: categoryEmissions.food, color: '#f59e0b', benchmark: 160 },
    { category: 'Waste', value: categoryEmissions.waste, color: '#64748b', benchmark: 25 },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const diff = item.value - item.benchmark;
      const isBelow = diff <= 0;
      return (
        <div className="bg-slate-900 text-white p-3.5 rounded-2xl shadow-xl text-xs border border-slate-800">
          <p className="font-semibold">{item.category}</p>
          <p className="text-indigo-400 font-bold text-sm mt-0.5">
            {item.value} kg CO2e
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Regional Avg Benchmark: {item.benchmark} kg (
            <span className={isBelow ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
              {isBelow ? `${Math.abs(diff)} kg below` : `${diff} kg above`}
            </span>
            )
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="emission-sources-card" className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Emission Sources Comparison</h3>
          <p className="text-xs text-slate-500">Breakdown ranked by absolute mass in kg CO2e</p>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={data}
            margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
          >
            <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis
              type="category"
              dataKey="category"
              stroke="#475569"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[0, 8, 8, 0]}>
              {data.map((entry, index) => (
                <Cell key={`bar-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>Highest contributor: <strong>{data.sort((a, b) => b.value - a.value)[0]?.category}</strong></span>
        <span className="text-indigo-600 font-medium">IPCC Standard Factors</span>
      </div>
    </div>
  );
};

